import React, { useEffect, useMemo, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { LoadingState } from '../../components/common/LoadingState';
import { applicationsService } from '../../services/applicationsService';
import { classesService } from '../../services/classesService';
import { dashboardService, RevenuePoint, StatusPoint } from '../../services/dashboardService';
import { tutorsService } from '../../services/tutorsService';
import { Application, Class, Tutor } from '../../types';
import { formatCurrency } from '../../lib/utils';

export const ReportsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<RevenuePoint[]>([]);
  const [classStatusData, setClassStatusData] = useState<StatusPoint[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [revenue, statuses, classesData, applicationsData, tutorsData] = await Promise.all([
          dashboardService.revenue(),
          dashboardService.classStatus(),
          classesService.getAll(),
          applicationsService.getAll(),
          tutorsService.getAll(),
        ]);
        setRevenueData(revenue);
        setClassStatusData(statuses);
        setClasses(classesData);
        setApplications(applicationsData);
        setTutors(tutorsData);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const areaData = useMemo(() => {
    const counts = classes
      .filter((item) => item.difficultyLevel === 'high' || item.status === 'difficult')
      .reduce<Record<string, number>>((acc, item) => {
        acc[item.area] = (acc[item.area] || 0) + 1;
        return acc;
      }, {});
    return Object.entries(counts).map(([name, difficult]) => ({ name, difficult }));
  }, [classes]);

  const topTutors = useMemo(() => {
    const counts = applications
      .filter((item) => item.status === 'approved')
      .reduce<Record<string, number>>((acc, item) => {
        acc[item.tutorName] = (acc[item.tutorName] || 0) + 1;
        return acc;
      }, {});
    const fallback = tutors.slice(0, 3).map((tutor) => ({ name: tutor.fullName, classes: 0 }));
    const data = Object.entries(counts).map(([name, value]) => ({ name, classes: value })).sort((a, b) => b.classes - a.classes).slice(0, 5);
    return data.length ? data : fallback;
  }, [applications, tutors]);

  const assignedCount = classes.filter((item) => ['assigned', 'in_progress', 'completed'].includes(item.status)).length;
  const successRate = classes.length ? Math.round((assignedCount / classes.length) * 100) : 0;
  const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader title="Báo cáo & Thống kê" description="Phân tích hoạt động vận hành trung tâm" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Doanh thu theo tháng</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Số lớp theo trạng thái</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={classStatusData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                  {classStatusData.map((_, idx) => (
                    <Cell key={`cell-${idx}`} fill={colors[idx % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Lớp khó giao theo khu vực</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={areaData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="difficult" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Top gia sư nhận lớp nhiều</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {topTutors.map((tutor, idx) => (
                <div key={`${tutor.name}-${idx}`} className="flex items-center justify-between">
                  <p className="font-medium text-gray-900">{idx + 1}. {tutor.name}</p>
                  <div className="text-right">
                    <p className="text-lg font-bold text-indigo-600">{tutor.classes}</p>
                    <p className="text-xs text-gray-600">lớp</p>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Tỷ lệ giao lớp thành công</h3>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Tỷ lệ thành công</span>
                <span className="text-2xl font-bold text-green-600">{successRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div className="bg-green-500 h-4 rounded-full" style={{ width: `${successRate}%` }} />
              </div>
            </div>
            <div className="pt-4 text-sm text-gray-600">
              <p>Tổng lớp: {classes.length} lớp</p>
              <p>Giao thành công: {assignedCount} lớp</p>
              <p>Chưa giao: {classes.length - assignedCount} lớp</p>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
