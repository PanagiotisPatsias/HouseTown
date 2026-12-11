from pydantic import BaseModel, ConfigDict


class AssetCreateInput(BaseModel):
    location : str | None = None
    price : int | None = None
    m_square : int | None = None
    description : str | None = None


class AssetCreateOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    location : str | None
    price : int | None
    m_square : int | None
    description : str | None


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
