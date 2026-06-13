export type ClassStatus = 'new' | 'finding_tutor' | 'waiting_approval' | 'assigned' | 'in_progress' | 'completed' | 'cancelled' | 'difficult';
export type DifficultyLevel = 'low' | 'medium' | 'high';

export interface Class {
  id: string;
  classCode: string;
  studentId: string;
  subject: string;
  grade: string;
  area: string;
  schedule: string;
  salary: number;
  requirement: string;
  status: ClassStatus;
  difficultyLevel: DifficultyLevel;
  createdAt: string;
}

export interface CreateClassInput {
  classCode: string;
  studentId: string;
  subject: string;
  grade: string;
  area: string;
  schedule: string;
  salary: number;
  requirement: string;
  status: ClassStatus;
  difficultyLevel: DifficultyLevel;
}
