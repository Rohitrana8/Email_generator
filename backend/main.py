import os
from datetime import datetime, timedelta, timezone
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from google import genai
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import (
    declarative_base,
    sessionmaker,
    Session,
    relationship,
)


# ============================================================
# ENVIRONMENT
# ============================================================

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

JWT_SECRET_KEY = os.getenv(
    "JWT_SECRET_KEY",
    "change-this-secret-key"
)

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

MODEL_NAME = "gemini-3.6-flash"


# ============================================================
# DATABASE
# ============================================================

DATABASE_URL = "sqlite:///./mailmind.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={
        "check_same_thread": False
    }
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


# ============================================================
# PASSWORD HASHING
# ============================================================

password_hash = PasswordHash.recommended()


# ============================================================
# DATABASE MODELS
# ============================================================

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String(100),
        nullable=False
    )

    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    password = Column(
        String(500),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    histories = relationship(
        "EmailHistory",
        back_populates="user",
        cascade="all, delete-orphan"
    )


class EmailHistory(Base):

    __tablename__ = "email_history"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    recipient = Column(
        String(100),
        nullable=False
    )

    purpose = Column(
        Text,
        nullable=False
    )

    tone = Column(
        String(50),
        nullable=False
    )

    length = Column(
        String(50),
        nullable=False
    )

    email = Column(
        Text,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    user = relationship(
        "User",
        back_populates="histories"
    )


# Create tables automatically
Base.metadata.create_all(bind=engine)


# ============================================================
# FASTAPI
# ============================================================

app = FastAPI(
    title="MailMind API",
    version="2.0.0"
)

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# ============================================================
# DATABASE DEPENDENCY
# ============================================================

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# ============================================================
# JWT
# ============================================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/login"
)


def create_access_token(user_id: int):

    expire = (
        datetime.now(timezone.utc)
        + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )
    )

    payload = {
        "sub": str(user_id),
        "exp": expire,
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=ALGORITHM
    )


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={
            "WWW-Authenticate": "Bearer"
        },
    )

    try:

        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (
        JWTError,
        ValueError,
        TypeError,
    ):

        raise credentials_exception

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if user is None:
        raise credentials_exception

    return user


# ============================================================
# PYDANTIC MODELS
# ============================================================

class RegisterRequest(BaseModel):

    name: str = Field(
        min_length=2,
        max_length=100
    )

    email: str = Field(
        min_length=5,
        max_length=255
    )

    password: str = Field(
        min_length=6,
        max_length=100
    )


class LoginRequest(BaseModel):

    email: str

    password: str


class UserResponse(BaseModel):

    id: int

    name: str

    email: str


class TokenResponse(BaseModel):

    access_token: str

    token_type: str

    user: UserResponse


class EmailRequest(BaseModel):

    recipient: str = Field(
        default="there",
        max_length=100
    )

    purpose: str = Field(
        min_length=1,
        max_length=500
    )

    tone: Literal[
        "Professional",
        "Friendly",
        "Formal",
        "Casual"
    ] = "Professional"

    length: Literal[
        "Short",
        "Medium",
        "Detailed"
    ] = "Medium"


class EmailResponse(BaseModel):

    id: int

    email: str


class HistoryResponse(BaseModel):

    id: int

    recipient: str

    purpose: str

    tone: str

    length: str

    email: str

    created_at: datetime


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/api/health")
def health():

    return {
        "status": "ok",
        "service": "MailMind API"
    }


# ============================================================
# REGISTER
# ============================================================

@app.post(
    "/api/register",
    response_model=TokenResponse
)
def register(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):

    email = request.email.strip().lower()

    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists."
        )

    hashed_password = password_hash.hash(
        request.password
    )

    user = User(
        name=request.name.strip(),
        email=email,
        password=hashed_password
    )

    db.add(user)

    db.commit()

    db.refresh(user)

    token = create_access_token(
        user.id
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
        }
    }


# ============================================================
# LOGIN
# ============================================================

@app.post(
    "/api/login",
    response_model=TokenResponse
)
def login(
    request: LoginRequest,
    db: Session = Depends(get_db)
):

    email = request.email.strip().lower()

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    try:

        password_valid = password_hash.verify(
            request.password,
            user.password
        )

    except Exception:

        password_valid = False

    if not password_valid:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token(
        user.id
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
        }
    }


# ============================================================
# CURRENT USER
# ============================================================

@app.get(
    "/api/me",
    response_model=UserResponse
)
def get_me(
    current_user: User = Depends(
        get_current_user
    )
):

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
    }


# ============================================================
# GENERATE EMAIL
# ============================================================

@app.post(
    "/api/generate-email",
    response_model=EmailResponse
)
@limiter.limit("10/minute")
def generate_email(
    request: Request,
    email_request: EmailRequest,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(get_db)
):

    if not GEMINI_API_KEY:

        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is missing. Add it to backend/.env."
        )

    try:

        client = genai.Client(
            api_key=GEMINI_API_KEY
        )

        prompt = f"""
You are MailMind, an AI assistant that writes
high-quality emails.

Write one complete email based on the information below.

Recipient:
{email_request.recipient}

Situation:
{email_request.purpose}

Tone:
{email_request.tone}

Length:
{email_request.length}

Rules:

1. Return only the email.
2. Do not explain your answer.
3. Do not use markdown.
4. Use a suitable greeting.
5. Make the email natural.
6. Make it grammatically correct.
7. Match the requested tone.
8. Match the requested length.
9. End with a suitable sign-off.
10. Use "Your Name" as the sender name.
"""

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        text = (
            response.text or ""
        ).strip()

        if not text:

            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response."
            )

        # Save generated email to database
        history = EmailHistory(
            user_id=current_user.id,
            recipient=email_request.recipient,
            purpose=email_request.purpose,
            tone=email_request.tone,
            length=email_request.length,
            email=text
        )

        db.add(history)

        db.commit()

        db.refresh(history)

        return {
            "id": history.id,
            "email": text
        }

    except HTTPException:

        raise

    except Exception as exc:

        raise HTTPException(
            status_code=502,
            detail=f"AI generation failed: {str(exc)}"
        )


# ============================================================
# GET EMAIL HISTORY
# ============================================================

@app.get(
    "/api/history",
    response_model=list[HistoryResponse]
)
def get_history(
    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(get_db)
):

    history = (
        db.query(EmailHistory)
        .filter(
            EmailHistory.user_id
            == current_user.id
        )
        .order_by(
            EmailHistory.created_at.desc()
        )
        .all()
    )

    return history


# ============================================================
# DELETE ONE HISTORY ITEM
# ============================================================

@app.delete(
    "/api/history/{history_id}"
)
def delete_history(
    history_id: int,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(get_db)
):

    history = (
        db.query(EmailHistory)
        .filter(
            EmailHistory.id == history_id,
            EmailHistory.user_id
            == current_user.id
        )
        .first()
    )

    if not history:

        raise HTTPException(
            status_code=404,
            detail="History item not found."
        )

    db.delete(history)

    db.commit()

    return {
        "message": "History deleted successfully."
    }


# ============================================================
# DELETE ALL HISTORY
# ============================================================

@app.delete(
    "/api/history"
)
def delete_all_history(
    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(get_db)
):

    (
        db.query(EmailHistory)
        .filter(
            EmailHistory.user_id
            == current_user.id
        )
        .delete()
    )

    db.commit()

    return {
        "message": "All history deleted successfully."
    }