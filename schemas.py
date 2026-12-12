from pydantic import BaseModel, ConfigDict
from models import Image,Video, Asset


class AssetCreateInput(BaseModel):
    location : str | None = None
    price : int | None = None
    m_square : int | None = None
    description : str | None = None


class AssetChangeInput(BaseModel):
    location : str | None = None
    price : int | None = None
    m_square : int | None = None
    description : str | None = None

class ImageOutput(BaseModel):
    id : int
    asset_id : int
    url : str
    position : int

class ImageChangeInput(BaseModel):
    image_ids : list[int]

class VideoOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    asset_id : int
    url : str

class AssetCreateOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    location : str | None
    price : int | None
    m_square : int | None
    description : str | None
    images: list[ImageOutput] | None
    videos: list[VideoOutput] | None