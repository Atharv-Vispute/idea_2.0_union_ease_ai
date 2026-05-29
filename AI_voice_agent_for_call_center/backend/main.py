from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routes.voice import router as voice_router
import os
from dotenv import load_dotenv

load_dotenv()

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
app.include_router(voice_router, prefix="/api")
@app.get("/health")
def health():
    return {"status": "UnionEase Voice Bot is running 🚀"}

@app.get("/api/stats")
def get_stats():
    """Get call center statistics"""
    from services.escalation_service import CallEscalationService
    escalation_service = CallEscalationService()
    return escalation_service.get_agent_dashboard()

@app.get("/api/tickets/pending")
def get_pending_tickets():
    """Get pending escalation tickets"""
    from services.escalation_service import CallEscalationService
    escalation_service = CallEscalationService()
    return {"tickets": escalation_service.get_pending_tickets()}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)