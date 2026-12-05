"""Accounts: register, sign in, who am I."""
import time
from collections import defaultdict, deque

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import User, utcnow
from app.schemas import LoginIn, LoginOut, RegisterIn, UserOut
from app.security import (
    DUMMY_HASH,
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Failed sign-ins per email in the last 15 minutes (kept in memory).
MAX_FAILURES = 5
WINDOW_SECONDS = 15 * 60
_failures: dict[str, deque[float]] = defaultdict(deque)


def _recent_failures(email: str) -> int:
    attempts = _failures[email]
    cutoff = time.monotonic() - WINDOW_SECONDS
    while attempts and attempts[0] < cutoff:
        attempts.popleft()
    return len(attempts)


def reset_login_failures() -> None:
    _failures.clear()


@router.post("/register", response_model=UserOut, status_code=201)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    email = body.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with that email already exists.")

    user = User(name=body.name.strip(), email=email, password_hash=hash_password(body.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:  # two requests with the same email at once
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with that email already exists.")
    return user


@router.post("/login", response_model=LoginOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    email = body.email.strip().lower()

    if _recent_failures(email) >= MAX_FAILURES:
        raise HTTPException(
            status_code=429, detail="Too many failed attempts. Try again in 15 minutes."
        )

    user = db.scalar(select(User).where(User.email == email))
    password_ok = verify_password(user.password_hash if user else DUMMY_HASH, body.password)

    # One message for every failure, so nobody can tell which emails have accounts.
    if not (user and password_ok and user.is_active):
        _failures[email].append(time.monotonic())
        raise HTTPException(status_code=401, detail="That email and password do not match.")

    _failures.pop(email, None)
    user.last_login_at = utcnow()
    db.commit()

    token, expires_in = create_access_token(user.id)
    return LoginOut(access_token=token, expires_in=expires_in, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
