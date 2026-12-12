from fastapi import FastAPI
from routers import assets  
from routers import images  
from routers import videos  
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

api = FastAPI()

api.include_router(assets.router)

api.include_router(images.router)

api.include_router(videos.router)

api.mount("/media", StaticFiles(directory = "media"), name = "media")

api.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST", "PATCH", "DELETE", "PUT"],
    allow_headers=["Content-Type", "Authorization"],
)