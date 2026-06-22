from pydantic import BaseModel, Field
from typing import List, Optional

# --- User Schemas ---
class UserCreate(BaseModel):
    username: str
    password: str = Field(..., max_length=72)
    email: Optional[str] = None
    avatar: Optional[str] = "emerald"

class UserLogin(BaseModel):
    username: str
    password: str = Field(..., max_length=72)

class UserOut(BaseModel):
    id: str
    username: str
    email: Optional[str] = None
    avatar: Optional[str] = "emerald"

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    avatar: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = Field(None, max_length=72)

# --- NotePage Schemas ---
class NotePageCreate(BaseModel):
    title: str
    content: Optional[str] = ""

class NotePageUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None

class NotePageOut(BaseModel):
    id: str
    title: str
    content: str
    updatedAt: str
    notebook_id: str

    class Config:
        from_attributes = True

# --- Flashcard Schemas ---
class FlashcardCreate(BaseModel):
    question: str
    answer: str

class FlashcardOut(BaseModel):
    id: str
    question: str
    answer: str
    notebook_id: str

    class Config:
        from_attributes = True

# --- Notebook Schemas ---
class NotebookCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    icon: str
    keywords: Optional[List[str]] = []

class NotebookUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    keywords: Optional[List[str]] = None

class NotebookOut(BaseModel):
    id: str
    title: str
    description: str
    icon: str
    updatedAt: str
    keywords: List[str] = []
    pages: List[NotePageOut] = []
    flashcards: List[FlashcardOut] = []

    class Config:
        from_attributes = True

# --- QuickNote Schemas ---
class QuickNoteCreate(BaseModel):
    title: str
    content: str = ""
    color: str = "slate"
    pinned: bool = False

class QuickNoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    color: Optional[str] = None
    pinned: Optional[bool] = None

class QuickNoteOut(BaseModel):
    id: str
    title: str
    content: str
    color: str
    pinned: bool
    createdAt: str
    user_id: str

    class Config:
        from_attributes = True

# --- TaskGroup Schemas ---
class TaskGroupCreate(BaseModel):
    name: str
    color: str = "emerald"

class TaskGroupUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None

class TaskGroupOut(BaseModel):
    id: str
    name: str
    color: str
    user_id: str

    class Config:
        from_attributes = True

# --- Task Schemas ---
class TaskCreate(BaseModel):
    title: str
    notes: Optional[str] = None
    groupId: str
    completed: Optional[bool] = False

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None
    groupId: Optional[str] = None
    completed: Optional[bool] = None

class TaskOut(BaseModel):
    id: str
    title: str
    notes: Optional[str] = None
    groupId: str
    createdAt: str
    user_id: str
    completed: bool

    class Config:
        from_attributes = True

# --- Habit / Routine Schemas ---
class HabitCreate(BaseModel):
    title: str
    description: Optional[str] = None
    icon: str
    color: str
    category: str
    frequency: str
    targetDays: Optional[List[int]] = []
    goal: Optional[float] = None
    goalUnit: Optional[str] = None

class HabitUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    category: Optional[str] = None
    frequency: Optional[str] = None
    targetDays: Optional[List[int]] = None
    goal: Optional[float] = None
    goalUnit: Optional[str] = None

class HabitOut(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    icon: str
    color: str
    category: str
    frequency: str
    targetDays: List[int] = []
    goal: Optional[float] = None
    goalUnit: Optional[str] = None
    createdAt: str
    user_id: str

    class Config:
        from_attributes = True

# --- HabitLog Schemas ---
class HabitLogCreate(BaseModel):
    habitId: str
    date: str
    completed: bool
    count: Optional[float] = None

class HabitLogUpdate(BaseModel):
    completed: Optional[bool] = None
    count: Optional[float] = None

class HabitLogOut(BaseModel):
    habitId: str
    date: str
    completed: bool
    count: Optional[float] = None

    class Config:
        from_attributes = True

# --- Drive Schemas ---
class DriveItemCreate(BaseModel):
    name: str
    type: str  # 'folder' or 'file'
    parentId: Optional[str] = None
    fileType: Optional[str] = None
    size: Optional[str] = None

class DriveItemUpdate(BaseModel):
    name: Optional[str] = None
    parentId: Optional[str] = None

class DriveItemMove(BaseModel):
    parentId: Optional[str] = None

class DriveItemOut(BaseModel):
    id: str
    name: str
    type: str
    parentId: Optional[str] = None
    fileType: Optional[str] = None
    size: Optional[str] = None
    updatedAt: str
    user_id: str

    class Config:
        from_attributes = True


# --- PrepQuestion Schemas ---
class PrepQuestionCreate(BaseModel):
    type: str  # 'mcq' or 'qa'
    question: str
    options: Optional[List[str]] = []
    answer: str

class PrepQuestionUpdate(BaseModel):
    type: Optional[str] = None
    question: Optional[str] = None
    options: Optional[List[str]] = None
    answer: Optional[str] = None

class PrepQuestionOut(BaseModel):
    id: str
    collection_id: str
    type: str
    question: str
    options: List[str] = []
    answer: str
    createdAt: str
    user_id: str

    class Config:
        from_attributes = True


# --- PrepCollection Schemas ---
class PrepCollectionCreate(BaseModel):
    name: str
    description: Optional[str] = ""

class PrepCollectionUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class PrepCollectionOut(BaseModel):
    id: str
    name: str
    description: str
    createdAt: str
    user_id: str
    questions: List[PrepQuestionOut] = []

    class Config:
        from_attributes = True


# --- CalendarEvent Schemas ---
class CalendarEventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    startDate: str
    endDate: str
    color: Optional[str] = "emerald"
    allDay: Optional[bool] = False

class CalendarEventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    color: Optional[str] = None
    allDay: Optional[bool] = None

class CalendarEventOut(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    startDate: str
    endDate: str
    color: str
    allDay: bool
    user_id: str

    class Config:
        from_attributes = True


