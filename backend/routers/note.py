import uuid
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db, Notebook, NotePage, Flashcard, User
from schemas import NotePageCreate, NotePageUpdate, NotePageOut, FlashcardCreate, FlashcardOut
from routers.auth import get_current_user

note_router = APIRouter(prefix="/notebooks", tags=["notes"])

# Reorder request schema
class ReorderPagesRequest(BaseModel):
    page_ids: List[str]

@note_router.post("/{notebook_id}/pages", response_model=NotePageOut)
def create_page(
    notebook_id: str,
    page_in: NotePageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify notebook exists and belongs to user
    notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
        
    # Get max order_index to append to end
    max_order = 0
    if notebook.pages:
        try:
            max_order = max(int(p.order_index) for p in notebook.pages)
        except ValueError:
            pass

    new_id = "p_" + str(uuid.uuid4().hex)[:8]
    db_page = NotePage(
        id=new_id,
        title=page_in.title,
        content=page_in.content,
        notebook_id=notebook_id,
        order_index=str(max_order + 1),
        updatedAt=datetime.utcnow().isoformat()
    )
    
    # Update notebook's updatedAt timestamp
    notebook.updatedAt = datetime.utcnow().isoformat()
    
    db.add(db_page)
    db.commit()
    db.refresh(db_page)
    return db_page

@note_router.put("/{notebook_id}/pages/{page_id}", response_model=NotePageOut)
def update_page(
    notebook_id: str,
    page_id: str,
    page_in: NotePageUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify notebook belongs to user
    notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
        
    db_page = db.query(NotePage).filter(
        NotePage.id == page_id,
        NotePage.notebook_id == notebook_id
    ).first()
    
    if not db_page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Page not found"
        )
        
    if page_in.title is not None:
        db_page.title = page_in.title
    if page_in.content is not None:
        db_page.content = page_in.content
        
    db_page.updatedAt = datetime.utcnow().isoformat()
    notebook.updatedAt = datetime.utcnow().isoformat()
    
    db.commit()
    db.refresh(db_page)
    return db_page

@note_router.delete("/{notebook_id}/pages/{page_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_page(
    notebook_id: str,
    page_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify notebook belongs to user
    notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
        
    db_page = db.query(NotePage).filter(
        NotePage.id == page_id,
        NotePage.notebook_id == notebook_id
    ).first()
    
    if not db_page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Page not found"
        )
        
    db.delete(db_page)
    notebook.updatedAt = datetime.utcnow().isoformat()
    db.commit()
    return None

@note_router.put("/{notebook_id}/reorder", response_model=List[NotePageOut])
def reorder_pages(
    notebook_id: str,
    reorder_in: ReorderPagesRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify notebook belongs to user
    notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
        
    # Get all pages of the notebook
    pages = db.query(NotePage).filter(NotePage.notebook_id == notebook_id).all()
    pages_map = {p.id: p for p in pages}
    
    # Update order_index based on position in request
    for idx, page_id in enumerate(reorder_in.page_ids):
        if page_id in pages_map:
            pages_map[page_id].order_index = str(idx)
            
    notebook.updatedAt = datetime.utcnow().isoformat()
    db.commit()
    
    # Return updated list in sorted order
    sorted_pages = db.query(NotePage).filter(NotePage.notebook_id == notebook_id).order_by(NotePage.order_index).all()
    return sorted_pages

# --- Flashcards ---
@note_router.post("/{notebook_id}/flashcards", response_model=FlashcardOut)
def create_flashcard(
    notebook_id: str,
    flashcard_in: FlashcardCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
        
    new_id = "fc_" + str(uuid.uuid4().hex)[:8]
    db_flashcard = Flashcard(
        id=new_id,
        question=flashcard_in.question,
        answer=flashcard_in.answer,
        notebook_id=notebook_id
    )
    
    db.add(db_flashcard)
    db.commit()
    db.refresh(db_flashcard)
    return db_flashcard

@note_router.delete("/{notebook_id}/flashcards/{flashcard_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_flashcard(
    notebook_id: str,
    flashcard_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notebook = db.query(Notebook).filter(
        Notebook.id == notebook_id,
        Notebook.user_id == current_user.id
    ).first()
    
    if not notebook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notebook not found"
        )
        
    db_flashcard = db.query(Flashcard).filter(
        Flashcard.id == flashcard_id,
        Flashcard.notebook_id == notebook_id
    ).first()
    
    if not db_flashcard:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Flashcard not found"
        )
        
    db.delete(db_flashcard)
    db.commit()
    return None
