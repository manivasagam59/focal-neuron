import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db, CalendarEvent, User
from schemas import CalendarEventCreate, CalendarEventUpdate, CalendarEventOut
from routers.auth import get_current_user

calendar_router = APIRouter(prefix="/calendar", tags=["calendar"])

@calendar_router.get("/events", response_model=List[CalendarEventOut])
def get_calendar_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(CalendarEvent).filter(CalendarEvent.user_id == current_user.id).all()

@calendar_router.post("/events", response_model=CalendarEventOut)
def create_calendar_event(
    event_in: CalendarEventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_id = "event_" + str(uuid.uuid4().hex)[:8]
    db_event = CalendarEvent(
        id=new_id,
        title=event_in.title,
        description=event_in.description,
        startDate=event_in.startDate,
        endDate=event_in.endDate,
        color=event_in.color or "emerald",
        allDay=event_in.allDay or False,
        user_id=current_user.id
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

@calendar_router.put("/events/{event_id}", response_model=CalendarEventOut)
def update_calendar_event(
    event_id: str,
    event_in: CalendarEventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_event = db.query(CalendarEvent).filter(
        CalendarEvent.id == event_id,
        CalendarEvent.user_id == current_user.id
    ).first()
    if not db_event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Calendar event not found"
        )
    if event_in.title is not None:
        db_event.title = event_in.title
    if event_in.description is not None:
        db_event.description = event_in.description
    if event_in.startDate is not None:
        db_event.startDate = event_in.startDate
    if event_in.endDate is not None:
        db_event.endDate = event_in.endDate
    if event_in.color is not None:
        db_event.color = event_in.color
    if event_in.allDay is not None:
        db_event.allDay = event_in.allDay

    db.commit()
    db.refresh(db_event)
    return db_event

@calendar_router.delete("/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_calendar_event(
    event_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_event = db.query(CalendarEvent).filter(
        CalendarEvent.id == event_id,
        CalendarEvent.user_id == current_user.id
    ).first()
    if not db_event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Calendar event not found"
        )
    db.delete(db_event)
    db.commit()
    return None
