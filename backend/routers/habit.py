import uuid
import random
from datetime import datetime, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db, Habit, HabitLog, User
from schemas import HabitCreate, HabitUpdate, HabitOut, HabitLogCreate, HabitLogUpdate, HabitLogOut
from routers.auth import get_current_user

habit_router = APIRouter(prefix="/habits", tags=["habits"])

# --- Seeding Helpers ---
DUMMY_HABITS = [
    {
        "title": "Morning Study Session",
        "description": "Review notes or read for at least 30 minutes",
        "icon": "book",
        "color": "emerald",
        "category": "study",
        "frequency": "daily",
        "goal": 30.0,
        "goalUnit": "minutes",
        "days_ago": 14
    },
    {
        "title": "Drink Water",
        "description": "Stay hydrated throughout the day",
        "icon": "droplet",
        "color": "blue",
        "category": "health",
        "frequency": "daily",
        "goal": 8.0,
        "goalUnit": "glasses",
        "days_ago": 10
    },
    {
        "title": "Evening Walk",
        "description": "Go for a walk to unwind",
        "icon": "walking",
        "color": "amber",
        "category": "fitness",
        "frequency": "daily",
        "goal": None,
        "goalUnit": None,
        "days_ago": 7
    },
    {
        "title": "Meditation",
        "description": "10 minutes of mindfulness",
        "icon": "yoga",
        "color": "violet",
        "category": "mindfulness",
        "frequency": "daily",
        "goal": 10.0,
        "goalUnit": "minutes",
        "days_ago": 5
    },
    {
        "title": "Solve LeetCode",
        "description": "Practice at least one coding problem",
        "icon": "laptop",
        "color": "rose",
        "category": "study",
        "frequency": "daily",
        "goal": None,
        "goalUnit": None,
        "days_ago": 3
    }
]

def seed_user_habits(db: Session, user_id: str):
    now = datetime.utcnow()
    for h in DUMMY_HABITS:
        habit_id = "h_" + str(uuid.uuid4().hex)[:8]
        created_at_time = now - timedelta(days=h["days_ago"])
        
        db_habit = Habit(
            id=habit_id,
            title=h["title"],
            description=h["description"],
            icon=h["icon"],
            color=h["color"],
            category=h["category"],
            frequency=h["frequency"],
            targetDays_raw="",
            goal=h["goal"],
            goalUnit=h["goalUnit"],
            createdAt=created_at_time.isoformat(),
            user_id=user_id
        )
        db.add(db_habit)
        
        # Generate and seed dummy logs for this habit
        for i in range(20):
            log_date = now - timedelta(days=i)
            ds = log_date.strftime("%Y-%m-%d")
            completed = random.random() > 0.25 if i > 0 else False
            
            db_log = HabitLog(
                id="log_" + str(uuid.uuid4().hex)[:8],
                habitId=habit_id,
                date=ds,
                completed=completed,
                count=h["goal"] if (h["goal"] is not None and completed) else None,
                user_id=user_id
            )
            db.add(db_log)
    db.commit()

# --- Habits API ---
@habit_router.get("", response_model=List[HabitOut])
def get_habits(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user_habits = db.query(Habit).filter(Habit.user_id == current_user.id).all()
    if not user_habits:
        # Seed dummy habits and logs automatically
        seed_user_habits(db, current_user.id)
        user_habits = db.query(Habit).filter(Habit.user_id == current_user.id).all()
    return user_habits

@habit_router.post("", response_model=HabitOut)
def create_habit(
    habit_in: HabitCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_id = "h_" + str(uuid.uuid4().hex)[:8]
    db_habit = Habit(
        id=new_id,
        title=habit_in.title,
        description=habit_in.description,
        icon=habit_in.icon,
        color=habit_in.color,
        category=habit_in.category,
        frequency=habit_in.frequency,
        targetDays=habit_in.targetDays, # calls targetDays.setter property
        goal=habit_in.goal,
        goalUnit=habit_in.goalUnit,
        createdAt=datetime.utcnow().isoformat(),
        user_id=current_user.id
    )
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    return db_habit

@habit_router.put("/{habit_id}", response_model=HabitOut)
def update_habit(
    habit_id: str,
    habit_in: HabitUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_habit = db.query(Habit).filter(
        Habit.id == habit_id,
        Habit.user_id == current_user.id
    ).first()
    if not db_habit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found"
        )
    
    if habit_in.title is not None:
        db_habit.title = habit_in.title
    if habit_in.description is not None:
        db_habit.description = habit_in.description
    if habit_in.icon is not None:
        db_habit.icon = habit_in.icon
    if habit_in.color is not None:
        db_habit.color = habit_in.color
    if habit_in.category is not None:
        db_habit.category = habit_in.category
    if habit_in.frequency is not None:
        db_habit.frequency = habit_in.frequency
    if habit_in.targetDays is not None:
        db_habit.targetDays = habit_in.targetDays
    if habit_in.goal is not None:
        db_habit.goal = habit_in.goal
    if habit_in.goalUnit is not None:
        db_habit.goalUnit = habit_in.goalUnit

    db.commit()
    db.refresh(db_habit)
    return db_habit

@habit_router.delete("/{habit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_habit(
    habit_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_habit = db.query(Habit).filter(
        Habit.id == habit_id,
        Habit.user_id == current_user.id
    ).first()
    if not db_habit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found"
        )
    db.delete(db_habit)
    db.commit()
    return None

# --- Habit Logs API ---
@habit_router.get("/logs", response_model=List[HabitLogOut])
def get_habit_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(HabitLog).filter(HabitLog.user_id == current_user.id).all()

@habit_router.post("/logs", response_model=HabitLogOut)
def upsert_habit_log(
    log_in: HabitLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify the habit belongs to the user
    db_habit = db.query(Habit).filter(
        Habit.id == log_in.habitId,
        Habit.user_id == current_user.id
    ).first()
    if not db_habit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found"
        )

    # Check if a log already exists for this date and habit
    db_log = db.query(HabitLog).filter(
        HabitLog.habitId == log_in.habitId,
        HabitLog.date == log_in.date,
        HabitLog.user_id == current_user.id
    ).first()

    if db_log:
        db_log.completed = log_in.completed
        db_log.count = log_in.count
    else:
        new_log_id = "log_" + str(uuid.uuid4().hex)[:8]
        db_log = HabitLog(
            id=new_log_id,
            habitId=log_in.habitId,
            date=log_in.date,
            completed=log_in.completed,
            count=log_in.count,
            user_id=current_user.id
        )
        db.add(db_log)

    db.commit()
    db.refresh(db_log)
    return db_log
