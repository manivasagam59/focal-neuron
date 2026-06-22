import os
import shutil
import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session

from database import get_db, DriveItem, User
from schemas import DriveItemCreate, DriveItemUpdate, DriveItemOut, DriveItemMove
from routers.auth import get_current_user
from config import settings

drive_router = APIRouter(prefix="/drive", tags=["drive"])

# Resolve physical storage directory from config or fallback to local drive_files
if settings.drive_base_dir:
    DRIVE_BASE_DIR = os.path.abspath(settings.drive_base_dir)
else:
    DRIVE_BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "drive_files"))

os.makedirs(DRIVE_BASE_DIR, exist_ok=True)

# ── Path Resolution Helpers ──────────────────────────────────────────────────

def resolve_physical_path(db: Session, parent_id: Optional[str], name: str, user_id: str) -> str:
    user_dir = os.path.join(DRIVE_BASE_DIR, user_id)
    os.makedirs(user_dir, exist_ok=True)
    
    if not parent_id:
        return os.path.join(user_dir, name)
    
    # Traverse parents up to root to construct correct folder path
    segments = []
    curr_id = parent_id
    while curr_id:
        item = db.query(DriveItem).filter(DriveItem.id == curr_id, DriveItem.user_id == user_id).first()
        if not item:
            break
        segments.insert(0, item.name)
        curr_id = item.parentId
        
    return os.path.join(user_dir, *segments, name)

def update_child_paths(db: Session, parent_id: str, old_parent_path: str, new_parent_path: str, user_id: str):
    children = db.query(DriveItem).filter(DriveItem.parentId == parent_id, DriveItem.user_id == user_id).all()
    for child in children:
        relative_path = os.path.relpath(child.physical_path, old_parent_path)
        new_child_path = os.path.join(new_parent_path, relative_path)
        child.physical_path = new_child_path
        if child.type == 'folder':
            update_child_paths(db, child.id, child.physical_path, new_child_path, user_id)

def get_recursive_child_ids(db: Session, item_id: str, user_id: str, collector: set):
    children = db.query(DriveItem).filter(DriveItem.parentId == item_id, DriveItem.user_id == user_id).all()
    for child in children:
        collector.add(child.id)
        if child.type == 'folder':
            get_recursive_child_ids(db, child.id, user_id, collector)

# ── Endpoints ─────────────────────────────────────────────────────────────────

