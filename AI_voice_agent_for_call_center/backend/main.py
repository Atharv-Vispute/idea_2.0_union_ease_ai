from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routes.voice import router as voice_router

app = FastAPI(title="UnionEase Voice Bot")

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include voice websocket route
app.include_router(voice_router)

@app.get("/health")
def health():
    return {"status": "UnionEase Voice Bot is running"}