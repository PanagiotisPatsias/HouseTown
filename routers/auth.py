import math

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel

from auth import check_credentials, clear_session_cookie, require_admin, set_session_cookie
from login_limiter import login_limiter

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginInput(BaseModel):
    email: str
    password: str


class AdminOutput(BaseModel):
    email: str


def _client_ip(request: Request) -> str:
    # On the real server behind a proxy, uvicorn must run with --proxy-headers
    # (and --forwarded-allow-ips) so this is the visitor's IP, not the proxy's.
    return request.client.host if request.client else "unknown"


def _too_many_attempts(seconds: int) -> HTTPException:
    minutes = math.ceil(seconds / 60)
    return HTTPException(
        status_code=429,
        detail=f"Too many failed attempts. Try again in {minutes} minute{'s' if minutes != 1 else ''}.",
        headers={"Retry-After": str(seconds)},
    )


@router.post("/login")
def login(data: LoginInput, request: Request, response: Response) -> AdminOutput:
    ip = _client_ip(request)

    # Checked before the password, so a blocked IP learns nothing,
    # not even whether its next guess would have been right.
    wait = login_limiter.retry_after(ip)
    if wait is not None:
        raise _too_many_attempts(wait)

    if not check_credentials(data.email, data.password):
        login_limiter.record_failure(ip)
        # Same message for a wrong email and a wrong password,
        # so nobody can find out which emails exist.
        raise HTTPException(status_code=401, detail="Wrong email or password")

    login_limiter.reset(ip)
    set_session_cookie(response)
    return AdminOutput(email=data.email.strip().lower())


@router.post("/logout", status_code=204)
def logout(response: Response) -> None:
    clear_session_cookie(response)


@router.get("/me")
def me(email: str = Depends(require_admin)) -> AdminOutput:
    return AdminOutput(email=email)
