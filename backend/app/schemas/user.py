"""
app/schemas/user.py
───────────────────
Pydantic models for User registration, login responses and profile.
Passwords are NEVER included in response models.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


# ── Registration ──────────────────────────────────────────────────────────────

class UserRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150, example="Jane Doe")
    email: EmailStr = Field(..., example="jane@example.com")
    password: str = Field(..., min_length=8, max_length=128, example="SecurePass1!")
    phone_number: Optional[str] = Field(None, max_length=30, example="+1-555-123-4567")

    @field_validator("full_name")
    @classmethod
    def name_must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("full_name must not be blank")
        return v.strip()

    @field_validator("phone_number")
    @classmethod
    def clean_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        cleaned = v.strip()
        if cleaned == "":
            return None
        return cleaned


# ── Login ─────────────────────────────────────────────────────────────────────

class UserLoginRequest(BaseModel):
    email: EmailStr = Field(..., example="jane@example.com")
    password: str = Field(..., example="SecurePass1!")


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = Field(..., description="Token lifetime in seconds")


# ── Profile ───────────────────────────────────────────────────────────────────

class UserResponse(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    phone_number: Optional[str]
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    

    model_config = {"from_attributes": True}
   


class UserProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=150, example="Jane Smith")
    phone_number: Optional[str] = Field(None, max_length=30, example="+1-555-999-0000")

    @field_validator("full_name")
    @classmethod
    def name_not_blank(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not v.strip():
            raise ValueError("full_name must not be blank")
        return v.strip() if v else v
