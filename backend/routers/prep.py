import uuid
import json
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db, PrepCollection, PrepQuestion, User
from schemas import (
    PrepCollectionCreate, PrepCollectionUpdate, PrepCollectionOut,
    PrepQuestionCreate, PrepQuestionUpdate, PrepQuestionOut
)
from routers.auth import get_current_user

prep_router = APIRouter(prefix="/prep", tags=["prep"])

# --- Collections ---

@prep_router.get("/collections", response_model=List[PrepCollectionOut])
def get_collections(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(PrepCollection).filter(PrepCollection.user_id == current_user.id).order_by(PrepCollection.createdAt.desc()).all()

@prep_router.post("/collections", response_model=PrepCollectionOut)
def create_collection(
    col_in: PrepCollectionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_id = "col_" + str(uuid.uuid4().hex)[:8]
    db_col = PrepCollection(
        id=new_id,
        name=col_in.name,
        description=col_in.description,
        user_id=current_user.id,
        createdAt=datetime.utcnow().isoformat()
    )
    db.add(db_col)
    db.commit()
    db.refresh(db_col)
    return db_col

@prep_router.get("/collections/{collection_id}", response_model=PrepCollectionOut)
def get_collection(
    collection_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_col = db.query(PrepCollection).filter(
        PrepCollection.id == collection_id,
        PrepCollection.user_id == current_user.id
    ).first()
    if not db_col:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collection not found"
        )
    return db_col

@prep_router.put("/collections/{collection_id}", response_model=PrepCollectionOut)
def update_collection(
    collection_id: str,
    col_in: PrepCollectionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_col = db.query(PrepCollection).filter(
        PrepCollection.id == collection_id,
        PrepCollection.user_id == current_user.id
    ).first()
    if not db_col:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collection not found"
        )
    if col_in.name is not None:
        db_col.name = col_in.name
    if col_in.description is not None:
        db_col.description = col_in.description

    db.commit()
    db.refresh(db_col)
    return db_col

@prep_router.delete("/collections/{collection_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_collection(
    collection_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_col = db.query(PrepCollection).filter(
        PrepCollection.id == collection_id,
        PrepCollection.user_id == current_user.id
    ).first()
    if not db_col:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collection not found"
        )
    db.delete(db_col)
    db.commit()
    return None

# --- Questions ---

@prep_router.post("/collections/{collection_id}/questions", response_model=PrepQuestionOut)
def create_question(
    collection_id: str,
    q_in: PrepQuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_col = db.query(PrepCollection).filter(
        PrepCollection.id == collection_id,
        PrepCollection.user_id == current_user.id
    ).first()
    if not db_col:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collection not found"
        )
    new_id = "q_" + str(uuid.uuid4().hex)[:8]
    
    db_q = PrepQuestion(
        id=new_id,
        collection_id=collection_id,
        type=q_in.type,
        question=q_in.question,
        user_id=current_user.id,
        createdAt=datetime.utcnow().isoformat()
    )
    db_q.options = q_in.options
    db_q.answer = q_in.answer
    
    db.add(db_q)
    db.commit()
    db.refresh(db_q)
    return db_q

@prep_router.put("/questions/{question_id}", response_model=PrepQuestionOut)
def update_question(
    question_id: str,
    q_in: PrepQuestionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_q = db.query(PrepQuestion).filter(
        PrepQuestion.id == question_id,
        PrepQuestion.user_id == current_user.id
    ).first()
    if not db_q:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )
    if q_in.type is not None:
        db_q.type = q_in.type
    if q_in.question is not None:
        db_q.question = q_in.question
    if q_in.options is not None:
        db_q.options = q_in.options
    if q_in.answer is not None:
        db_q.answer = q_in.answer

    db.commit()
    db.refresh(db_q)
    return db_q

@prep_router.delete("/questions/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(
    question_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_q = db.query(PrepQuestion).filter(
        PrepQuestion.id == question_id,
        PrepQuestion.user_id == current_user.id
    ).first()
    if not db_q:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )
    db.delete(db_q)
    db.commit()
    return None
