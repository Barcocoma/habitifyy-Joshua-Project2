from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db, MoodLogModel, UserModel
from schemas import MoodLog
from utils.auth import get_current_user

router = APIRouter(prefix="/api/mood-logs", tags=["mood-logs"])

@router.get("", response_model=List[MoodLog])
async def get_mood_logs(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    logs = db.query(MoodLogModel)\
        .filter(MoodLogModel.user_id == current_user.id)\
        .order_by(MoodLogModel.date.desc())\
        .all()
    return [
        MoodLog(
            id=log.id,
            date=log.date,
            mood=log.mood,
            note=log.note
        )
        for log in logs
    ]

@router.post("")
async def create_mood_log(mood_log: MoodLog, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    # Check if mood log already exists for this date
    existing = db.query(MoodLogModel).filter(
        MoodLogModel.date == mood_log.date,
        MoodLogModel.user_id == current_user.id
    ).first()
    
    if existing:
        # Update existing mood log
        existing.mood = mood_log.mood
        existing.note = mood_log.note
        existing.id = mood_log.id  # Update ID if provided
        db.commit()
        db.refresh(existing)
        return MoodLog(
            id=existing.id,
            date=existing.date,
            mood=existing.mood,
            note=existing.note
        )
    
    # Create new mood log
    db_mood_log = MoodLogModel(
        id=mood_log.id,
        user_id=current_user.id,
        date=mood_log.date,
        mood=mood_log.mood,
        note=mood_log.note
    )
    db.add(db_mood_log)
    db.commit()
    db.refresh(db_mood_log)
    return MoodLog(
        id=db_mood_log.id,
        date=db_mood_log.date,
        mood=db_mood_log.mood,
        note=db_mood_log.note
    )

@router.get("/{date}")
async def get_mood_log_by_date(date: str, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    log = db.query(MoodLogModel).filter(
        MoodLogModel.date == date,
        MoodLogModel.user_id == current_user.id
    ).first()
    if not log:
        return None
    return MoodLog(
        id=log.id,
        date=log.date,
        mood=log.mood,
        note=log.note
    )

