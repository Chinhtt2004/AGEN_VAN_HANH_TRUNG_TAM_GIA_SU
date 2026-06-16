import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { aiService, MarketingResult } from '../../services/aiService';
import { Copy, Zap } from 'lucide-react';

export const MarketingPage: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MarketingResult | null>(null);
  const [form, setForm] = useState({
    type: 'recruit_tutor',
    subject: 'Toán',
    grade: '9',
    area: 'Hà Đông',
    salary: '250000',
    schedule: 'Tối 2, 4, 6',
    requirement: 'Gia sư có kinh nghiệm ôn thi vào 10',
    tone: 'friendly',
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenerateContent = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const data = await aiService.generateMarketing({
        ...form,
        salary: Number(form.salary || 0),
      });
      setResult(data);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(detail || 'Không thể sinh nội dung AI. Kiểm tra backend, token đăng nhập hoặc GEMINI_API_KEY.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Đã copy vào clipboard!');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="AI Marketing" description="Tạo nội dung marketing tự động bằng AI" />

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Tạo nội dung marketing</h3>
        </CardHeader>
        <CardBody className="space-y-4">
          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Loại bài"
              value={form.type}
              onChange={(event) => updateField('type', event.target.value)}
              options={[
                { value: 'recruit_tutor', label: 'Tuyển gia sư' },
                { value: 'find_student', label: 'Tìm học viên' },
                { value: 'promote_center', label: 'Quảng bá trung tâm' },
              ]}
            />
            <Input label="Môn học" value={form.subject} onChange={(event) => updateField('subject', event.target.value)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Khối/lớp" value={form.grade} onChange={(event) => updateField('grade', event.target.value)} />
            <Input label="Khu vực" value={form.area} onChange={(event) => updateField('area', event.target.value)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Học phí" value={form.salary} onChange={(event) => updateField('salary', event.target.value)} />
            <Input label="Lịch học" value={form.schedule} onChange={(event) => updateField('schedule', event.target.value)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Yêu cầu khác" value={form.requirement} onChange={(event) => updateField('requirement', event.target.value)} />
            <Select
              label="Tone của bài"
              value={form.tone}
              onChange={(event) => updateField('tone', event.target.value)}
              options={[
                { value: 'professional', label: 'Chuyên nghiệp' },
                { value: 'friendly', label: 'Thân thiện' },
                { value: 'concise', label: 'Ngắn gọn' },
                { value: 'engaging', label: 'Thu hút' },
              ]}
            />
          </div>

          <Button onClick={handleGenerateContent} isLoading={isGenerating} className="w-full">
            <Zap size={18} className="mr-2" />
            Sinh bài viết AI
          </Button>
        </CardBody>
      </Card>

      {result && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Caption Facebook/Zalo</h3>
              <Button variant="ghost" size="sm" onClick={() => handleCopy(result.caption)}>
                <Copy size={18} />
              </Button>
            </CardHeader>
            <CardBody>
              <p className="text-gray-700 whitespace-pre-line">{result.caption}</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Hashtag</h3>
              <Button variant="ghost" size="sm" onClick={() => handleCopy(result.hashtags)}>
                <Copy size={18} />
              </Button>
            </CardHeader>
            <CardBody>
              <p className="text-gray-700">{result.hashtags}</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Gợi ý tiêu đề</h3>
            </CardHeader>
            <CardBody className="space-y-2">
              {result.titleSuggestions.map((title, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between gap-3">
                  <p className="text-gray-700">{title}</p>
                  <Button variant="ghost" size="sm" onClick={() => handleCopy(title)}>
                    <Copy size={16} />
                  </Button>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};
