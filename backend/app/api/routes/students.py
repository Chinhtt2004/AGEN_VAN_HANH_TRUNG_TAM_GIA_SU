from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.student import Student
from app.models.user import User
from app.schemas.student import StudentCreate, StudentOut, StudentUpdate
from app.services.serializers import stringify_id

router = APIRouter(prefix='/students', tags=['students'], dependencies=[Depends(get_current_user)])


@router.get('', response_model=list[StudentOut])
def list_students(db: Session = Depends(get_db)):
    return [stringify_id(item) for item in db.query(Student).order_by(Student.id.desc()).all()]


@router.get('/{student_id}', response_model=StudentOut)
def get_student(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Student not found')
    return stringify_id(student)


@router.post('', response_model=StudentOut, status_code=status.HTTP_201_CREATED)
def create_student(payload: StudentCreate, db: Session = Depends(get_db)):
    student = Student(**payload.model_dump())
    db.add(student)
    db.commit()
    db.refresh(student)
    return stringify_id(student)


@router.put('/{student_id}', response_model=StudentOut)
def update_student(student_id: int, payload: StudentUpdate, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Student not found')
    for key, value in payload.model_dump().items():
        setattr(student, key, value)
    db.commit()
    db.refresh(student)
    return stringify_id(student)


@router.delete('/{student_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_student(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Student not found')
    db.delete(student)
    db.commit()
    return None
