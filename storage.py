from uuid import uuid4
from pathlib import Path
import os

from dotenv import load_dotenv


load_dotenv()
MEDIA_BASE_URL = os.getenv("MEDIA_BASE_URL")
if not MEDIA_BASE_URL:
    raise RuntimeError("MEDIA_BASE_URL is not set. Copy .env.example to .env and fill it in.")


MEDIA_DIR = Path("media")


def save_file(file):
    contents = file.file.read() 

    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    extension = Path(file.filename or "").suffix
    file_name = f"{uuid4()}{extension}"
    file_path = MEDIA_DIR / file_name
    file_path.write_bytes(contents)
    return file_name

def file_url(file_name:str):

    full_file_name = f"{MEDIA_BASE_URL}/{file_name}"

    return full_file_name

def delete_file(file_name):
    file_path = MEDIA_DIR / file_name
    file_path.unlink(missing_ok=True)
