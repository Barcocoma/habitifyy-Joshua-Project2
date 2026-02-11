from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from database import init_db, get_db, SettingModel
from utils.reminder_scheduler import ReminderScheduler

# Import routers
from routes import habits, areas, settings, mood_logs, habit_logs, statistics, notes, about, auth, magic_fill, reminders

app = FastAPI(title="HabitFlow API", version="1.0.0")

# Initialize reminder scheduler
reminder_scheduler = ReminderScheduler()
scheduler = AsyncIOScheduler()

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(habits.router)
app.include_router(statistics.router)  # Statistics routes: /api/habits/{habit_id}/statistics
app.include_router(notes.router)  # Notes routes: /api/habits/{habit_id}/notes
app.include_router(about.router)  # About routes: /api/habits/{habit_id}/about
app.include_router(areas.router)
app.include_router(settings.router)
app.include_router(mood_logs.router)
app.include_router(habit_logs.router)
app.include_router(auth.router)
app.include_router(magic_fill.router)
app.include_router(reminders.router)  # Reminder routes: /api/reminders

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    init_db()
    # Initialize default settings if they don't exist
    db = next(get_db())
    try:
        default_settings = db.query(SettingModel).filter(SettingModel.key == "app_settings").first()
        if not default_settings:
            from schemas import TimeSlot
            default_settings_data = {
                "theme": "dark",
                "firstDayOfWeek": "Sunday",
                "language": "English",
                "journalName": "My Journal",
                "timeSlots": [
                    {"id": "morning", "label": "Morning", "startTime": "00:00", "endTime": "12:00", "color": "bg-[#0095b6]", "icon": "CloudSun"},
                    {"id": "afternoon", "label": "Afternoon", "startTime": "12:00", "endTime": "18:00", "color": "bg-[#d97706]", "icon": "Sun"},
                    {"id": "evening", "label": "Evening", "startTime": "18:00", "endTime": "00:00", "color": "bg-[#7c3aed]", "icon": "Moon"},
                ],
                "offModeEntries": []
            }
            setting = SettingModel(key="app_settings", value=default_settings_data)
            db.add(setting)
            db.commit()
    finally:
        db.close()
    
    # Start reminder scheduler - check every minute for reminders
    scheduler.add_job(
        reminder_scheduler.check_and_send_reminders,
        trigger=CronTrigger(minute="*"),  # Run every minute
        id="check_reminders",
        replace_existing=True
    )
    
    # Clear daily cache at midnight
    scheduler.add_job(
        reminder_scheduler.clear_daily_cache,
        trigger=CronTrigger(hour=0, minute=0),  # Run at midnight
        id="clear_reminder_cache",
        replace_existing=True
    )
    
    scheduler.start()
    print("Reminder scheduler started")

@app.on_event("shutdown")
async def shutdown_event():
    scheduler.shutdown()
    print("Reminder scheduler stopped")

@app.get("/")
async def root():
    return {"message": "HabitFlow API is running", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
