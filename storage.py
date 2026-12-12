from uuid import uuid4
from pathlib import Path


def save_file(file):
    contents = file.file.read() 

    folder = Path("media/")
    folder.mkdir(parents=True, exist_ok=True)
    extension = Path(file.filename or "").suffix
    file_name = f"{uuid4()}{extension}"
    file_path = folder / file_name
    file_path.write_bytes(contents)
    return file_name