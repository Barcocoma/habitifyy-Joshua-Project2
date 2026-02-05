from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import Dict

from database import get_db, AreaModel, UserModel
from utils.auth import get_current_user

router = APIRouter(prefix="/api/areas", tags=["areas"])

@router.get("")
async def get_areas(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    areas = db.query(AreaModel).filter(AreaModel.user_id == current_user.id).all()
    return [area.name for area in areas]

@router.post("")
async def add_area(area: Dict[str, str], db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    name = area.get("name")
    if not name:
        raise HTTPException(status_code=400, detail="Area name is required")
    
    # Check if area already exists
    existing = db.query(AreaModel).filter(
        AreaModel.name == name,
        AreaModel.user_id == current_user.id
    ).first()
    if existing:
        return [area.name for area in db.query(AreaModel).all()]
    
    new_area = AreaModel(name=name, user_id=current_user.id)
    db.add(new_area)
    db.commit()
    return [area.name for area in db.query(AreaModel).filter(AreaModel.user_id == current_user.id).all()]

@router.delete("/{area_name}")
async def delete_area(area_name: str, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    area = db.query(AreaModel).filter(
        AreaModel.name == area_name,
        AreaModel.user_id == current_user.id
    ).first()
    if not area:
        raise HTTPException(status_code=404, detail="Area not found")
    db.delete(area)
    db.commit()
    return {"message": "Area deleted successfully"}

