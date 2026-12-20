from fastapi import APIRouter, Depends, HTTPException, UploadFile
from auth import require_admin
from sqlalchemy.orm import Session
from database import get_db
from models import Video, Asset
from schemas import VideoOutput
from storage import save_video, delete_file, FileTooLarge, UnsupportedFileType, MAX_VIDEO_BYTES

router = APIRouter(prefix="/assets/{asset_id}/videos", tags = ["Videos"])


@router.post('', status_code=201, dependencies=[Depends(require_admin)])
def add_video(asset_id: int, file: UploadFile, db: Session = Depends(get_db)) -> VideoOutput:
    asset = db.get(Asset, asset_id)

    if asset is None:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )
    try:
        key = save_video(file)
    except FileTooLarge:
        raise HTTPException(
            status_code=413,
            detail=f"Video is larger than {MAX_VIDEO_BYTES // (1024 * 1024)} MB"
        )
    except UnsupportedFileType:
        raise HTTPException(
            status_code=415,
            detail="Only MP4, MOV and WebM videos are allowed"
        )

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


@router.delete('/{video_id}', status_code=204, dependencies=[Depends(require_admin)])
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
