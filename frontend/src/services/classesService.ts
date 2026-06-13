import { Class, CreateClassInput } from '../types';
import { apiClient } from './apiClient';

export interface MatchedTutor {
  id: string;
  name: string;
  subjects: string[];
  area: string;
  experience: number;
  score: number;
  explanation: string;
  reasons: string[];
}

export interface DifficultyAnalysis {
  difficultyLevel: 'low' | 'medium' | 'high';
  score: number;
  reasons: string[];
  explanation: string;
}

export const classesService = {
  async getAll(): Promise<Class[]> {
    const { data } = await apiClient.get<Class[]>('/classes');
    return data;
  },

  async getById(id: string): Promise<Class | undefined> {
    const { data } = await apiClient.get<Class>(`/classes/${id}`);
    return data;
  },

  async create(input: CreateClassInput): Promise<Class> {
    const { data } = await apiClient.post<Class>('/classes', input);
    return data;
  },

  async update(id: string, input: CreateClassInput): Promise<Class> {
    const { data } = await apiClient.put<Class>(`/classes/${id}`, input);
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/classes/${id}`);
  },

  async matchTutors(id: string): Promise<MatchedTutor[]> {
    const { data } = await apiClient.post<MatchedTutor[]>(`/classes/${id}/match-tutors`);
    return data;
  },

  async analyzeDifficulty(id: string): Promise<DifficultyAnalysis> {
    const { data } = await apiClient.post<DifficultyAnalysis>(`/classes/${id}/analyze-difficulty`);
    return data;
  },
};
