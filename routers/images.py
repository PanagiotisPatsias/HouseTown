from fastapi import APIRouter


router = APIRouter(prefix="/assets/{asset_id}/images", tags = ["Images"])

@router.post('')
def add_image(asset_id : int):
    ...


@router.delete('/{image_id}')
def delete_image(asset_id : int, image_id : int):
    ...


@router.put('/order')
def order_image(asset_id : int):
    ...