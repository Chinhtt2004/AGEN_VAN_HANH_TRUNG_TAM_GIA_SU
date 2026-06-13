from app.schemas.base import APIModel


class LoginRequest(APIModel):
    email: str
    password: str


class UserOut(APIModel):
    id: str
    email: str
    name: str
    role: str = 'admin'


class LoginResponse(APIModel):
    access_token: str
    token_type: str = 'bearer'
    user: UserOut
