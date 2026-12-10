from fastapi import APIRouter


router = APIRouter(prefix="/assets/{asset_id}/videos", tags = ["Videos"])


@router.post('')
def add_video(asset_id: int):
    ...


@router.delete('/{video_id}')
def delete_video(asset_id: int, video_id: int):
    ...