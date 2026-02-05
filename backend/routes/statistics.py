from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from database import get_db, HabitModel, HabitLogModel, SettingModel
from utils.statistics import calculate_streak, calculate_daily_average

router = APIRouter(prefix="/api/habits", tags=["statistics"])

@router.get("/{habit_id}/statistics")
async def get_habit_statistics(habit_id: str, db: Session = Depends(get_db)):
    """Get comprehensive statistics for a habit"""
    habit = db.query(HabitModel).filter(HabitModel.id == habit_id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    # Get all logs for this habit
    logs = db.query(HabitLogModel).filter(HabitLogModel.habit_id == habit_id).all()
    
    # Calculate basic statistics - count unique dates, not individual log entries
    completed_dates = set()
    failed_dates = set()
    skipped_dates = set()
    total_value = 0.0
    
    for log in logs:
        if log.status == 'completed':
            completed_dates.add(log.date)
            total_value += log.value
        elif log.status == 'failed':
            failed_dates.add(log.date)
        elif log.status == 'skipped':
            skipped_dates.add(log.date)
    
    completed = len(completed_dates)
    failed = len(failed_dates)
    skipped = len(skipped_dates)
    
    # Get off-mode entries from settings
    off_mode_entries = []
    settings = db.query(SettingModel).filter(SettingModel.key == "app_settings").first()
    if settings and settings.value and 'offModeEntries' in settings.value:
        off_mode_entries = settings.value.get('offModeEntries', [])
    
    # Calculate streak (consecutive completed days on scheduled days)
    streak = calculate_streak(habit, logs)
    
    # Calculate daily averages for different periods
    # Pass habit and off_mode_entries for proper filtering
    today = datetime.utcnow().date()
    daily_avg_day = calculate_daily_average(logs, habit, today, 'day', off_mode_entries)
    daily_avg_week = calculate_daily_average(logs, habit, today, 'week', off_mode_entries)
    daily_avg_month = calculate_daily_average(logs, habit, today, 'month', off_mode_entries)
    daily_avg_year = calculate_daily_average(logs, habit, today, 'year', off_mode_entries)
    
    return {
        "completed": completed,
        "failed": failed,
        "skipped": skipped,
        "totalValue": total_value,
        "streak": streak,
        "dailyAverages": {
            "day": daily_avg_day,
            "week": daily_avg_week,
            "month": daily_avg_month,
            "year": daily_avg_year
        }
    }

