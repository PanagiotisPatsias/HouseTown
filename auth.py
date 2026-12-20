"""Admin login: one fixed account whose credentials live in .env.

The password is never stored, only its scrypt hash. After a successful
login the browser gets a signed token (JWT) in an httpOnly cookie, which
JavaScript cannot read. Every endpoint that changes data depends on
require_admin, which checks that cookie.
"""

import hmac
import os
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv
from fastapi import HTTPException, Request, Response

from passwords import verify_password

load_dotenv()


def _required_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"{name} is not set. See .env.example.")
    return value


ADMIN_EMAIL = _required_env("ADMIN_EMAIL").strip().lower()
ADMIN_PASSWORD_HASH = _required_env("ADMIN_PASSWORD_HASH")
AUTH_SECRET_KEY = _required_env("AUTH_SECRET_KEY")
if len(AUTH_SECRET_KEY) < 32:
    raise RuntimeError("AUTH_SECRET_KEY is too short (min. 32 characters). Run: python -m scripts.hash_password")
# Locally the site runs on http, so the cookie cannot be "Secure" there.
# On the real server (https) set COOKIE_SECURE=true.
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

COOKIE_NAME = "housetown_admin"
SESSION_LENGTH = timedelta(hours=8)
TOKEN_ALGORITHM = "HS256"


def check_credentials(email: str, password: str) -> bool:
    email_ok = hmac.compare_digest(email.strip().lower().encode(), ADMIN_EMAIL.encode())
    # Always check the password, even for a wrong email, so both cases take equally long.
    password_ok = verify_password(password, ADMIN_PASSWORD_HASH)
    return email_ok and password_ok


# --- Session cookie ----------------------------------------------------------

def set_session_cookie(response: Response) -> None:
    expires = datetime.now(timezone.utc) + SESSION_LENGTH
    token = jwt.encode({"sub": ADMIN_EMAIL, "exp": expires}, AUTH_SECRET_KEY, algorithm=TOKEN_ALGORITHM)
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=int(SESSION_LENGTH.total_seconds()),
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(COOKIE_NAME, path="/", httponly=True, secure=COOKIE_SECURE, samesite="lax")


def require_admin(request: Request) -> str:
    """FastAPI dependency: let the request through only with a valid admin cookie."""
    token = request.cookies.get(COOKIE_NAME)
    if token is None:
        raise HTTPException(status_code=401, detail="Not logged in")
    try:
        payload = jwt.decode(token, AUTH_SECRET_KEY, algorithms=[TOKEN_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired, please log in again")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Not logged in")
    if payload.get("sub") != ADMIN_EMAIL:
        raise HTTPException(status_code=401, detail="Not logged in")
    return ADMIN_EMAIL
