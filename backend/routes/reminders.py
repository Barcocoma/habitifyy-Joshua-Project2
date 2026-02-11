from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db, UserModel
from utils.auth import get_current_user
from utils.email_service import EmailService
from utils.reminder_scheduler import ReminderScheduler

router = APIRouter(prefix="/api/reminders", tags=["reminders"])

email_service = EmailService()
reminder_scheduler = ReminderScheduler()

@router.post("/test")
async def test_email_reminder(
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Test endpoint to send a test reminder email to the current user.
    """
    if not email_service.is_configured():
        raise HTTPException(
            status_code=400,
            detail="Email service not configured. Please set SMTP_USERNAME and SMTP_PASSWORD in .env"
        )
    
    # Get user email
    user_email = current_user.email
    if not user_email:
        raise HTTPException(
            status_code=400,
            detail="User email not found"
        )
    
    # Get user name
    user_name = None
    if current_user.first_name and current_user.last_name:
        user_name = f"{current_user.first_name} {current_user.last_name}"
    elif current_user.name:
        user_name = current_user.name
    elif current_user.first_name:
        user_name = current_user.first_name
    
    # Send test email
    success = email_service.send_reminder_email(
        to_email=user_email,
        habit_name="Test Habit",
        reminder_time="12:00",
        user_name=user_name
    )
    
    if success:
        return {"message": "Test email sent successfully", "email": user_email}
    else:
        raise HTTPException(
            status_code=500,
            detail="Failed to send test email. Check server logs for details."
        )

@router.get("/status")
async def get_reminder_status(
    current_user: UserModel = Depends(get_current_user)
):
    """
    Check if email reminder service is configured and ready.
    """
    is_configured = email_service.is_configured()
    return {
        "configured": is_configured,
        "user_email": current_user.email if current_user else None,
        "message": "Email reminders are configured and active" if is_configured else "Email service not configured. Please set SMTP_USERNAME and SMTP_PASSWORD in .env"
    }

