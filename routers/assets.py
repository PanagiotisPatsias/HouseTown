from fastapi import APIRouter



router = APIRouter(prefix="/assets", tags = ["Assets"])

@router.post("")
def add_asset():
    ...


@router.get('/{asset_id}')
def get_asset(asset_id:int):
    ...

@router.get("")
def list_assets():
    ...

@router.delete('/{asset_id}')
def delete_asset(asset_id:int):
    ...

@router.patch('/{asset_id}')
def change_asset(asset_id:int):
    ...