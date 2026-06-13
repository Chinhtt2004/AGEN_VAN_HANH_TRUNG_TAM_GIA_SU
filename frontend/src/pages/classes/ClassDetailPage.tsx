import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DifficultyBadge } from '../../components/common/DifficultyBadge';
import { classesService } from '../../services/classesService';
import { Class } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { ArrowLeft, Zap } from 'lucide-react';

export const ClassDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [cls, setCls] = useState<Class | null>(null);
  const [difficultyAnalysis, setDifficultyAnalysis] = useState<string | null>(null);
  const [isAnalyzingDifficulty, setIsAnalyzingDifficulty] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        if (id) {
          const data = await classesService.getById(id);
          setCls(data || null);
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleAnalyzeDifficulty = async () => {
    if (!id) return;
    setIsAnalyzingDifficulty(true);
    try {
      const analysis = await classesService.analyzeDifficulty(id);
      setDifficultyAnalysis(analysis.explanation);
      const refreshed = await classesService.getById(id);
      setCls(refreshed || cls);
    } catch (error) {
      alert('Không thể phân tích độ khó giao lớp.');
    } finally {
      setIsAnalyzingDifficulty(false);
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (!cls) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Không tìm thấy lớp học</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={cls.classCode}
        action={
          <Button variant="ghost" onClick={() => navigate('/admin/classes')}>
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
              <h3 className="text-lg font-semibold">Thông tin lớp học</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Môn học</p>
                  <p className="text-base font-medium text-gray-900">{cls.subject}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Khối lớp</p>
                  <p className="text-base font-medium text-gray-900">Lớp {cls.grade}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Khu vực</p>
                  <p className="text-base font-medium text-gray-900">{cls.area}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Lịch học</p>
                  <p className="text-base font-medium text-gray-900">{cls.schedule}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Yêu cầu gia sư</p>
                <p className="text-base font-medium text-gray-900">{cls.requirement}</p>
              </div>
            </CardBody>
          </Card>

          {/* Danh sách gia sư đã đăng ký */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Gia sư đã đăng ký nhận lớp</h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <div className="p-4 border border-gray-200 rounded-lg flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">Phạm Huy Hoàn</p>
                    <p className="text-sm text-gray-600">Điểm phù hợp: 92%</p>
                  </div>
                  <Button variant="ghost" size="sm">Duyệt</Button>
                </div>
              </div>
            </CardBody>
          </Card>

          {difficultyAnalysis && (
            <Card>
              <CardHeader>
                <h4 className="text-sm font-semibold">AI cảnh báo</h4>
              </CardHeader>
              <CardBody>
                <p className="text-sm text-gray-700">{difficultyAnalysis}</p>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Card>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Trạng thái</p>
                <StatusBadge status={cls.status} />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Độ khó giao</p>
                <DifficultyBadge level={cls.difficultyLevel} />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Học phí</p>
                <p className="text-lg font-bold text-indigo-600">{formatCurrency(cls.salary)}</p>
              </div>
            </CardBody>
          </Card>

          {/* Actions */}
          <Card>
            <CardBody className="space-y-2">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => navigate(`/admin/classes/${id}/matching`)}
              >
                <Zap size={18} className="mr-2" />
                Gợi ý gia sư
              </Button>
              <Button variant="secondary" className="w-full" onClick={handleAnalyzeDifficulty} isLoading={isAnalyzingDifficulty}>Phân tích khó giao</Button>
              <Button variant="secondary" className="w-full" onClick={() => navigate(`/admin/marketing`)}>Tạo marketing</Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
