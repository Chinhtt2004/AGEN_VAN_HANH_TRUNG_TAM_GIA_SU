import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../../store/authStore';
import { BookOpen } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải tối thiểu 6 ký tự'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@example.com',
      password: 'admin123',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError('');
    try {
      await login(data.email, data.password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError('Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
      {/* Left Column - Info */}
      <div className="hidden md:flex flex-col justify-center">
        <div className="bg-white rounded-xl p-8 shadow-lg">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
              <BookOpen className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">AI Tutor Center</h2>
              <p className="text-sm text-gray-600">Admin Dashboard</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Quản lý trung tâm gia sư</h3>
              <p className="text-gray-600 text-sm">Nền tảng quản trị toàn diện cho các trung tâm gia sư với hỗ trợ AI.</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Tính năng chính</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ Quản lý học viên và gia sư</li>
                <li>✓ Giao lớp tự động với AI</li>
                <li>✓ Theo dõi doanh thu</li>
                <li>✓ Marketing tự động</li>
                <li>✓ Chatbot thông minh</li>
              </ul>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">Tài khoản seed mặc định</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Form */}
      <div className="bg-white rounded-xl p-8 shadow-lg max-w-md mx-auto w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Đăng nhập</h1>
        <p className="text-gray-600 mb-6">Vui lòng nhập thông tin đăng nhập của bạn</p>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            label="Email"
            type="email"
            placeholder="admin@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Mật khẩu"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Đăng nhập
          </Button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-xs text-gray-600">
            <strong>Demo:</strong> Email: admin@example.com • Mật khẩu: admin123
          </p>
        </div>
      </div>
    </div>
  );
};
