from uuid import uuid4
from pathlib import Path
import os

from dotenv import load_dotenv


load_dotenv()
MEDIA_BASE_URL = os.getenv("MEDIA_BASE_URL")
if not MEDIA_BASE_URL:
    raise RuntimeError("MEDIA_BASE_URL is not set. Copy .env.example to .env and fill it in.")


# Where uploaded photos and videos are saved on disk.
MEDIA_DIR = Path(os.getenv("MEDIA_DIR", "media"))


MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB


class FileTooLarge(Exception):
    pass


class UnsupportedFileType(Exception):
    pass


def _read_limited(file, max_bytes: int) -> bytes:
    # Read one byte more than allowed, so we know the file is too big
    # without loading an unlimited amount into memory.
    contents = file.file.read(max_bytes + 1)
    if len(contents) > max_bytes:
        raise FileTooLarge()
    return contents


def _image_extension(contents: bytes) -> str | None:
    # Decide the type from the file's first bytes ("magic numbers"),
    # not from its name or the browser's Content-Type, which anyone can fake.
    if contents.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if contents.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if contents[:4] == b"RIFF" and contents[8:12] == b"WEBP":
        return ".webp"
    return None


def _write(contents: bytes, extension: str) -> str:
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    file_name = f"{uuid4()}{extension}"
    (MEDIA_DIR / file_name).write_bytes(contents)
    return file_name


def save_image(file) -> str:
    contents = _read_limited(file, MAX_IMAGE_BYTES)
    extension = _image_extension(contents)
    if extension is None:
        raise UnsupportedFileType()
    return _write(contents, extension)


MAX_VIDEO_BYTES = 200 * 1024 * 1024  # 200 MB
CHUNK_BYTES = 1024 * 1024  # write videos in 1 MB pieces


def _video_extension(head: bytes) -> str | None:
    # MP4 and MOV both have "ftyp" at byte 4; the brand after it tells them apart.
    if head[4:8] == b"ftyp":
        return ".mov" if head[8:12] == b"qt  " else ".mp4"
    if head.startswith(b"\x1a\x45\xdf\xa3"):
        return ".webm"
    return None


def save_video(file) -> str:
    # Videos can be large, so copy them to disk piece by piece
    # instead of loading the whole file into memory.
    first_chunk = file.file.read(CHUNK_BYTES)
    extension = _video_extension(first_chunk)
    if extension is None:
        raise UnsupportedFileType()

    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    file_name = f"{uuid4()}{extension}"
    file_path = MEDIA_DIR / file_name
    size = 0
    try:
        with file_path.open("wb") as out:
            chunk = first_chunk
            while chunk:
                size += len(chunk)
                if size > MAX_VIDEO_BYTES:
                    raise FileTooLarge()
                out.write(chunk)
                chunk = file.file.read(CHUNK_BYTES)
    except Exception:
        # Never leave a half-written file behind.
        file_path.unlink(missing_ok=True)
        raise
    return file_name

def file_url(file_name:str):

    full_file_name = f"{MEDIA_BASE_URL}/{file_name}"

    return full_file_name

def delete_file(file_name):
    file_path = MEDIA_DIR / file_name
    file_path.unlink(missing_ok=True)
