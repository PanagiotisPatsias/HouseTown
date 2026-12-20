from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from auth import require_admin
from database import get_db
from models import Asset, Slide
from schemas import SlideChangeInput, SlideOrderInput, SlideOutput
from storage import MAX_IMAGE_BYTES, FileTooLarge, UnsupportedFileType, delete_file, save_image

# The home page slideshow. Everyone can see it; only the admin changes it.
router = APIRouter(prefix="/slides", tags=["Slides"])


def _get_slide(db: Session, slide_id: int) -> Slide:
    slide = db.get(Slide, slide_id)
    if slide is None:
        raise HTTPException(status_code=404, detail="Slide not found")
    return slide


@router.get("")
def list_slides(db: Session = Depends(get_db)) -> list[SlideOutput]:
    return db.scalars(select(Slide).order_by(Slide.position, Slide.id)).all()


@router.post("", status_code=201, dependencies=[Depends(require_admin)])
def add_slide(file: UploadFile, db: Session = Depends(get_db)) -> SlideOutput:
    max_position = db.scalar(select(func.max(Slide.position)))
    position = 0 if max_position is None else max_position + 1

    try:
        key = save_image(file)
    except FileTooLarge:
        raise HTTPException(
            status_code=413,
            detail=f"Image is larger than {MAX_IMAGE_BYTES // (1024 * 1024)} MB",
        )
    except UnsupportedFileType:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG and WebP images are allowed")

    slide = Slide(url=key, position=position)
    try:
        db.add(slide)
        db.commit()
    except Exception:
        db.rollback()
        delete_file(key)
        raise
    db.refresh(slide)
    return slide


# Declared before /{slide_id} so "order" is never read as a slide id.
@router.put("/order", dependencies=[Depends(require_admin)])
def order_slides(data: SlideOrderInput, db: Session = Depends(get_db)) -> list[SlideOutput]:
    slides = db.scalars(select(Slide)).all()

    sent_ids = data.slide_ids
    if len(sent_ids) != len(set(sent_ids)) or set(sent_ids) != {s.id for s in slides}:
        raise HTTPException(
            status_code=400,
            detail="slide_ids must contain every slide exactly once",
        )

    slides_by_id = {s.id: s for s in slides}
    for index, slide_id in enumerate(sent_ids):
        slides_by_id[slide_id].position = index

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    return sorted(slides, key=lambda s: s.position)


@router.patch("/{slide_id}", dependencies=[Depends(require_admin)])
def change_slide(slide_id: int, data: SlideChangeInput, db: Session = Depends(get_db)) -> SlideOutput:
    slide = _get_slide(db, slide_id)
    sent = data.model_fields_set  # only the fields the request actually included

    if "asset_id" in sent and data.asset_id is not None and db.get(Asset, data.asset_id) is None:
        raise HTTPException(status_code=422, detail="Property not found")

    if "caption" in sent:
        slide.caption = data.caption
    if "asset_id" in sent:
        slide.asset_id = data.asset_id

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(slide)
    return slide


@router.delete("/{slide_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_slide(slide_id: int, db: Session = Depends(get_db)) -> None:
    slide = _get_slide(db, slide_id)
    key = slide.url

    try:
        db.delete(slide)
        db.commit()
    except Exception:
        db.rollback()
        raise

    delete_file(key)
