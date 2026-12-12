from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey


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

    id : Mapped[int] = mapped_column(primary_key =  True)
    price : Mapped[int | None] 
    m_square : Mapped[int | None] 
    location : Mapped[str| None]
    description : Mapped[str | None] 
    images : Mapped[list["Image"]] = relationship(cascade="all, delete-orphan", passive_deletes=True, order_by=Image.position)
    videos : Mapped[list["Video"]] = relationship(cascade="all, delete-orphan", passive_deletes=True)