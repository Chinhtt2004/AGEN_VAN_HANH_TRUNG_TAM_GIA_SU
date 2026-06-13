import React, { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { LoadingState } from '../../components/common/LoadingState';
import { Button } from '../../components/ui/Button';
import { Users, BookOpen, DollarSign, AlertCircle } from 'lucide-react';
import { classesService } from '../../services/classesService';
import { dashboardService, DashboardOverview, RevenuePoint, StatusPoint, SubjectPoint } from '../../services/dashboardService';
import { formatCurrency, getStatusColor, getStatusLabel } from '../../lib/utils';

export const DashboardPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<RevenuePoint[]>([]);
  const [classStatusData, setClassStatusData] = useState<StatusPoint[]>([]);
  const [subjectDemandData, setSubjectDemandData] = useState<SubjectPoint[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [overviewData, classesData, revenue, classStatus, subjectDemand] = await Promise.all([
          dashboardService.overview(),
          classesService.getAll(),
          dashboardService.revenue(),
          dashboardService.classStatus(),
          dashboardService.subjectDemand(),
        ]);
        setOverview(overviewData);
        setClasses(classesData);
        setRevenueData(revenue);
        setClassStatusData(classStatus);
        setSubjectDemandData(subjectDemand);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'];

  const classesToday = classes.slice(0, 5);

  const waitingClasses = classes.filter((c) => c.status === 'finding_tutor' || c.status === 'waiting_approval');
  const difficultClasses = classes.filter((c) => c.difficultyLevel === 'high');

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Tổng quan hoạt động của trung tâm"
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Tổng học viên"
          value={overview?.students || 0}
          subtitle="+2 hôm nay"
          trend="up"
          trendValue="↑ 5.2%"
          icon={<Users size={24} />}
        />
        <StatCard
          title="Tổng gia sư"
          value={overview?.tutors || 0}
          subtitle="3 chờ duyệt"
          trend="neutral"
          icon={<BookOpen size={24} />}
        />
        <StatCard
          title="Lớp chờ giao"
          value={overview?.waitingClasses || waitingClasses.length}
          subtitle="+1 hôm nay"
          trend="up"
          icon={<AlertCircle size={24} />}
        />
        <StatCard
          title="Doanh thu tháng này"
          value={formatCurrency(overview?.monthlyRevenue || 0)}
          subtitle="↑ 12% so với tháng trước"
          trend="up"
          trendValue="↑ 12%"
          icon={<DollarSign size={24} />}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Doanh thu 6 tháng gần nhất</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={{ fill: '#4f46e5', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Class Status Chart */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Lớp học theo trạng thái</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={classStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {colors.map((color) => (
                    <Cell key={`cell-${color}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject Demand */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Top môn học có nhu cầu cao</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectDemandData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="demand" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Thống kê nhanh</h3>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Lớp khó giao</span>
              <span className="text-2xl font-bold text-red-600">{overview?.difficultClasses || difficultClasses.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Giao dịch chưa thanh toán</span>
              <span className="text-2xl font-bold text-yellow-600">{overview?.unpaidPayments || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Tỷ lệ giao lớp thành công</span>
              <span className="text-2xl font-bold text-green-600">85%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Gia sư chưa được duyệt</span>
              <span className="text-2xl font-bold text-orange-600">{Math.max((overview?.tutors || 0) - classes.filter((c) => c.status === 'assigned').length, 0)}</span>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Classes Table */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Lớp cần xử lý hôm nay</h3>
          <Button variant="ghost" size="sm">Xem tất cả</Button>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Mã lớp</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Môn học</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Khu vực</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Học phí</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Trạng thái</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Độ khó</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {classesToday.map((cls) => (
                  <tr key={cls.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{cls.classCode}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{cls.subject}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{cls.area}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{formatCurrency(cls.salary)}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(cls.status)}`}>
                        {getStatusLabel(cls.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        cls.difficultyLevel === 'high' ? 'bg-red-100 text-red-800' :
                        cls.difficultyLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {cls.difficultyLevel === 'high' ? 'Khó' : cls.difficultyLevel === 'medium' ? 'Trung bình' : 'Dễ'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <Button variant="ghost" size="sm">Xem chi tiết</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
