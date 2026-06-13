import { apiClient } from './apiClient';

export interface DashboardOverview {
  students: number;
  tutors: number;
  waitingClasses: number;
  assignedClasses: number;
  difficultClasses: number;
  monthlyRevenue: number;
  unpaidPayments: number;
}

export interface RevenuePoint {
  month: string;
  revenue: number;
}

export interface StatusPoint {
  name: string;
  value: number;
}

export interface SubjectPoint {
  name: string;
  demand: number;
}

export const dashboardService = {
  async overview(): Promise<DashboardOverview> {
    const { data } = await apiClient.get<DashboardOverview>('/dashboard/overview');
    return data;
  },
  async revenue(): Promise<RevenuePoint[]> {
    const { data } = await apiClient.get<RevenuePoint[]>('/dashboard/revenue');
    return data;
  },
  async classStatus(): Promise<StatusPoint[]> {
    const { data } = await apiClient.get<StatusPoint[]>('/dashboard/class-status');
    return data;
  },
  async subjectDemand(): Promise<SubjectPoint[]> {
    const { data } = await apiClient.get<SubjectPoint[]>('/dashboard/subject-demand');
    return data;
  },
};
