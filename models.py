from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy import CheckConstraint, ForeignKey, String


class Base(DeclarativeBase):
    pass

class Image(Base):
    __tablename__ = "images"
    id : Mapped[int] = mapped_column(primary_key =  True)
    asset_id : Mapped[int] = mapped_column(ForeignKey("assets.id",ondelete="CASCADE" ))
    url : Mapped[str]
    position : Mapped[int] 
    


class Video(Base):
    __tablename__ = "videos"
    id : Mapped[int] = mapped_column(primary_key =  True)
    asset_id : Mapped[int] = mapped_column(ForeignKey("assets.id",ondelete="CASCADE"))
    url : Mapped[str] 

class Asset(Base):
    __tablename__ = "assets"
    __table_args__ = (
        CheckConstraint("listing_type IN ('sale', 'rent')", name="assets_listing_type_check"),
    )

    id : Mapped[int] = mapped_column(primary_key =  True)
    listing_type : Mapped[str] = mapped_column(String(4), server_default="sale")
    category : Mapped[str | None] = mapped_column(String(20))
    subcategory : Mapped[str | None] = mapped_column(String(30))
    price : Mapped[int | None] 
    m_square : Mapped[int | None] 
    location : Mapped[str| None]
    description : Mapped[str | None] 
    images : Mapped[list["Image"]] = relationship(cascade="all, delete-orphan", passive_deletes=True, order_by=Image.position)
    videos : Mapped[list["Video"]] = relationship(cascade="all, delete-orphan", passive_deletes=True, order_by=Video.id)


class Slide(Base):
    """A photo in the home page slideshow, chosen by the realtor."""
    __tablename__ = "slides"
    id : Mapped[int] = mapped_column(primary_key = True)
    url : Mapped[str]
    position : Mapped[int]
    caption : Mapped[str | None] = mapped_column(String(120))
    # Optional link to a property. Deleting the property keeps the slide.
    asset_id : Mapped[int | None] = mapped_column(ForeignKey("assets.id", ondelete="SET NULL"))
