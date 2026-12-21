from fastapi import APIRouter,Depends, HTTPException
from auth import require_admin
from sqlalchemy.orm import Session
from schemas import AssetCreateInput, AssetCreateOutput,AssetChangeInput
from database import get_db
from models import Asset
from sqlalchemy import select
from storage import delete_file
from property_types import check_type


router = APIRouter(prefix="/assets", tags = ["Assets"])

@router.post("", status_code=201, dependencies=[Depends(require_admin)])
def add_asset(asset: AssetCreateInput, db: Session = Depends(get_db)) -> AssetCreateOutput :
    problem = check_type(asset.category, asset.subcategory)
    if problem:
        raise HTTPException(status_code=422, detail=problem)

    assett = Asset(
        listing_type = asset.listing_type,
        category = asset.category,
        subcategory = asset.subcategory,
        location = asset.location,
        price = asset.price,
        m_square = asset.m_square,
        description = asset.description
        
    )

    try:
        db.add(assett)
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(assett)
    return assett



@router.get('/{asset_id}')
def get_asset(asset_id:int, db: Session = Depends(get_db)) ->AssetCreateOutput:
    asset = db.get(Asset,asset_id)
    
    if asset is None:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )
    return asset

@router.get("")
def list_assets(db: Session = Depends(get_db)) -> list[AssetCreateOutput]:
    
    asset_list = db.scalars(select(Asset)).all()
    return asset_list


@router.delete('/{asset_id}',status_code=204, dependencies=[Depends(require_admin)])
def delete_asset(asset_id:int, db: Session = Depends(get_db)) -> None:
    asset =  db.get(Asset, asset_id)

    if asset is None:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )
   
    keys = [image.url for image in asset.images] + [video.url for video in asset.videos]

    try:
        db.delete(asset)
        db.commit()
    except Exception:
        db.rollback()
        raise

    for key in keys:
        delete_file(key)


@router.patch('/{asset_id}', dependencies=[Depends(require_admin)])
def change_asset(asset_id: int, data : AssetChangeInput, db: Session = Depends(get_db)) -> AssetCreateOutput:
    asset = db.get(Asset, asset_id)
    
    if asset is None:
            raise HTTPException(
                status_code=404,
                detail="Asset not found"
            )
    change = data.model_dump(exclude_unset=True)

    # Check the type as it will be after the change. Changing the category
    # without sending a subcategory clears the old subcategory.
    category = change.get("category", asset.category)
    subcategory = change.get("subcategory", asset.subcategory)
    if "category" in change and "subcategory" not in change and category != asset.category:
        subcategory = None
        change["subcategory"] = None
    problem = check_type(category, subcategory)
    if problem:
        raise HTTPException(status_code=422, detail=problem)

    for field, index in change.items():
        setattr(asset, field, index)

    try:
        db.commit()
    except Exception:
        db.rollback()

        raise

    db.refresh(asset)
    return asset
        