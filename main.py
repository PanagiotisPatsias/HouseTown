from fastapi import FastAPI
from routers import assets  
from routers import images  
from routers import videos  

api = FastAPI()

api.include_router(assets.router)

api.include_router(images.router)

api.include_router(videos.router)