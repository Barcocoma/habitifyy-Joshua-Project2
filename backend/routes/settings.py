from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from database import get_db, SettingModel, UserModel
from schemas import AppSettings, TimeSlot
from utils.auth import get_current_user

router = APIRouter(prefix="/api/settings", tags=["settings"])

@router.get("", response_model=AppSettings)
async def get_settings(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    setting = db.query(SettingModel).filter(
        SettingModel.key == "app_settings",
        SettingModel.user_id == current_user.id
    ).first()
    if not setting:
        # Return default settings
        return AppSettings(
            theme="dark",
            firstDayOfWeek="Sunday",
            language="English",
            journalName="My Journal",
            timeSlots=[
                TimeSlot(id="morning", label="Morning", startTime="00:00", endTime="12:00", color="bg-[#0095b6]", icon="CloudSun"),
                TimeSlot(id="afternoon", label="Afternoon", startTime="12:00", endTime="18:00", color="bg-[#d97706]", icon="Sun"),
                TimeSlot(id="evening", label="Evening", startTime="18:00", endTime="00:00", color="bg-[#7c3aed]", icon="Moon"),
            ],
            offModeEntries=[]
        )
    return AppSettings(**setting.value)

@router.put("")
async def update_settings(settings: AppSettings, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    setting = db.query(SettingModel).filter(
        SettingModel.key == "app_settings",
        SettingModel.user_id == current_user.id
    ).first()
    if setting:
        setting.value = settings.dict()
        setting.updated_at = datetime.utcnow()
    else:
        setting = SettingModel(key="app_settings", user_id=current_user.id, value=settings.dict())
        db.add(setting)
    db.commit()
    return settings

