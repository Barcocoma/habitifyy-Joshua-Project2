from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db, HabitNoteModel, UserModel
from schemas import HabitNote
from utils.auth import get_current_user

router = APIRouter(prefix="/api/habits", tags=["notes"])

@router.get("/{habit_id}/notes", response_model=List[dict])
async def get_habit_notes(habit_id: str, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    notes = db.query(HabitNoteModel)\
        .filter(
            HabitNoteModel.habit_id == habit_id,
            HabitNoteModel.user_id == current_user.id
        )\
        .order_by(HabitNoteModel.created_at.desc())\
        .all()
    return [
        {
            "id": note.id,
            "habitId": note.habit_id,
            "text": note.text,
            "imageUrl": note.image_url,
            "mood": note.mood,
            "timestamp": note.created_at.isoformat() if note.created_at else None
        }
        for note in notes
    ]

@router.post("/{habit_id}/notes")
async def create_habit_note(habit_id: str, note: HabitNote, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    db_note = HabitNoteModel(
        id=note.id,
        habit_id=habit_id,
        user_id=current_user.id,
        text=note.text,
        image_url=note.imageUrl,
        mood=note.mood
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return {
        "id": db_note.id,
        "habitId": db_note.habit_id,
        "text": db_note.text,
        "imageUrl": db_note.image_url,
        "mood": db_note.mood,
        "timestamp": db_note.created_at.isoformat() if db_note.created_at else None
    }

@router.delete("/{habit_id}/notes/{note_id}")
async def delete_habit_note(habit_id: str, note_id: str, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    note = db.query(HabitNoteModel).filter(
        HabitNoteModel.id == note_id,
        HabitNoteModel.habit_id == habit_id,
        HabitNoteModel.user_id == current_user.id
    ).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"message": "Note deleted successfully"}

