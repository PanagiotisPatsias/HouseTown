from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.orm import Session
from database import get_db
from models import Video, Asset
from schemas import VideoOutput
from storage import save_file, delete_file

router = APIRouter(prefix="/assets/{asset_id}/videos", tags = ["Videos"])


@router.post('', status_code=201)
def add_video(asset_id: int, file: UploadFile, db: Session = Depends(get_db)) -> VideoOutput:
    asset = db.get(Asset, asset_id)

    if asset is None:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )
    key = save_file(file)

    video = Video(
        asset_id = asset_id,
        url = key,
    )

    try:
        db.add(video)
        db.commit()
    except Exception:
        db.rollback()
        delete_file(key)
        raise

    db.refresh(video)
    return video


@router.delete('/{video_id}', status_code=204)
def delete_video(asset_id: int, video_id: int, db: Session = Depends(get_db)) -> None:
    video = db.get(Video, video_id)

    if video is None or video.asset_id != asset_id:
        raise HTTPException(
            status_code=404,
            detail="Video not found"
        )

    key = video.url

    try:
        db.delete(video)
        db.commit()
    except Exception:
        db.rollback()
        raise

    delete_file(key)
