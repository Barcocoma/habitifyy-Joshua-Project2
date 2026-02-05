from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
import json

from database import get_db, HabitModel
from schemas import Habit
from utils.helpers import habit_model_to_dict
from utils.auth import get_current_user
from database import UserModel

router = APIRouter(prefix="/api/habits", tags=["habits"])

@router.get("", response_model=List[dict])
async def get_habits(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    habits = db.query(HabitModel).filter(HabitModel.user_id == current_user.id).all()
    return [habit_model_to_dict(habit) for habit in habits]

@router.post("")
async def create_habit(habit: Habit, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    # Check if habit with this ID already exists
    existing = db.query(HabitModel).filter(
        HabitModel.id == habit.id,
        HabitModel.user_id == current_user.id
    ).first()
    if existing:
        # Update existing habit
        existing.name = habit.name
        existing.type = habit.type
        existing.repeat = habit.repeat
        existing.goal_value = habit.goal.value
        existing.goal_unit = habit.goal.unit
        existing.goal_frequency = habit.goal.frequency
        existing.time_of_day = habit.timeOfDay
        existing.start_date = habit.startDate
        existing.end_condition = habit.endCondition
        existing.reminders = habit.reminders
        existing.area = habit.area
        existing.checklist = habit.checklist
        existing.integration = habit.integration
        existing.description = habit.description
        existing.action_list = habit.actionList if habit.actionList else []
        existing.updated_at = datetime.utcnow()
        db.commit()
        return habit_model_to_dict(existing)
    
    # Create new habit
    db_habit = HabitModel(
        id=habit.id,
        user_id=current_user.id,
        name=habit.name,
        type=habit.type,
        repeat=habit.repeat,
        goal_value=habit.goal.value,
        goal_unit=habit.goal.unit,
        goal_frequency=habit.goal.frequency,
        time_of_day=habit.timeOfDay,
        start_date=habit.startDate,
        end_condition=habit.endCondition,
        reminders=habit.reminders,
        area=habit.area,
        checklist=habit.checklist,
        integration=habit.integration,
        description=habit.description,
        action_list=habit.actionList if habit.actionList else []
    )
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    return habit_model_to_dict(db_habit)

@router.delete("/{habit_id}")
async def delete_habit(habit_id: str, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    habit = db.query(HabitModel).filter(
        HabitModel.id == habit_id,
        HabitModel.user_id == current_user.id
    ).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    db.delete(habit)
    db.commit()
    return {"message": "Habit deleted successfully"}

