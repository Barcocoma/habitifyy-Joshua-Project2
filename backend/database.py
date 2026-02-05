from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, Text, JSON, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.dialects.mysql import JSON as MySQLJSON
from datetime import datetime
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database setup - MySQL
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://root:@localhost:3306/habitify"
)

# MySQL connection with charset and pool settings
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,
    echo=False
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class HabitModel(Base):
    __tablename__ = "habits"
    
    id = Column(String(255), primary_key=True, index=True)
    user_id = Column(String(255), nullable=True, index=True)
    name = Column(String(255), nullable=False)
    type = Column(String(50), nullable=False)  # 'Good' or 'Bad'
    repeat = Column(String(255), nullable=False)  # 'Daily', 'Weekly', etc.
    goal_value = Column(Float, nullable=False)
    goal_unit = Column(String(100), nullable=False)
    goal_frequency = Column(String(100), nullable=False)
    time_of_day = Column(MySQLJSON, nullable=False)  # List of strings
    start_date = Column(String(255), nullable=False)
    end_condition = Column(String(255), nullable=False)
    reminders = Column(MySQLJSON, nullable=False)  # List of strings
    area = Column(String(255), nullable=False)
    checklist = Column(MySQLJSON, nullable=False)  # List of strings
    integration = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)  # Description for About tab
    action_list = Column(MySQLJSON, nullable=True)  # Action list for About tab
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class HabitLogModel(Base):
    __tablename__ = "habit_logs"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    habit_id = Column(String(255), nullable=False, index=True)
    date = Column(String(10), nullable=False, index=True)  # ISO format date YYYY-MM-DD
    status = Column(String(50), nullable=False)  # 'completed', 'skipped', 'failed'
    value = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)

class MoodLogModel(Base):
    __tablename__ = "mood_logs"
    
    id = Column(String(255), primary_key=True, index=True)
    user_id = Column(String(255), nullable=True, index=True)
    date = Column(String(10), nullable=False, index=True)  # ISO format date YYYY-MM-DD
    mood = Column(String(50), nullable=False)  # 'Terrible', 'Bad', 'Okay', 'Good', 'Great'
    note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class AreaModel(Base):
    __tablename__ = "areas"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    user_id = Column(String(255), nullable=True, index=True)

class SettingModel(Base):
    __tablename__ = "settings"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    key = Column(String(255), nullable=False, index=True)
    user_id = Column(String(255), nullable=True, index=True)
    value = Column(MySQLJSON, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class HabitNoteModel(Base):
    __tablename__ = "habit_notes"
    
    id = Column(String(255), primary_key=True, index=True)
    habit_id = Column(String(255), nullable=False, index=True)
    user_id = Column(String(255), nullable=True, index=True)
    text = Column(Text, nullable=False)
    image_url = Column(Text, nullable=True)  # Base64 or URL
    mood = Column(String(50), nullable=True)  # 'Terrible', 'Bad', 'Okay', 'Good', 'Great'
    created_at = Column(DateTime, default=datetime.utcnow)

class UserModel(Base):
    __tablename__ = "users"
    
    id = Column(String(255), primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)  # Hashed password
    # Full display name (kept for backward compatibility)
    name = Column(String(255), nullable=True)
    # New explicit profile fields
    first_name = Column(String(255), nullable=True)
    last_name = Column(String(255), nullable=True)
    # Simple string user type/role (e.g. 'Student', 'OJT', 'Admin', etc.)
    user_type = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Create all tables
def init_db():
    Base.metadata.create_all(bind=engine)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

