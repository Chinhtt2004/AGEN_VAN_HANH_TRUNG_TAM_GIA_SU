import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { studentsService } from '../../services/studentsService';
import { Student } from '../../types';
import { formatCurrency, formatDate } from '../../lib/utils';
import { ArrowLeft } from 'lucide-react';

export const StudentDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [student, setStudent] = useState<Student | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        if (id) {
          const data = await studentsService.getById(id);
          setStudent(data || null);
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Không tìm thấy học viên</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={student.studentName}
        action={
          <Button variant="ghost" onClick={() => navigate('/admin/students')}>
            <ArrowLeft size={18} className="mr-2" />
            Quay lại
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Thông tin cơ bản */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Thông tin cơ bản</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Tên phụ huynh</p>
                  <p className="text-base font-medium text-gray-900">{student.parentName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">SĐT phụ huynh</p>
                  <p className="text-base font-medium text-gray-900">{student.phone}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Tên học viên</p>
                  <p className="text-base font-medium text-gray-900">{student.studentName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Khối lớp</p>
                  <p className="text-base font-medium text-gray-900">Lớp {student.grade}</p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Nhu cầu học */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Nhu cầu học tập</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Môn học</p>
                  <p className="text-base font-medium text-gray-900">{student.subject}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Hình thức học</p>
                  <p className="text-base font-medium text-gray-900">{student.learningType === 'online' ? 'Online' : 'Offline'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Lịch học</p>
                  <p className="text-base font-medium text-gray-900">{student.schedule}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Khu vực</p>
                  <p className="text-base font-medium text-gray-900">{student.area}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Học phí dự kiến</p>
                <p className="text-lg font-bold text-indigo-600">{formatCurrency(student.budget)}</p>
              </div>
            </CardBody>
          </Card>

          {/* Ghi chú */}
          {student.note && (
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Ghi chú</h3>
              </CardHeader>
              <CardBody>
                <p className="text-gray-600">{student.note}</p>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Trạng thái</p>
                <StatusBadge status={student.status} />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Ngày tạo</p>
                <p className="text-sm text-gray-900">{formatDate(student.createdAt)}</p>
              </div>
            </CardBody>
          </Card>

          {/* Actions */}
          <Card>
            <CardBody className="space-y-2">
              <Button variant="primary" className="w-full">Tạo lớp mới</Button>
              <Button variant="secondary" className="w-full">Chỉnh sửa thông tin</Button>
              <Button variant="danger" className="w-full">Hủy</Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
