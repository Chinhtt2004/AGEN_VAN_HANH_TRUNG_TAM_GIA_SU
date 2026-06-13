import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { applicationsService } from '../../services/applicationsService';
import { Application } from '../../types';
import { formatDate } from '../../lib/utils';

export const ApplicationsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await applicationsService.getAll();
        setApplications(data);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const updated = await applicationsService.updateStatus(id, status);
      setApplications((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (error) {
      alert('Không thể cập nhật trạng thái đơn nhận lớp.');
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Quản lý đơn đăng ký nhận lớp" description="Duyệt/từ chối đơn đăng ký của gia sư" />

      <Card>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Gia sư</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Lớp</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Môn / Khu vực</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Điểm phù hợp</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Trạng thái</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Ngày đăng ký</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{app.tutorName}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{app.classCode}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{app.subject} / {app.area}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-indigo-600 h-2 rounded-full"
                            style={{ width: `${app.matchingScore}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold">{app.matchingScore}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{formatDate(app.createdAt)}</td>
                    <td className="py-3 px-4 space-x-2 flex">
                      <Button variant="primary" size="sm" onClick={() => handleUpdateStatus(app.id, 'approved')}>Duyệt</Button>
                      <Button variant="danger" size="sm" onClick={() => handleUpdateStatus(app.id, 'rejected')}>Từ chối</Button>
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
