import uuid
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db, TaskGroup, Task, User
from schemas import TaskGroupCreate, TaskGroupUpdate, TaskGroupOut, TaskCreate, TaskUpdate, TaskOut
from routers.auth import get_current_user

task_router = APIRouter(prefix="", tags=["tasks"])

# --- Task Groups ---
@task_router.get("/task-groups", response_model=List[TaskGroupOut])
def get_task_groups(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(TaskGroup).filter(TaskGroup.user_id == current_user.id).all()

@task_router.post("/task-groups", response_model=TaskGroupOut)
def create_task_group(
    group_in: TaskGroupCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_id = "group_" + str(uuid.uuid4().hex)[:8]
    db_group = TaskGroup(
        id=new_id,
        name=group_in.name,
        color=group_in.color,
        user_id=current_user.id
    )
    db.add(db_group)
    db.commit()
    db.refresh(db_group)
    return db_group

@task_router.put("/task-groups/{group_id}", response_model=TaskGroupOut)
def update_task_group(
    group_id: str,
    group_in: TaskGroupUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_group = db.query(TaskGroup).filter(
        TaskGroup.id == group_id,
        TaskGroup.user_id == current_user.id
    ).first()
    if not db_group:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task group not found"
        )
    if group_in.name is not None:
        db_group.name = group_in.name
    if group_in.color is not None:
        db_group.color = group_in.color

    db.commit()
    db.refresh(db_group)
    return db_group

@task_router.delete("/task-groups/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task_group(
    group_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_group = db.query(TaskGroup).filter(
        TaskGroup.id == group_id,
        TaskGroup.user_id == current_user.id
    ).first()
    if not db_group:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task group not found"
        )
    # Delete all tasks in the group as cascade
    db.query(Task).filter(
        Task.groupId == group_id,
        Task.user_id == current_user.id
    ).delete()
    db.delete(db_group)
    db.commit()
    return None

# --- Tasks ---
@task_router.get("/tasks", response_model=List[TaskOut])
def get_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Task).filter(Task.user_id == current_user.id).order_by(Task.createdAt.asc()).all()

@task_router.post("/tasks", response_model=TaskOut)
def create_task(
    task_in: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_id = "task_" + str(uuid.uuid4().hex)[:8]
    db_task = Task(
        id=new_id,
        title=task_in.title,
        notes=task_in.notes,
        groupId=task_in.groupId,
        user_id=current_user.id,
        createdAt=datetime.utcnow().isoformat(),
        completed=task_in.completed or False
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@task_router.put("/tasks/{task_id}", response_model=TaskOut)
def update_task(
    task_id: str,
    task_in: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()
    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    if task_in.title is not None:
        db_task.title = task_in.title
    if task_in.notes is not None:
        db_task.notes = task_in.notes
    if task_in.groupId is not None:
        db_task.groupId = task_in.groupId
    if task_in.completed is not None:
        db_task.completed = task_in.completed

    db.commit()
    db.refresh(db_task)
    return db_task

@task_router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()
    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    db.delete(db_task)
    db.commit()
    return None
