
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

app = FastAPI()

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Data Models ---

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

# --- In-Memory "Database" ---

db = {
    "habits": [
        {
            "id": "1",
            "name": "Drink one glass of water after waking up",
            "type": "Good",
            "repeat": "Daily",
            "goal": {"value": 1, "unit": "times", "frequency": "per day"},
            "timeOfDay": ["Morning"],
            "startDate": "2024-01-01T00:00:00.000Z",
            "endCondition": "Never",
            "reminders": ["09:00"],
            "area": "Morning Routine",
            "checklist": []
        }
    ],
    "settings": {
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
    },
    "areas": ["Health", "Work", "Personal"]
}

# --- Routes ---

@app.get("/api/habits", response_model=List[Habit])
async def get_habits():
    return db["habits"]

@app.post("/api/habits")
async def create_habit(habit: Habit):
    db["habits"].append(habit.dict())
    return habit

@app.get("/api/settings", response_model=AppSettings)
async def get_settings():
    return db["settings"]

@app.put("/api/settings")
async def update_settings(settings: AppSettings):
    db["settings"] = settings.dict()
    return db["settings"]

@app.get("/api/areas")
async def get_areas():
    return db["areas"]

@app.post("/api/areas")
async def add_area(area: Dict[str, str]):
    name = area.get("name")
    if name and name not in db["areas"]:
        db["areas"].append(name)
    return db["areas"]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
