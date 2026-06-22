import uuid
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db, Notebook, User
from schemas import NotebookCreate, NotebookUpdate, NotebookOut
from routers.auth import get_current_user

notebook_router = APIRouter(prefix="/notebooks", tags=["notebooks"])

@notebook_router.get("", response_model=List[NotebookOut])
def get_notebooks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notebooks = db.query(Notebook).filter(Notebook.user_id == current_user.id).all()
    # Populate the virtual list of keywords since SQLAlchemy custom getter/setter exists
    out = []
    for nb in notebooks:
        nb_out = NotebookOut.model_validate(nb)
        # Note: model_validate handles keywords via model config if from_attributes is true,
        # but let's make sure keywords property is mapped
        nb_out.keywords = nb.keywords
        out.append(nb_out)
    return out

@notebook_router.post("", response_model=NotebookOut)
def create_notebook(
    notebook_in: NotebookCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_id = "nb_" + str(uuid.uuid4().hex)[:8]
    db_notebook = Notebook(
        id=new_id,
        title=notebook_in.title,
        description=notebook_in.description,
        icon=notebook_in.icon,
        user_id=current_user.id,
        updatedAt=datetime.utcnow().isoformat()
    )
    # Use the setter to save keywords
    db_notebook.keywords = notebook_in.keywords
    
    db.add(db_notebook)
    db.commit()
    db.refresh(db_notebook)
    
    nb_out = NotebookOut.model_validate(db_notebook)
    nb_out.keywords = db_notebook.keywords
    return nb_out

@notebook_router.put("/{notebook_id}", response_model=NotebookOut)
def update_notebook(
    notebook_id: str,
    notebook_in: NotebookUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not db_notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
    
    if notebook_in.title is not None:
        db_notebook.title = notebook_in.title
    if notebook_in.description is not None:
        db_notebook.description = notebook_in.description
    if notebook_in.icon is not None:
        db_notebook.icon = notebook_in.icon
    if notebook_in.keywords is not None:
        db_notebook.keywords = notebook_in.keywords
        
    db_notebook.updatedAt = datetime.utcnow().isoformat()
    
    db.commit()
    db.refresh(db_notebook)
    
    nb_out = NotebookOut.model_validate(db_notebook)
    nb_out.keywords = db_notebook.keywords
    return nb_out

@notebook_router.delete("/{notebook_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notebook(
    notebook_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not db_notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
        
    db.delete(db_notebook)
    db.commit()
    return None
