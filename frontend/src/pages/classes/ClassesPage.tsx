import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardBody } from '../../components/ui/Card';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DifficultyBadge } from '../../components/common/DifficultyBadge';
import { Select } from '../../components/ui/Select';
import { classesService } from '../../services/classesService';
import { Class } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { Plus } from 'lucide-react';

export const ClassesPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [classes, setClasses] = useState<Class[]>([]);
  const [filteredClasses, setFilteredClasses] = useState<Class[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await classesService.getAll();
        setClasses(data);
        setFilteredClasses(data);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    let filtered = classes;

    if (searchTerm) {
      filtered = filtered.filter(
        (c) =>
          c.classCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus) {
      filtered = filtered.filter((c) => c.status === filterStatus);
    }

    if (filterDifficulty) {
      filtered = filtered.filter((c) => c.difficultyLevel === filterDifficulty);
    }

    setFilteredClasses(filtered);
  }, [searchTerm, filterStatus, filterDifficulty, classes]);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý lớp học"
        action={<Button><Plus size={18} className="mr-2" />Tạo lớp mới</Button>}
      />

      {/* Filter Bar */}
      <Card>
        <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Tìm theo mã lớp, môn học..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            options={[
              { value: '', label: 'Tất cả trạng thái' },
              { value: 'new', label: 'Mới' },
              { value: 'finding_tutor', label: 'Đang tìm gia sư' },
              { value: 'assigned', label: 'Đã giao' },
              { value: 'in_progress', label: 'Đang học' },
            ]}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          />
          <Select
            options={[
              { value: '', label: 'Tất cả độ khó' },
              { value: 'low', label: 'Dễ' },
              { value: 'medium', label: 'Trung bình' },
              { value: 'high', label: 'Khó' },
            ]}
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
          />
        </CardBody>
      </Card>

      {/* Table */}
      <Card>
        <CardBody>
          {filteredClasses.length === 0 ? (
            <EmptyState
              title="Không có lớp học"
              description="Bắt đầu tạo lớp học mới"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Mã lớp</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Môn học</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Lớp</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Khu vực</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Học phí</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Trạng thái</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Độ khó</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClasses.map((cls) => (
                    <tr key={cls.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{cls.classCode}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{cls.subject}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">Lớp {cls.grade}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{cls.area}</td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{formatCurrency(cls.salary)}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={cls.status} />
                      </td>
                      <td className="py-3 px-4">
                        <DifficultyBadge level={cls.difficultyLevel} />
                      </td>
                      <td className="py-3 px-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/admin/classes/${cls.id}`)}
                        >
                          Chi tiết
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
