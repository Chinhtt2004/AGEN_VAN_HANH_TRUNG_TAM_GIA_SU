import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { applicationsService } from '../../services/applicationsService';
import { classesService, MatchedTutor } from '../../services/classesService';
import { ArrowLeft } from 'lucide-react';

export const MatchingPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchedTutor[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMatches = async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await classesService.matchTutors(id);
        setMatches(data);
      } catch (err) {
        setError('Không thể tải danh sách gợi ý gia sư.');
      } finally {
        setIsLoading(false);
      }
    };
    loadMatches();
  }, [id]);

  const handleInviteTutor = async (match: MatchedTutor) => {
    if (!id) return;
    setIsSubmitting(match.id);
    try {
      await applicationsService.create({
        tutorId: match.id,
        classId: id,
        matchingScore: match.score,
        status: 'pending',
      });
      alert('Đã tạo đơn mời/đăng ký nhận lớp cho gia sư.');
    } catch (err) {
      alert('Không thể tạo đơn nhận lớp.');
    } finally {
      setIsSubmitting(null);
    }
  };

  const formulaItems = [
    { label: 'Trùng môn học', value: '30 điểm' },
    { label: 'Gần khu vực', value: '20 điểm' },
    { label: 'Trùng lịch học', value: '20 điểm' },
    { label: 'Phù hợp học phí', value: '15 điểm' },
    { label: 'Kinh nghiệm', value: '10 điểm' },
    { label: 'Độ uy tín', value: '5 điểm' },
  ];

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gợi ý gia sư phù hợp"
        action={
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} className="mr-2" />
            Quay lại
          </Button>
        }
      />

      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Công thức tính điểm phù hợp</h3>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formulaItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-gray-600">{item.label}</span>
                <span className="text-lg font-bold text-indigo-600">{item.value}</span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <div className="space-y-4">
        {matches.length === 0 && (
          <Card>
            <CardBody>
              <p className="text-sm text-gray-600">Chưa tìm thấy gia sư phù hợp với lớp này.</p>
            </CardBody>
          </Card>
        )}

        {matches.map((match) => (
          <Card key={match.id}>
            <CardBody className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{match.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {match.subjects.join(', ')} • {match.area} • {match.experience} năm kinh nghiệm
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-indigo-600">{match.score}%</p>
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-indigo-600 h-3 rounded-full transition-all" style={{ width: `${match.score}%` }} />
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-blue-900">AI nhận xét: </span>
                  {match.explanation}
                </p>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1" variant="primary" onClick={() => handleInviteTutor(match)} isLoading={isSubmitting === match.id}>
                  Mời nhận lớp
                </Button>
                <Button className="flex-1" variant="secondary" onClick={() => navigate(`/admin/tutors/${match.id}`)}>
                  Xem hồ sơ
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
};
