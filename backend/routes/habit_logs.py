from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from datetime import datetime, date as date_type
from typing import List, Optional

from database import get_db, HabitLogModel, HabitModel, UserModel
from schemas import HabitLog
from utils.auth import get_current_user

router = APIRouter(prefix="/api/habit-logs", tags=["habit-logs"])

@router.get("", response_model=List[dict])
async def get_habit_logs(
    habit_id: Optional[str] = None, 
    date: Optional[str] = None, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Restrict logs to habits that belong to the current user
    habit_ids_query = db.query(HabitModel.id).filter(HabitModel.user_id == current_user.id)

    query = db.query(HabitLogModel).filter(HabitLogModel.habit_id.in_(habit_ids_query))
    if habit_id:
        query = query.filter(HabitLogModel.habit_id == habit_id)
    if date:
        query = query.filter(HabitLogModel.date == date)
    
    # Order by date descending (newest first), then by created_at descending
    logs = query.order_by(HabitLogModel.date.desc(), HabitLogModel.created_at.desc()).all()
    
    try:
        return [
            {
                "id": log.id,
                "habitId": log.habit_id,
                "date": log.date,
                "status": log.status,
                "value": log.value,
                "createdAt": log.created_at.isoformat() if log.created_at else None
            }
            for log in logs
        ]
    except Exception as e:
        print(f"Error formatting habit logs: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error fetching habit logs: {str(e)}")

@router.post("")
async def create_habit_log(
    habit_log: HabitLog, 
    manual_add: Optional[bool] = Query(False), 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Validate that the date is not in the future
    try:
        log_date = datetime.strptime(habit_log.date, "%Y-%m-%d").date()
        today = date_type.today()
        
        if log_date > today:
            raise HTTPException(
                status_code=400, 
                detail="Cannot log entries for future dates. Please select today or a past date."
            )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Expected YYYY-MM-DD.")
    
    # Ensure the habit belongs to the current user
    habit = db.query(HabitModel).filter(
        HabitModel.id == habit_log.habitId,
        HabitModel.user_id == current_user.id
    ).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found for current user")
    
    # If manual_add is True, always create a new entry (for manual additions from Log History)
    if manual_add:
        db_habit_log = HabitLogModel(
            habit_id=habit_log.habitId,
            date=habit_log.date,
            status=habit_log.status,
            value=habit_log.value,
            created_at=datetime.utcnow()
        )
        db.add(db_habit_log)
        db.commit()
        db.refresh(db_habit_log)
        return {
            "id": db_habit_log.id,
            "habitId": db_habit_log.habit_id,
            "date": db_habit_log.date,
            "status": db_habit_log.status,
            "value": db_habit_log.value,
            "createdAt": db_habit_log.created_at.isoformat() if db_habit_log.created_at else None
        }
    
    # For status updates (complete/skip/fail buttons), update existing log if it exists
    # Find the most recent log entry for this habit and date
    existing_log = db.query(HabitLogModel).filter(
        HabitLogModel.habit_id == habit_log.habitId,
        HabitLogModel.date == habit_log.date
    ).order_by(HabitLogModel.created_at.desc()).first()
    
    if existing_log:
        # Update existing log entry - preserve original created_at timestamp
        existing_log.status = habit_log.status
        existing_log.value = habit_log.value
        # Don't update created_at - keep the original timestamp
        db.commit()
        db.refresh(existing_log)
        return {
            "id": existing_log.id,
            "habitId": existing_log.habit_id,
            "date": existing_log.date,
            "status": existing_log.status,
            "value": existing_log.value,
            "createdAt": existing_log.created_at.isoformat() if existing_log.created_at else None
        }
    
    # No existing log found - create new entry
    db_habit_log = HabitLogModel(
        habit_id=habit_log.habitId,
        date=habit_log.date,
        status=habit_log.status,
        value=habit_log.value,
        created_at=datetime.utcnow()
    )
    db.add(db_habit_log)
    db.commit()
    db.refresh(db_habit_log)
    return {
        "id": db_habit_log.id,
        "habitId": db_habit_log.habit_id,
        "date": db_habit_log.date,
        "status": db_habit_log.status,
        "value": db_habit_log.value,
        "createdAt": db_habit_log.created_at.isoformat() if db_habit_log.created_at else None
    }

@router.delete("")
async def delete_habit_log(
    habit_id: Optional[str] = None, 
    date: Optional[str] = None, 
    log_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Delete log entries - can filter by log_id (specific entry), or by habit_id and/or date"""
    query = db.query(HabitLogModel)
    
    # If log_id is provided, delete only that specific entry
    if log_id:
        log = query.filter(HabitLogModel.id == log_id).first()
        if log:
            db.delete(log)
            db.commit()
            return {"message": f"Deleted log entry {log_id}"}
        else:
            raise HTTPException(status_code=404, detail="Log entry not found")
    
    # Otherwise, delete by habit_id and/or date (backward compatibility)
    if habit_id:
        query = query.filter(HabitLogModel.habit_id == habit_id)
    if date:
        query = query.filter(HabitLogModel.date == date)
    
    logs = query.all()
    
    for log in logs:
        db.delete(log)
    db.commit()
    return {"message": f"Deleted {len(logs)} log entries"}

