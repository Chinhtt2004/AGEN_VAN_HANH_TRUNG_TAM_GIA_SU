import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { tutorsService } from '../../services/tutorsService';
import { Tutor } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { ArrowLeft, Zap } from 'lucide-react';

export const TutorDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cvAnalysis, setCvAnalysis] = useState<any>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        if (id) {
          const data = await tutorsService.getById(id);
          setTutor(data || null);
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleAnalyzeCV = async () => {
    if (!id) return;
    setIsAnalyzing(true);
    try {
      const analysis = await tutorsService.analyzeCV(id);
      setCvAnalysis(analysis);
      const refreshed = await tutorsService.getById(id);
      setTutor(refreshed || tutor);
    } catch (error) {
      alert('Không thể phân tích CV. Kiểm tra backend hoặc OPENAI_API_KEY.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (!tutor) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Không tìm thấy gia sư</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tutor.fullName}
        action={
          <Button variant="ghost" onClick={() => navigate('/admin/tutors')}>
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
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="text-base font-medium text-gray-900">{tutor.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">SĐT</p>
                  <p className="text-base font-medium text-gray-900">{tutor.phone}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Trường đại học</p>
                  <p className="text-base font-medium text-gray-900">{tutor.university}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Ngành học</p>
                  <p className="text-base font-medium text-gray-900">{tutor.major}</p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Thông tin dạy */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Thông tin dạy học</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Môn dạy</p>
                <div className="flex flex-wrap gap-2">
                  {tutor.subjects.map((subject) => (
                    <span key={subject} className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium">
                      {subject}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Kinh nghiệm</p>
                  <p className="text-base font-medium text-gray-900">{tutor.experienceYears} năm</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Hình thức dạy</p>
                  <p className="text-base font-medium text-gray-900">
                    {tutor.teachingType === 'both' ? 'Online & Offline' : tutor.teachingType === 'online' ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Khu vực dạy</p>
                <div className="flex flex-wrap gap-2">
                  {tutor.areas.map((area) => (
                    <span key={area} className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
                      {area}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Lịch rảnh</p>
                <p className="text-base font-medium text-gray-900">{tutor.availableSchedule}</p>
              </div>
            </CardBody>
          </Card>

          {/* CV Analysis */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Phân tích CV</h3>
              <Button onClick={handleAnalyzeCV} isLoading={isAnalyzing} size="sm">
                <Zap size={16} className="mr-2" />
                Phân tích AI
              </Button>
            </CardHeader>
            {cvAnalysis ? (
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Điểm CV</span>
                  <span className="text-2xl font-bold text-indigo-600">{cvAnalysis.profileScore}/100</span>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-2">Điểm mạnh</p>
                  <ul className="list-disc list-inside space-y-1">
                    {cvAnalysis.strengths?.map((strength: string) => (
                      <li key={strength} className="text-sm text-gray-700">✓ {strength}</li>
                    ))}
                  </ul>
                </div>
                {cvAnalysis.summary && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Tóm tắt</p>
                    <p className="text-sm text-gray-700">{cvAnalysis.summary}</p>
                  </div>
                )}
              </CardBody>
            ) : (
              <CardBody>
                <p className="text-gray-600 text-sm">Nhấn nút phân tích AI để phân tích CV</p>
              </CardBody>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Trạng thái</p>
                <StatusBadge status={tutor.status} />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Lương mong muốn</p>
                <p className="text-lg font-bold text-indigo-600">{formatCurrency(tutor.expectedSalary)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Điểm hồ sơ</p>
                <div className="flex items-center">
                  <div className="w-full bg-gray-200 rounded-full h-3 mr-2">
                    <div
                      className="bg-indigo-600 h-3 rounded-full"
                      style={{ width: `${tutor.profileScore}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{tutor.profileScore}%</span>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Actions */}
          <Card>
            <CardBody className="space-y-2">
              <Button variant="primary" className="w-full">Duyệt gia sư</Button>
              <Button variant="secondary" className="w-full">Chỉnh sửa</Button>
              <Button variant="danger" className="w-full">Cấm</Button>
            </CardBody>
          </Card>

          {/* History */}
          <Card>
            <CardHeader>
              <h4 className="text-sm font-semibold">Lịch sử nhận lớp</h4>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-gray-600">Chưa nhận lớp nào</p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
