from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.connection import get_db
from database.db_models import Project

router = APIRouter(prefix="/api/projects", tags=["Projects"])

class ProjectCreate(BaseModel):
    name: str
    technology_stack: str
    description: str = ""

@router.post("/")
def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    new_project = Project(
        name=project.name,
technology_stack=project.technology_stack,
description=project.description
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    return {
        "message": "Project created successfully",
        "project_id": new_project.id,
        "name": new_project.name
        }

@router.get("/")
def get_projects(db: Session = Depends(get_db)):
    return db.query(Project).all()

@router.get("/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=404, 
            detail="Project not found")
    return project