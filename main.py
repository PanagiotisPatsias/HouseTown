from fastapi import FastAPI
from routers import assets  
from routers import images  
from routers import videos  
from routers import auth
from routers import slides
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import os

from dotenv import load_dotenv

from storage import MEDIA_DIR

load_dotenv()

# The website addresses allowed to call this API from the browser (comma-separated).
CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:3001,http://127.0.0.1:3001").split(",")
    if origin.strip()
]
if "*" in CORS_ORIGINS:
    # "*" together with login cookies would let any website act as the logged-in realtor.
    raise RuntimeError("CORS_ORIGINS cannot be '*'. List the website addresses, e.g. https://housetown.gr")
# The /docs page lists every endpoint; it can be switched off on the real server.
API_DOCS = os.getenv("API_DOCS", "true").lower() == "true"

api = FastAPI(docs_url="/docs" if API_DOCS else None, redoc_url=None, openapi_url="/openapi.json" if API_DOCS else None)

api.include_router(assets.router)

api.include_router(images.router)

api.include_router(videos.router)

api.include_router(auth.router)

api.include_router(slides.router)

api.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")

api.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "PUT"],
    allow_headers=["Content-Type", "Authorization"],
    # Needed so the browser sends the login cookie with requests from the frontend.
    allow_credentials=True,
)