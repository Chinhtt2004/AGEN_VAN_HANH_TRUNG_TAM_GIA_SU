export type TutorStatus = 'active' | 'inactive' | 'pending' | 'banned';
export type TeachingType = 'online' | 'offline' | 'both';

export interface Tutor {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  university: string;
  major: string;
  subjects: string[];
  areas: string[];
  experienceYears: number;
  expectedSalary: number;
  availableSchedule: string;
  teachingType: TeachingType;
  cvUrl: string;
  status: TutorStatus;
  profileScore: number;
  createdAt: string;
}

export interface CreateTutorInput {
  fullName: string;
  phone: string;
  email: string;
  university: string;
  major: string;
  subjects: string[];
  areas: string[];
  experienceYears: number;
  expectedSalary: number;
  availableSchedule: string;
  teachingType: TeachingType;
  status: TutorStatus;
}
