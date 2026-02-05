from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from datetime import timedelta
import uuid

from database import get_db, UserModel
from schemas import UserSignup, UserLogin, Token, User, UserProfileUpdate
from utils.auth import (
    verify_password, get_password_hash, create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user
)

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/signup", response_model=Token)
async def signup(user_data: UserSignup, db: Session = Depends(get_db)):
    try:
        # Check if user already exists
        existing_user = db.query(UserModel).filter(UserModel.email == user_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Determine display name (prefer first + last name if provided)
        if user_data.name:
            display_name = user_data.name
        else:
            parts = [user_data.firstName or "", user_data.lastName or ""]
            # Fallback to the part before '@' if no names were provided
            display_name = " ".join(p for p in parts if p).strip() or user_data.email.split("@")[0]

        # Create new user
        user_id = str(uuid.uuid4())
        try:
            hashed_password = get_password_hash(user_data.password)
        except Exception as hash_error:
            print(f"Password hashing error: {hash_error}")
            import traceback
            traceback.print_exc()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error hashing password"
            )
        
        # Default user type is a simple string; can be changed later from the DB
        default_user_type = "Standard User"

        new_user = UserModel(
            id=user_id,
            email=user_data.email,
            password=hashed_password,
            name=display_name,
            first_name=user_data.firstName,
            last_name=user_data.lastName,
            user_type=default_user_type,
        )
        db.add(new_user)
        try:
            db.commit()
            db.refresh(new_user)
        except Exception as db_error:
            db.rollback()
            print(f"Database error: {db_error}")
            import traceback
            traceback.print_exc()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error saving user to database"
            )
        
        # Create access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": new_user.id}, expires_delta=access_token_expires
        )
        
        # Shape of the token response expected by the frontend
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": new_user.id,
                "email": new_user.email,
                "name": new_user.name,
                "firstName": new_user.first_name,
                "lastName": new_user.last_name,
                "userType": new_user.user_type,
            }
        }
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        db.rollback()
        print(f"Unexpected error in signup: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating user: {str(e)}"
        )

@router.post("/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    # Find user by email
    user = db.query(UserModel).filter(UserModel.email == user_data.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Verify password
    if not verify_password(user_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    
    # Shape of the token response expected by the frontend
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "firstName": user.first_name,
            "lastName": user.last_name,
            # Fall back to a readable default if user_type is NULL
            "userType": user.user_type or "Standard User",
        }
    }

@router.get("/me", response_model=User)
async def get_current_user_info(current_user: UserModel = Depends(get_current_user)):
    """Return the currently logged-in user's profile information."""
    return User(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        firstName=current_user.first_name,
        lastName=current_user.last_name,
        userType=current_user.user_type or "Standard User",
    )


@router.put("/me", response_model=User)
async def update_current_user_profile(
    profile: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
):
    """
    Simple Edit Profile endpoint.

    Allows updating first name, last name, and (optionally) user type.
    """
    # Basic server-side validation to keep data clean
    def _clean(value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    if profile.firstName is not None:
        current_user.first_name = _clean(profile.firstName)
    if profile.lastName is not None:
        current_user.last_name = _clean(profile.lastName)
    if profile.userType is not None:
        current_user.user_type = _clean(profile.userType)

    # Keep the legacy "name" column in sync as "FirstName LastName"
    if current_user.first_name or current_user.last_name:
        parts = [current_user.first_name or "", current_user.last_name or ""]
        current_user.name = " ".join(p for p in parts if p).strip()

    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return User(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        firstName=current_user.first_name,
        lastName=current_user.last_name,
        userType=current_user.user_type or "Standard User",
    )

