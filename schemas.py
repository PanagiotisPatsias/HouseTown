from typing import Literal

from pydantic import BaseModel, ConfigDict, field_serializer, field_validator
from storage import file_url

ListingType = Literal["sale", "rent"]


class AssetCreateInput(BaseModel):
    listing_type : ListingType = "sale"
    location : str | None = None
    price : int | None = None
    m_square : int | None = None
    description : str | None = None


class AssetChangeInput(BaseModel):
    listing_type : ListingType | None = None
    location : str | None = None
    price : int | None = None
    m_square : int | None = None
    description : str | None = None

    # Leaving listing_type out of a PATCH is fine; sending null is not,
    # because every property must be either for sale or for rent.
    @field_validator("listing_type")
    @classmethod
    def listing_type_not_null(cls, value: ListingType | None) -> ListingType:
        if value is None:
            raise ValueError("listing_type cannot be null")
        return value

class ImageOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    asset_id : int
    url : str
    position : int

    
    @field_serializer("url")
    def serialize_url(self, key: str) -> str:
        return file_url(key)

class ImageChangeInput(BaseModel):
    image_ids : list[int]

class VideoOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    asset_id : int
    url : str

    @field_serializer("url")
    def serialize_url(self, key: str) -> str:
        return file_url(key)

class AssetCreateOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    listing_type : ListingType
    location : str | None
    price : int | None
    m_square : int | None
    description : str | None
    images: list[ImageOutput] | None
    videos: list[VideoOutput] | None