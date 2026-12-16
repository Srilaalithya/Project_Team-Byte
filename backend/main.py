from fastapi import FastAPI

from database.connection import engine, Base
from database import db_models
from routes.projects import router as projects_router
app = FastAPI(
    title="DeployMind AI",
    description="An AI agent that learns from deployment experiences using Hindsight",
    version="1.0.0"
)
Base.metadata.create_all(bind=engine)
app.include_router(projects_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to DeployMind AI",
        "status": "Backend is running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "DeployMind Backend"
    }
    