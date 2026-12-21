from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator
from storage import file_url

ListingType = Literal["sale", "rent"]
Category = Literal["residence", "commercial", "land"]


class AssetCreateInput(BaseModel):
    listing_type : ListingType = "sale"
    category : Category | None = None
    subcategory : str | None = Field(default=None, max_length=30)
    location : str | None = None
    price : int | None = None
    m_square : int | None = None
    description : str | None = None


class AssetChangeInput(BaseModel):
    listing_type : ListingType | None = None
    category : Category | None = None
    subcategory : str | None = Field(default=None, max_length=30)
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
    category : str | None
    subcategory : str | None
    location : str | None
    price : int | None
    m_square : int | None
    description : str | None
    images: list[ImageOutput] | None
    videos: list[VideoOutput] | None


class SlideOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    url : str
    position : int
    caption : str | None
    asset_id : int | None

    @field_serializer("url")
    def serialize_url(self, key: str) -> str:
        return file_url(key)


class SlideChangeInput(BaseModel):
    # Both optional: send only what changes. null removes the caption / link.
    caption : str | None = Field(default=None, max_length=120)
    asset_id : int | None = None

    @field_validator("caption")
    @classmethod
    def empty_caption_is_none(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        return value or None


class SlideOrderInput(BaseModel):
    slide_ids : list[int]
