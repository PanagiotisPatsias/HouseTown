from fastapi import APIRouter,Depends, HTTPException,UploadFile
from auth import require_admin
from sqlalchemy.orm import Session
from database import get_db
from models import Image,Asset
from schemas import ImageOutput, ImageChangeInput
from sqlalchemy import select, func
from storage import save_image, delete_file, FileTooLarge, UnsupportedFileType, MAX_IMAGE_BYTES

router = APIRouter(prefix="/assets/{asset_id}/images", tags = ["Images"])

@router.post('', status_code=201, dependencies=[Depends(require_admin)])
def add_image(asset_id : int, file: UploadFile, db: Session = Depends(get_db)) -> ImageOutput:
    asset = db.get(Asset,asset_id)
    
    if asset is None:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )
    max_position = db.scalar(select(func.max(Image.position)).where(Image.asset_id == asset_id))
    if max_position is None:
        max_position = 0
    else:
        max_position += 1
    try:
        key = save_image(file)
    except FileTooLarge:
        raise HTTPException(
            status_code=413,
            detail=f"Image is larger than {MAX_IMAGE_BYTES // (1024 * 1024)} MB"
        )
    except UnsupportedFileType:
        raise HTTPException(
            status_code=415,
            detail="Only JPEG, PNG and WebP images are allowed"
        )
    image = Image(
        asset_id = asset_id,
        url = key,
        position =  max_position

    )

    try:
        db.add(image)
        db.commit()
    except Exception:
        db.rollback()
        delete_file(key)
        raise
    db.refresh(image)
    return image      
    


@router.delete('/{image_id}', status_code=204, dependencies=[Depends(require_admin)])
def delete_image(asset_id : int, image_id : int, db: Session = Depends(get_db))->None:
    image = db.get(Image, image_id)

    if image is None or image.asset_id != asset_id:
        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )

    key = image.url

    try:
        db.delete(image)
        db.commit()
    except Exception:
        db.rollback()
        raise

    delete_file(key)


@router.put('/order', dependencies=[Depends(require_admin)])
def order_image(asset_id : int, data:ImageChangeInput, db: Session = Depends(get_db))->list[ImageOutput]:
    if db.get(Asset, asset_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )

    image_list = db.scalars(select(Image).where(Image.asset_id==asset_id)).all()

   
    sent_ids = data.image_ids
    existing_ids = {image.id for image in image_list}
    if len(sent_ids) != len(set(sent_ids)) or set(sent_ids) != existing_ids:
        raise HTTPException(
            status_code=400,
            detail="image_ids must contain every image of this asset exactly once"
        )

    images_by_id = {image.id: image for image in image_list}
    for index, image_id in enumerate(sent_ids):
        images_by_id[image_id].position = index

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    return sorted(image_list, key=lambda image: image.position)

    

