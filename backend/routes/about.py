from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Dict, Any
import json

from database import get_db, HabitModel

router = APIRouter(prefix="/api/habits", tags=["about"])

@router.put("/{habit_id}/about")
async def update_habit_about(
    habit_id: str,
    about_data: Dict[str, Any],
    db: Session = Depends(get_db)
):
    try:
        habit = db.query(HabitModel).filter(HabitModel.id == habit_id).first()
        if not habit:
            raise HTTPException(status_code=404, detail="Habit not found")
        
        if "description" in about_data:
            habit.description = about_data["description"] or None
        if "actionList" in about_data:
            habit.action_list = about_data["actionList"] or []
        
        habit.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(habit)
        
        return {
            "description": habit.description or "",
            "actionList": habit.action_list if isinstance(habit.action_list, list) else json.loads(habit.action_list) if isinstance(habit.action_list, str) else (habit.action_list if habit.action_list else [])
        }
    except Exception as e:
        db.rollback()
        print(f"Error updating habit about: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error updating habit: {str(e)}")

