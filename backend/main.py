from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.notebook import notebook_router
from routers.note import note_router
from routers.auth import auth_router
from routers.quick_note import quick_note_router
from routers.task import task_router
from routers.habit import habit_router
from routers.drive import drive_router
from routers.prep import prep_router
from routers.calendar import calendar_router

from fastapi.staticfiles import StaticFiles
import os

app = FastAPI(
    title="Study Board API",
    description="API for Study Board - AI-powered note-taking and productivity tool",
    version="1.0.0"
)

# Ensure static/avatars exists and mount it
os.makedirs("static/avatars", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(notebook_router)
app.include_router(note_router)
app.include_router(quick_note_router)
app.include_router(task_router)
app.include_router(habit_router)
app.include_router(drive_router)
app.include_router(prep_router)
app.include_router(calendar_router)

# Initialize Database on Startup
from database import init_db
init_db()

@app.get("/")
async def root():
    """Root endpoint for API health check"""
    return {
        "message": "Welcome to the Study Board API",
        "documentation": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)