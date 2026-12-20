from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel

from auth import check_credentials, clear_session_cookie, require_admin, set_session_cookie

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginInput(BaseModel):
    email: str
    password: str


class AdminOutput(BaseModel):
    email: str


@router.post("/login")
def login(data: LoginInput, response: Response) -> AdminOutput:
    if not check_credentials(data.email, data.password):
        # Same message for a wrong email and a wrong password,
        # so nobody can find out which emails exist.
        raise HTTPException(status_code=401, detail="Wrong email or password")
    set_session_cookie(response)
    return AdminOutput(email=data.email.strip().lower())


@router.post("/logout", status_code=204)
def logout(response: Response) -> None:
    clear_session_cookie(response)


@router.get("/me")
def me(email: str = Depends(require_admin)) -> AdminOutput:
    return AdminOutput(email=email)