@drive_router.get("", response_model=List[DriveItemOut])
def get_drive_items(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(DriveItem).filter(DriveItem.user_id == current_user.id).order_by(DriveItem.type.asc(), DriveItem.name.asc()).all()

@drive_router.post("/folders", response_model=DriveItemOut)
def create_folder(
    folder_in: DriveItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if a folder/file with the same name already exists in this folder
    existing = db.query(DriveItem).filter(
        DriveItem.parentId == folder_in.parentId,
        DriveItem.user_id == current_user.id,
        DriveItem.name.ilike(folder_in.name)
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An item named '{folder_in.name}' already exists in this directory."
        )

    new_id = "fol_" + str(uuid.uuid4().hex)[:8]
    physical_path = resolve_physical_path(db, folder_in.parentId, folder_in.name, current_user.id)
    
    # Create directory physically on disk
    os.makedirs(physical_path, exist_ok=True)

    db_folder = DriveItem(
        id=new_id,
        name=folder_in.name,
        type="folder",
        parentId=folder_in.parentId,
        updatedAt=datetime.utcnow().isoformat(),
        user_id=current_user.id,
        physical_path=physical_path
    )
    db.add(db_folder)
    db.commit()
    db.refresh(db_folder)
    return db_folder

@drive_router.post("/upload", response_model=DriveItemOut)
async def upload_file(
    file: UploadFile = File(...),
    parentId: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    name = file.filename
    # Check if item with same name exists
    existing = db.query(DriveItem).filter(
        DriveItem.parentId == parentId,
        DriveItem.user_id == current_user.id,
        DriveItem.name.ilike(name)
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A file named '{name}' already exists in this directory."
        )

    physical_path = resolve_physical_path(db, parentId, name, current_user.id)
    
    # Ensure folder structure exists physically on disk
    os.makedirs(os.path.dirname(physical_path), exist_ok=True)

    # Save to disk
    with open(physical_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Calculate file size representation
    file_bytes = os.path.getsize(physical_path)
    if file_bytes < 1024:
        size_str = f"{file_bytes} B"
    elif file_bytes < 1024 * 1024:
        size_str = f"{round(file_bytes / 1024, 1)} KB"
    else:
        size_str = f"{round(file_bytes / (1024 * 1024), 1)} MB"

    # Identify file extension group
    ext = name.split(".")[-1].lower() if "." in name else ""
    fileType = 'file'
    if ext in ['pdf']:
        fileType = 'pdf'
    elif ext in ['png', 'jpg', 'jpeg', 'gif', 'svg']:
        fileType = 'image'
    elif ext in ['doc', 'docx', 'txt', 'rtf']:
        fileType = 'doc'
    elif ext in ['zip', 'rar', '7z', 'tar', 'gz']:
        fileType = 'zip'
    elif ext in ['js', 'ts', 'tsx', 'jsx', 'html', 'css', 'py', 'java', 'cpp', 'c', 'json']:
        fileType = 'code'

    new_id = "fil_" + str(uuid.uuid4().hex)[:8]
    db_file = DriveItem(
        id=new_id,
        name=name,
        type="file",
        parentId=parentId,
        fileType=fileType,
        size=size_str,
        updatedAt=datetime.utcnow().isoformat(),
        user_id=current_user.id,
        physical_path=physical_path
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    return db_file

@drive_router.put("/{item_id}", response_model=DriveItemOut)
def rename_item(
    item_id: str,
    item_in: DriveItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_item = db.query(DriveItem).filter(
        DriveItem.id == item_id,
        DriveItem.user_id == current_user.id
    ).first()
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found"
        )

    new_name = item_in.name
    if not new_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Name cannot be empty"
        )

    # Rename File name while preserving extension
    if db_item.type == 'file':
        orig_ext = os.path.splitext(db_item.name)[1]  # e.g., '.pdf'
        if orig_ext and not new_name.lower().endswith(orig_ext.lower()):
            new_name = new_name + orig_ext

    # Check for name collisions
    existing = db.query(DriveItem).filter(
        DriveItem.id != item_id,
        DriveItem.parentId == db_item.parentId,
        DriveItem.user_id == current_user.id,
        DriveItem.name.ilike(new_name)
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An item named '{new_name}' already exists in this directory."
        )

    # Resolve new physical path and move physically on disk
    old_path = db_item.physical_path
    new_path = resolve_physical_path(db, db_item.parentId, new_name, current_user.id)
    
    if os.path.exists(old_path):
        try:
            shutil.move(old_path, new_path)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to move physical files: {str(e)}"
            )

    # Update database record
    db_item.name = new_name
    db_item.physical_path = new_path
    db_item.updatedAt = datetime.utcnow().isoformat()

    # If it is a folder, recursively update database paths for all children
    if db_item.type == 'folder':
        update_child_paths(db, db_item.id, old_path, new_path, current_user.id)

    db.commit()
    db.refresh(db_item)
    return db_item

@drive_router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_item = db.query(DriveItem).filter(
        DriveItem.id == item_id,
        DriveItem.user_id == current_user.id
    ).first()
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found"
        )

    # Delete physically from disk
    physical_path = db_item.physical_path
    if physical_path and os.path.exists(physical_path):
        try:
            if db_item.type == 'folder':
                shutil.rmtree(physical_path)
            else:
                os.remove(physical_path)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to remove files physically: {str(e)}"
            )

    # Collect recursive children ids to delete records from DB
    collector = {item_id}
    if db_item.type == 'folder':
        get_recursive_child_ids(db, item_id, current_user.id, collector)

    # Delete records from SQLite database
    db.query(DriveItem).filter(DriveItem.id.in_(collector), DriveItem.user_id == current_user.id).delete(synchronize_session=False)
    db.commit()
    return None

from fastapi.responses import FileResponse

@drive_router.get("/download/{item_id}")
def download_file(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_item = db.query(DriveItem).filter(
        DriveItem.id == item_id,
        DriveItem.user_id == current_user.id
    ).first()
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found"
        )
    if db_item.type == 'folder':
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot download a folder directly"
        )
    physical_path = db_item.physical_path
    if not physical_path or not os.path.exists(physical_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Physical file not found on disk"
        )
        
    import mimetypes
    media_type, _ = mimetypes.guess_type(db_item.name)
    if not media_type:
        media_type = "application/octet-stream"
        
    return FileResponse(
        path=physical_path,
        filename=db_item.name,
        media_type=media_type
    )

@drive_router.put("/{item_id}/move", response_model=DriveItemOut)
def move_item(
    item_id: str,
    move_in: DriveItemMove,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_item = db.query(DriveItem).filter(
        DriveItem.id == item_id,
        DriveItem.user_id == current_user.id
    ).first()
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found"
        )
        
    new_parent_id = move_in.parentId
    if new_parent_id == "":
        new_parent_id = None
        
    if new_parent_id == item_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot move an item into itself."
        )
        
    # Check that new parent is not a child of the current item (if current item is a folder)
    if db_item.type == 'folder' and new_parent_id:
        child_ids = set()
        get_recursive_child_ids(db, item_id, current_user.id, child_ids)
        if new_parent_id in child_ids:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot move a folder into its own subfolders."
            )
            
    # Check if a file or folder with the same name already exists in the destination folder
    existing = db.query(DriveItem).filter(
        DriveItem.parentId == new_parent_id,
        DriveItem.user_id == current_user.id,
        DriveItem.name.ilike(db_item.name),
        DriveItem.id != item_id
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An item named '{db_item.name}' already exists in the destination folder."
        )
        
    # Resolve physical paths
    old_path = db_item.physical_path
    new_path = resolve_physical_path(db, new_parent_id, db_item.name, current_user.id)
    
    # Ensure physical parent folder exists
    os.makedirs(os.path.dirname(new_path), exist_ok=True)
    
    if old_path and os.path.exists(old_path):
        try:
            shutil.move(old_path, new_path)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to move physical files: {str(e)}"
            )
            
    # Update DB record
    db_item.parentId = new_parent_id
    db_item.physical_path = new_path
    db_item.updatedAt = datetime.utcnow().isoformat()
    
    # If it is a folder, recursively update database paths for all children
    if db_item.type == 'folder':
        update_child_paths(db, db_item.id, old_path, new_path, current_user.id)
        
    db.commit()
    db.refresh(db_item)
    return db_item
