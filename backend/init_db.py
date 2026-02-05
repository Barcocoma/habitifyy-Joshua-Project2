"""
Database initialization script.
Run this to create the database and tables.
"""
from database import init_db, engine, Base
from sqlalchemy.orm import Session
from database import SettingModel, AreaModel, UserModel
from datetime import datetime

def initialize_default_data():
    """Initialize default settings and areas"""
    db = Session(bind=engine)
    try:
        # Check if settings already exist
        existing_settings = db.query(SettingModel).filter(SettingModel.key == "app_settings").first()
        if not existing_settings:
            default_settings = {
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
            setting = SettingModel(key="app_settings", value=default_settings)
            db.add(setting)
            print("✓ Default settings created")
        
        # Check if default areas exist
        default_areas = ["Health", "Work", "Personal"]
        for area_name in default_areas:
            existing_area = db.query(AreaModel).filter(AreaModel.name == area_name).first()
            if not existing_area:
                area = AreaModel(name=area_name)
                db.add(area)
                print(f"✓ Default area '{area_name}' created")
        
        db.commit()
        print("\n✓ Database initialized successfully!")
    except Exception as e:
        db.rollback()
        print(f"✗ Error initializing database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing database...")
    init_db()
    initialize_default_data()

