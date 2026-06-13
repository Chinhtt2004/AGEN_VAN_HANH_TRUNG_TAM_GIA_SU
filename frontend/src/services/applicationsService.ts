import { Application, CreateApplicationInput, ApplicationStatus } from '../types';
import { apiClient } from './apiClient';

export const applicationsService = {
  async getAll(): Promise<Application[]> {
    const { data } = await apiClient.get<Application[]>('/applications');
    return data;
  },

  async getById(id: string): Promise<Application | undefined> {
    const { data } = await apiClient.get<Application>(`/applications/${id}`);
    return data;
  },

  async create(input: CreateApplicationInput): Promise<Application> {
    const { data } = await apiClient.post<Application>('/applications', input);
    return data;
  },

  async updateStatus(id: string, status: ApplicationStatus): Promise<Application> {
    const { data } = await apiClient.put<Application>(`/applications/${id}/status`, null, {
      params: { status_value: status },
    });
    return data;
  },
};
