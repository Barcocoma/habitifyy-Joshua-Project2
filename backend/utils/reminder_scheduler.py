import asyncio
from datetime import datetime, time
from typing import List, Dict
from sqlalchemy.orm import Session
from database import SessionLocal, HabitModel, HabitLogModel, UserModel
from utils.email_service import EmailService
from utils.helpers import habit_model_to_dict
import json

class ReminderScheduler:
    def __init__(self):
        self.email_service = EmailService()
        self.sent_reminders_today: Dict[str, set] = {}  # Track sent reminders per user
        
    def _get_user_email(self, db: Session, user_id: str) -> str:
        """Get user's email address from database."""
        user = db.query(UserModel).filter(UserModel.id == user_id).first()
        if user:
            return user.email
        return ""
    
    def _get_user_name(self, db: Session, user_id: str) -> str:
        """Get user's name for email personalization."""
        user = db.query(UserModel).filter(UserModel.id == user_id).first()
        if user:
            if user.first_name and user.last_name:
                return f"{user.first_name} {user.last_name}"
            elif user.name:
                return user.name
            elif user.first_name:
                return user.first_name
        return None
    
    def _is_date_scheduled(self, habit: HabitModel, check_date: datetime) -> bool:
        """Check if a date is scheduled for a habit based on repeat pattern."""
        # Parse start date from "M / D / YYYY" format
        try:
            parts = habit.start_date.split('/')
            if len(parts) == 3:
                month = int(parts[0].strip())  # Already 1-indexed (1-12)
                day = int(parts[1].strip())
                year = int(parts[2].strip())
                start_date = datetime(year, month, day)
            else:
                return False
        except:
            return False
        
        check_date_normalized = datetime(check_date.year, check_date.month, check_date.day)
        start_date_normalized = datetime(start_date.year, start_date.month, start_date.day)
        
        if check_date_normalized < start_date_normalized:
            return False
        
        repeat = habit.repeat
        day_of_week = check_date.weekday()  # 0 = Monday, 6 = Sunday
        
        if 'Daily' in repeat:
            if 'Every Day' in repeat:
                return True
            elif 'Weekdays' in repeat:
                return day_of_week < 5  # Monday to Friday
            elif 'Weekends' in repeat:
                return day_of_week >= 5  # Saturday and Sunday
        elif 'Weekly' in repeat:
            return day_of_week == start_date.weekday()
        elif 'Monthly' in repeat:
            return check_date.day == start_date.day
        
        return True
    
    def _is_already_completed_today(self, db: Session, habit_id: str, today_str: str) -> bool:
        """Check if habit is already completed today."""
        log = db.query(HabitLogModel).filter(
            HabitLogModel.habit_id == habit_id,
            HabitLogModel.date == today_str,
            HabitLogModel.status == 'completed'
        ).first()
        return log is not None
    
    def _should_send_reminder(
        self, 
        db: Session, 
        habit: HabitModel, 
        reminder_time: str,
        current_time: datetime
    ) -> bool:
        """Check if reminder should be sent now."""
        today_str = current_time.strftime("%Y-%m-%d")
        user_key = f"{habit.user_id}_{today_str}"
        
        # Check if we already sent this reminder today
        reminder_key = f"{habit.id}_{reminder_time}"
        if user_key not in self.sent_reminders_today:
            self.sent_reminders_today[user_key] = set()
        
        if reminder_key in self.sent_reminders_today[user_key]:
            return False  # Already sent today
        
        # Check if habit is scheduled for today
        if not self._is_date_scheduled(habit, current_time):
            return False
        
        # Check if already completed today
        if self._is_already_completed_today(db, habit.id, today_str):
            return False
        
        # Check if current time matches reminder time (within 1 minute window)
        try:
            hour, minute = reminder_time.split(':')
            reminder_hour = int(hour)
            reminder_minute = int(minute)
            
            current_hour = current_time.hour
            current_minute = current_time.minute
            
            # Send reminder if current time is within 1 minute of reminder time
            if current_hour == reminder_hour and abs(current_minute - reminder_minute) <= 1:
                return True
        except:
            pass
        
        return False
    
    async def check_and_send_reminders(self):
        """Check all habits and send reminders if needed."""
        if not self.email_service.is_configured():
            return  # Email service not configured, skip
        
        db = SessionLocal()
        try:
            current_time = datetime.now()
            today_str = current_time.strftime("%Y-%m-%d")
            
            # Get all active habits
            habits = db.query(HabitModel).all()
            
            sent_count = 0
            for habit in habits:
                if not habit.reminders:
                    continue
                
                # Parse reminders (could be JSON string or list)
                reminders = habit.reminders
                if isinstance(reminders, str):
                    try:
                        reminders = json.loads(reminders)
                    except:
                        continue
                
                if not isinstance(reminders, list):
                    continue
                
                # Check each reminder time
                for reminder_time in reminders:
                    if self._should_send_reminder(db, habit, reminder_time, current_time):
                        # Get user email
                        user_email = self._get_user_email(db, habit.user_id)
                        if not user_email:
                            continue
                        
                        # Get user name for personalization
                        user_name = self._get_user_name(db, habit.user_id)
                        
                        # Send email
                        if self.email_service.send_reminder_email(
                            to_email=user_email,
                            habit_name=habit.name,
                            reminder_time=reminder_time,
                            user_name=user_name
                        ):
                            # Mark as sent
                            user_key = f"{habit.user_id}_{today_str}"
                            reminder_key = f"{habit.id}_{reminder_time}"
                            if user_key not in self.sent_reminders_today:
                                self.sent_reminders_today[user_key] = set()
                            self.sent_reminders_today[user_key].add(reminder_key)
                            sent_count += 1
                            
        except Exception as e:
            print(f"Error in reminder scheduler: {str(e)}")
        finally:
            db.close()
        
        if sent_count > 0:
            print(f"Sent {sent_count} reminder email(s) at {current_time.strftime('%Y-%m-%d %H:%M:%S')}")
    
    def clear_daily_cache(self):
        """Clear sent reminders cache (call this daily at midnight)."""
        self.sent_reminders_today.clear()

