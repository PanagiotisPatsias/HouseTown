from fastapi import FastAPI
from routers import assets  
from routers import images  
from routers import videos  
from routers import auth
from routers import slides
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

api = FastAPI()

api.include_router(assets.router)

api.include_router(images.router)

api.include_router(videos.router)

api.include_router(auth.router)

api.include_router(slides.router)

api.mount("/media", StaticFiles(directory = "media"), name = "media")

api.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001", "http://127.0.0.1:3001"],
    allow_methods=["GET", "POST", "PATCH", "DELETE", "PUT"],
    allow_headers=["Content-Type", "Authorization"],
    # Needed so the browser sends the login cookie with requests from the frontend.
    allow_credentials=True,
)