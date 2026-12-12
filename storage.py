from uuid import uuid4
from pathlib import Path
import os

from dotenv import load_dotenv


load_dotenv()
MEDIA_BASE_URL = os.getenv("MEDIA_BASE_URL")
if not MEDIA_BASE_URL:
    raise RuntimeError("MEDIA_BASE_URL is not set. Copy .env.example to .env and fill it in.")


def save_file(file):
    contents = file.file.read() 

    folder = Path("media/")
    folder.mkdir(parents=True, exist_ok=True)
    extension = Path(file.filename or "").suffix
    file_name = f"{uuid4()}{extension}"
    file_path = folder / file_name
    file_path.write_bytes(contents)
    return file_name

def file_url(file_name:str):

    full_file_name = f"{MEDIA_BASE_URL}/{file_name}"

    return full_file_name