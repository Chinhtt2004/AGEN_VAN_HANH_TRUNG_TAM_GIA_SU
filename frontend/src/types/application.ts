export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';

export interface Application {
  id: string;
  tutorId: string;
  tutorName: string;
  classId: string;
  classCode: string;
  subject: string;
  area: string;
  matchingScore: number;
  status: ApplicationStatus;
  createdAt: string;
}

export interface CreateApplicationInput {
  tutorId: string;
  classId: string;
  matchingScore: number;
  status: ApplicationStatus;
}
