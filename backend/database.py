import os
import json
from sqlalchemy import create_engine, Column, String, DateTime, ForeignKey, Text, Boolean, Float
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from datetime import datetime

DATABASE_URL = "sqlite:///./study_board.db"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    email = Column(String, unique=True, index=True, nullable=True)
    avatar = Column(String, nullable=True, default="emerald")

    notebooks = relationship("Notebook", back_populates="owner", cascade="all, delete-orphan")
    habits = relationship("Habit", back_populates="owner", cascade="all, delete-orphan")
    drive_items = relationship("DriveItem", back_populates="owner", cascade="all, delete-orphan")
    prep_collections = relationship("PrepCollection", back_populates="owner", cascade="all, delete-orphan")
    calendar_events = relationship("CalendarEvent", back_populates="owner", cascade="all, delete-orphan")

class Notebook(Base):
    __tablename__ = "notebooks"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text, nullable=True)
    icon = Column(String)
    updatedAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    keywords_raw = Column(Text, nullable=True)  # Stored as comma-separated or JSON
    user_id = Column(String, ForeignKey("users.id"))

    owner = relationship("User", back_populates="notebooks")
    pages = relationship("NotePage", back_populates="notebook", cascade="all, delete-orphan", order_by="NotePage.order_index")
    flashcards = relationship("Flashcard", back_populates="notebook", cascade="all, delete-orphan")

    @property
    def keywords(self):
        if not self.keywords_raw:
            return []
        return [k.strip() for k in self.keywords_raw.split(",") if k.strip()]

    @keywords.setter
    def keywords(self, val):
        if not val:
            self.keywords_raw = ""
        elif isinstance(val, list):
            self.keywords_raw = ",".join(val)
        else:
            self.keywords_raw = str(val)

class NotePage(Base):
    __tablename__ = "note_pages"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(Text, default="")
    updatedAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    notebook_id = Column(String, ForeignKey("notebooks.id"))
    order_index = Column(String, default="0") # For drag-to-reorder ordering

    notebook = relationship("Notebook", back_populates="pages")

class Flashcard(Base):
    __tablename__ = "flashcards"

    id = Column(String, primary_key=True, index=True)
    question = Column(Text)
    answer = Column(Text)
    notebook_id = Column(String, ForeignKey("notebooks.id"))

    notebook = relationship("Notebook", back_populates="flashcards")

class QuickNote(Base):
    __tablename__ = "quick_notes"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(Text, default="")
    color = Column(String, default="slate")
    pinned = Column(Boolean, default=False)
    createdAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    user_id = Column(String, ForeignKey("users.id"))

class TaskGroup(Base):
    __tablename__ = "task_groups"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    color = Column(String, default="emerald")
    user_id = Column(String, ForeignKey("users.id"))

class Task(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    notes = Column(Text, nullable=True)
    groupId = Column(String, ForeignKey("task_groups.id"))
    createdAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    user_id = Column(String, ForeignKey("users.id"))
    completed = Column(Boolean, default=False)

class Habit(Base):
    __tablename__ = "habits"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text, nullable=True)
    icon = Column(String)
    color = Column(String)
    category = Column(String)
    frequency = Column(String)
    targetDays_raw = Column(Text, nullable=True)
    goal = Column(Float, nullable=True)
    goalUnit = Column(String, nullable=True)
    createdAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    user_id = Column(String, ForeignKey("users.id"))

    owner = relationship("User", back_populates="habits")
    logs = relationship("HabitLog", back_populates="habit", cascade="all, delete-orphan")

    @property
    def targetDays(self):
        if not self.targetDays_raw:
            return []
        try:
            return [int(x.strip()) for x in self.targetDays_raw.split(",") if x.strip()]
        except Exception:
            return []

    @targetDays.setter
    def targetDays(self, val):
        if not val:
            self.targetDays_raw = ""
        elif isinstance(val, list):
            self.targetDays_raw = ",".join(str(x) for x in val)
        else:
            self.targetDays_raw = str(val)

class HabitLog(Base):
    __tablename__ = "habit_logs"

    id = Column(String, primary_key=True, index=True)
    habitId = Column(String, ForeignKey("habits.id"))
    date = Column(String, index=True) # YYYY-MM-DD
    completed = Column(Boolean, default=False)
    count = Column(Float, nullable=True)
    user_id = Column(String, ForeignKey("users.id"))

    habit = relationship("Habit", back_populates="logs")

class DriveItem(Base):
    __tablename__ = "drive_items"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    type = Column(String)  # 'folder' or 'file'
    parentId = Column(String, ForeignKey("drive_items.id"), nullable=True)
    fileType = Column(String, nullable=True)  # 'pdf', 'image', 'doc', 'zip', 'code', etc.
    size = Column(String, nullable=True)
    updatedAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    user_id = Column(String, ForeignKey("users.id"))
    physical_path = Column(String, nullable=True)

    owner = relationship("User", back_populates="drive_items")

class PrepCollection(Base):
    __tablename__ = "prep_collections"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text, nullable=True)
    createdAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    user_id = Column(String, ForeignKey("users.id"))

    owner = relationship("User", back_populates="prep_collections")
    questions = relationship("PrepQuestion", back_populates="collection", cascade="all, delete-orphan")

class PrepQuestion(Base):
    __tablename__ = "prep_questions"

    id = Column(String, primary_key=True, index=True)
    collection_id = Column(String, ForeignKey("prep_collections.id"))
    type = Column(String)  # 'mcq' or 'qa'
    question = Column(Text)
    options_raw = Column(Text, nullable=True)  # JSON-encoded array of options/choices for MCQ
    answer = Column(Text)  # correct answer text or index
    createdAt = Column(String, default=lambda: datetime.utcnow().isoformat())
    user_id = Column(String, ForeignKey("users.id"))

    collection = relationship("PrepCollection", back_populates="questions")

    @property
    def options(self):
        if not self.options_raw:
            return []
        try:
            return json.loads(self.options_raw)
        except Exception:
            return []

    @options.setter
    def options(self, val):
        if not val:
            self.options_raw = "[]"
        else:
            self.options_raw = json.dumps(val)

class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text, nullable=True)
    startDate = Column(String, index=True)
    endDate = Column(String, index=True)
    color = Column(String, default="emerald")
    allDay = Column(Boolean, default=False)
    user_id = Column(String, ForeignKey("users.id"))

    owner = relationship("User", back_populates="calendar_events")

def init_db():
    Base.metadata.create_all(bind=engine)
    # Check and migrate user avatar column if missing
    try:
        with engine.begin() as conn:
            conn.exec_driver_sql("ALTER TABLE users ADD COLUMN avatar VARCHAR;")
    except Exception:
        # Already exists or other SQLite error, ignore
        pass
    # Check and migrate tasks completed column if missing
    try:
        with engine.begin() as conn:
            conn.exec_driver_sql("ALTER TABLE tasks ADD COLUMN completed BOOLEAN DEFAULT 0;")
    except Exception:
        pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
