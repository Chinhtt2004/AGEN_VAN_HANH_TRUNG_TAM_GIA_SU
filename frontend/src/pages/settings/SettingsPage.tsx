import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader title="Cài đặt" description="Quản lý cấu hình hệ thống" />

      {/* Center Info */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Thông tin trung tâm</h3>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Tên trung tâm" defaultValue="AI Tutor Center" />
            <Input label="Email" type="email" defaultValue="contact@aitutorcenter.com" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Điện thoại" defaultValue="02838 123 456" />
            <Input label="Địa chỉ" defaultValue="TP. Hồ Chí Minh" />
          </div>
          <Button>Lưu thay đổi</Button>
        </CardBody>
      </Card>

      {/* Commission Settings */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Cấu hình phí nhận lớp</h3>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Phí nhận lớp (phần trăm)" defaultValue="10%" />
            <Input label="Phí hoàn tiền tối đa" defaultValue="20%" />
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Ví dụ: Nếu gia sư nhận lớp 1.000.000đ, trung tâm lấy 10% = 100.000đ</p>
          </div>
          <Button>Lưu thay đổi</Button>
        </CardBody>
      </Card>

      {/* AI Prompt Configuration */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Cấu hình AI Prompt</h3>
        </CardHeader>
        <CardBody className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prompt gợi ý gia sư</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24"
              defaultValue="Gợi ý gia sư phù hợp dựa trên: môn học, kinh nghiệm, khu vực, lịch rảnh..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prompt marketing</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24"
              defaultValue="Tạo nội dung marketing hấp dẫn cho bài đăng tuyển gia sư hoặc tìm học viên..."
            />
          </div>
          <Button>Lưu cấu hình</Button>
        </CardBody>
      </Card>

      {/* Class Status Settings */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Cấu hình trạng thái lớp</h3>
        </CardHeader>
        <CardBody className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-4">Tùy chỉnh các trạng thái lớp học trong hệ thống</p>
            <div className="space-y-2">
              {['new', 'finding_tutor', 'assigned', 'in_progress', 'completed', 'cancelled'].map((status) => (
                <Input key={status} label={`Trạng thái: ${status}`} defaultValue={status} />
              ))}
            </div>
          </div>
          <Button>Lưu thay đổi</Button>
        </CardBody>
      </Card>

      {/* Account Settings */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Cài đặt tài khoản Admin</h3>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Email admin" defaultValue="admin@example.com" />
            <Input label="Tên hiển thị" defaultValue="Admin User" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Đổi mật khẩu</label>
            <Input type="password" placeholder="Mật khẩu hiện tại" />
            <Input type="password" placeholder="Mật khẩu mới" className="mt-2" />
            <Input type="password" placeholder="Xác nhận mật khẩu mới" className="mt-2" />
          </div>
          <Button>Lưu thay đổi</Button>
        </CardBody>
      </Card>
    </div>
  );
};
