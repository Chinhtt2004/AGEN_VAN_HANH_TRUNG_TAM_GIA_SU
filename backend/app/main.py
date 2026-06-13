from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import ai, applications, auth, classes, dashboard, payments, students, tutors
from app.core.config import settings
from app.core.database import Base, engine
from app import models  # noqa: F401

app = FastAPI(title=settings.APP_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.on_event('startup')
def on_startup():
    Base.metadata.create_all(bind=engine)


@app.get('/health')
def health_check():
    return {'status': 'ok'}


app.include_router(auth.router, prefix='/api')
app.include_router(students.router, prefix='/api')
app.include_router(tutors.router, prefix='/api')
app.include_router(classes.router, prefix='/api')
app.include_router(applications.router, prefix='/api')
app.include_router(payments.router, prefix='/api')
app.include_router(ai.router, prefix='/api')
app.include_router(dashboard.router, prefix='/api')
