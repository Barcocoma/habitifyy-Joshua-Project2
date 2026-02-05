from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any

# --- Habit Schemas ---

class Goal(BaseModel):
    value: float
    unit: str
    frequency: str

class Habit(BaseModel):
    id: str
    name: str
    type: str
    repeat: str
    goal: Goal
    timeOfDay: List[str]
    startDate: str
    endCondition: str
    reminders: List[str]
    area: str
    checklist: List[str]
    integration: Optional[str] = None
    description: Optional[str] = None
    actionList: Optional[List[Dict[str, str]]] = None

    class Config:
        from_attributes = True

# --- Settings Schemas ---

class TimeSlot(BaseModel):
    id: str
    label: str
    startTime: str
    endTime: str
    color: str
    icon: str

class OffModeEntry(BaseModel):
    id: str
    name: str
    startDate: str
    endDate: str

class AppSettings(BaseModel):
    theme: str
    firstDayOfWeek: str
    language: str
    journalName: str
    timeSlots: List[TimeSlot]
    offModeEntries: List[OffModeEntry]

# --- Mood Log Schemas ---

class MoodLog(BaseModel):
    id: str
    date: str
    mood: str
    note: Optional[str] = None

    class Config:
        from_attributes = True

# --- Habit Log Schemas ---

class HabitLog(BaseModel):
    habitId: str
    date: str
    status: str  # 'completed', 'skipped', 'failed'
    value: float = 0.0

    class Config:
        from_attributes = True

# --- Habit Note Schemas ---

class HabitNote(BaseModel):
    id: str
    habitId: str
    text: str
    imageUrl: Optional[str] = None
    mood: Optional[str] = None

    class Config:
        from_attributes = True

# --- Authentication Schemas ---

class UserSignup(BaseModel):
    email: EmailStr
    password: str
    # Optional single name for backward compatibility
    name: Optional[str] = None
    # New optional first/last name fields for nicer signup UI
    firstName: Optional[str] = None
    lastName: Optional[str] = None

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class User(BaseModel):
    id: str
    email: str
    name: Optional[str] = None
    # New explicit profile fields
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    userType: Optional[str] = None

    class Config:
        from_attributes = True


class UserProfileUpdate(BaseModel):
    """Fields that can be edited from the Profile screen."""
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    # User type could be made editable later; kept optional for now
    userType: Optional[str] = None

# --- Magic Fill Schemas ---

class MagicFillRequest(BaseModel):
    habitName: str
    type: str  # 'Good' or 'Bad'

class MagicFillResponse(BaseModel):
    goalValue: float
    goalUnit: str
    goalFrequency: str
    repeat: str
    repeatSub: str
    timeOfDay: List[str]
    reminders: List[str]
    area: Optional[str] = None
    checklist: List[str] = []

