import uuid
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db, QuickNote, User
from schemas import QuickNoteCreate, QuickNoteUpdate, QuickNoteOut
from routers.auth import get_current_user

quick_note_router = APIRouter(prefix="/quick-notes", tags=["quick-notes"])

@quick_note_router.get("", response_model=List[QuickNoteOut])
def get_quick_notes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(QuickNote).filter(QuickNote.user_id == current_user.id).order_by(QuickNote.createdAt.desc()).all()

@quick_note_router.post("", response_model=QuickNoteOut)
def create_quick_note(
    note_in: QuickNoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_id = "note_" + str(uuid.uuid4().hex)[:8]
    db_note = QuickNote(
        id=new_id,
        title=note_in.title,
        content=note_in.content,
        color=note_in.color,
        pinned=note_in.pinned,
        user_id=current_user.id,
        createdAt=datetime.utcnow().isoformat()
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

@quick_note_router.put("/{note_id}", response_model=QuickNoteOut)
def update_quick_note(
    note_id: str,
    note_in: QuickNoteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_note = db.query(QuickNote).filter(
        QuickNote.id == note_id,
        QuickNote.user_id == current_user.id
    ).first()
    if not db_note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found"
        )
    if note_in.title is not None:
        db_note.title = note_in.title
    if note_in.content is not None:
        db_note.content = note_in.content
    if note_in.color is not None:
        db_note.color = note_in.color
    if note_in.pinned is not None:
        db_note.pinned = note_in.pinned

    db.commit()
    db.refresh(db_note)
    return db_note

@quick_note_router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_quick_note(
    note_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_note = db.query(QuickNote).filter(
        QuickNote.id == note_id,
        QuickNote.user_id == current_user.id
    ).first()
    if not db_note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found"
        )
    db.delete(db_note)
    db.commit()
    return None
