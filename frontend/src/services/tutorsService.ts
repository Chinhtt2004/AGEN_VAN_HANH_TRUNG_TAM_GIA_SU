import { Tutor, CreateTutorInput } from '../types';
import { apiClient } from './apiClient';

export interface CVAnalysis {
  fullName?: string;
  university?: string;
  major?: string;
  subjects: string[];
  areas: string[];
  experienceYears: number;
  strengths: string[];
  profileScore: number;
  summary: string;
}

export const tutorsService = {
  async getAll(): Promise<Tutor[]> {
    const { data } = await apiClient.get<Tutor[]>('/tutors');
    return data;
  },

  async getById(id: string): Promise<Tutor | undefined> {
    const { data } = await apiClient.get<Tutor>(`/tutors/${id}`);
    return data;
  },

  async create(input: CreateTutorInput): Promise<Tutor> {
    const { data } = await apiClient.post<Tutor>('/tutors', input);
    return data;
  },

  async update(id: string, input: CreateTutorInput): Promise<Tutor> {
    const { data } = await apiClient.put<Tutor>(`/tutors/${id}`, input);
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/tutors/${id}`);
  },

  async uploadCV(id: string, file: File): Promise<Tutor> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<Tutor>(`/tutors/${id}/upload-cv`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async analyzeCV(id: string): Promise<CVAnalysis> {
    const { data } = await apiClient.post<CVAnalysis>(`/tutors/${id}/analyze-cv`);
    return data;
  },
};
