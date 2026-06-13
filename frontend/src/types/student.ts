export type StudentStatus = 'new' | 'finding_tutor' | 'assigned' | 'cancelled';
export type LearningType = 'online' | 'offline';

export interface Student {
  id: string;
  parentName: string;
  phone: string;
  studentName: string;
  grade: string;
  subject: string;
  area: string;
  learningType: LearningType;
  schedule: string;
  budget: number;
  status: StudentStatus;
  note: string;
  createdAt: string;
}

export interface CreateStudentInput {
  parentName: string;
  phone: string;
  studentName: string;
  grade: string;
  subject: string;
  area: string;
  learningType: LearningType;
  schedule: string;
  budget: number;
  status: StudentStatus;
  note: string;
}
