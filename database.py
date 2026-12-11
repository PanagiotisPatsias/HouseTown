import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set. Copy .env.example to .env and fill it in.")

engine = create_engine(DATABASE_URL, echo=True)

SessionLocal = sessionmaker(bind = engine)



# Provide a session to your FastAPI endpoint.

def get_db():
    with SessionLocal() as session:
        yield session

