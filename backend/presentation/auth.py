from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.exc import IntegrityError

from auth.security import check_password, hash_password, make_token, read_token
from data_access.database import SessionLocal
from data_access.user_repository import UserRepository

router = APIRouter(prefix="/api/auth", tags=["auth"])


class Credentials(BaseModel):
    username: str = Field(pattern=r"^[a-z0-9_]{3,30}$")
    password: str = Field(min_length=8, max_length=72)

    @field_validator("username", mode="before")
    @classmethod
    def lowercase(cls, value):
        return value.strip().lower() if isinstance(value, str) else value


def get_users():
    with SessionLocal() as db:
        yield UserRepository(db)


def session(user):
    return {"token": make_token(user.id, user.username), "username": user.username}


@router.post("/register", status_code=201)
def register(body: Credentials, users: UserRepository = Depends(get_users)):
    if users.find(body.username):
        raise HTTPException(409, "Username sudah dipakai")
    try:
        user = users.add(body.username, hash_password(body.password))
    except IntegrityError:
        raise HTTPException(409, "Username sudah dipakai")
    return session(user)


@router.post("/login")
def login(body: Credentials, users: UserRepository = Depends(get_users)):
    user = users.find(body.username)
    if not user or not check_password(body.password, user.password_hash):
        raise HTTPException(401, "Username atau password salah")
    return session(user)


def current_user(authorization: str = Header(default=""),
                 users: UserRepository = Depends(get_users)):
    user_id = read_token(authorization.removeprefix("Bearer "))
    user = users.get(user_id) if user_id else None
    if user is None:
        raise HTTPException(401, "Silakan masuk dulu")
    return user.id
