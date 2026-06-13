import { Student, CreateStudentInput } from '../types';
import { apiClient } from './apiClient';

export const studentsService = {
  async getAll(): Promise<Student[]> {
    const { data } = await apiClient.get<Student[]>('/students');
    return data;
  },

  async getById(id: string): Promise<Student | undefined> {
    const { data } = await apiClient.get<Student>(`/students/${id}`);
    return data;
  },

  async create(input: CreateStudentInput): Promise<Student> {
    const { data } = await apiClient.post<Student>('/students', input);
    return data;
  },

  async update(id: string, input: CreateStudentInput): Promise<Student> {
    const { data } = await apiClient.put<Student>(`/students/${id}`, input);
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/students/${id}`);
  },
};
