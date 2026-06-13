import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardBody } from '../../components/ui/Card';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { tutorsService } from '../../services/tutorsService';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Tutor } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { Plus } from 'lucide-react';

const tutorSchema = z.object({
  fullName: z.string().min(2, 'Tên gia sư bắt buộc'),
  phone: z.string().min(10, 'SĐT không hợp lệ'),
  email: z.string().email('Email không hợp lệ'),
  university: z.string().min(2, 'Trường đại học bắt buộc'),
  major: z.string().min(2, 'Ngành học bắt buộc'),
  subjects: z.string().min(1, 'Môn dạy bắt buộc'),
  areas: z.string().min(1, 'Khu vực bắt buộc'),
  experienceYears: z.number().min(0, 'Năm kinh nghiệm không hợp lệ'),
  expectedSalary: z.number().min(100000, 'Lương phải lớn hơn 100.000'),
  availableSchedule: z.string().min(2, 'Lịch rảnh bắt buộc'),
  teachingType: z.enum(['online', 'offline', 'both']),
  status: z.enum(['active', 'inactive', 'pending', 'banned']),
});

type TutorFormData = z.infer<typeof tutorSchema>;

export const TutorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [filteredTutors, setFilteredTutors] = useState<Tutor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<TutorFormData>({
    resolver: zodResolver(tutorSchema),
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await tutorsService.getAll();
        setTutors(data);
        setFilteredTutors(data);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    let filtered = tutors;

    if (searchTerm) {
      filtered = filtered.filter(
        (t) =>
          t.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.phone.includes(searchTerm) ||
          t.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterSubject) {
      filtered = filtered.filter((t) => t.subjects.includes(filterSubject));
    }

    if (filterArea) {
      filtered = filtered.filter((t) => t.areas.includes(filterArea));
    }

    if (filterStatus) {
      filtered = filtered.filter((t) => t.status === filterStatus);
    }

    setFilteredTutors(filtered);
  }, [searchTerm, filterSubject, filterArea, filterStatus, tutors]);

  const onSubmit = async (data: TutorFormData) => {
    try {
      await tutorsService.create({
        ...data,
        subjects: data.subjects.split(',').map((s) => s.trim()),
        areas: data.areas.split(',').map((a) => a.trim()),
      });
      const updated = await tutorsService.getAll();
      setTutors(updated);
      setShowModal(false);
      reset();
    } catch (error) {
      console.error('Error creating tutor:', error);
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý gia sư"
        action={<Button onClick={() => setShowModal(true)}><Plus size={18} className="mr-2" />Thêm gia sư</Button>}
      />

      {/* Filter Bar */}
      <Card>
        <CardBody className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="Tìm theo tên, SĐT, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            options={[
              { value: '', label: 'Tất cả môn' },
              { value: 'Toán', label: 'Toán' },
              { value: 'Anh Văn', label: 'Anh Văn' },
              { value: 'Vật lý', label: 'Vật lý' },
            ]}
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
          />
          <Select
            options={[
              { value: '', label: 'Tất cả khu vực' },
              { value: 'Quận 1', label: 'Quận 1' },
              { value: 'Quận 3', label: 'Quận 3' },
              { value: 'Quận 5', label: 'Quận 5' },
            ]}
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
          />
          <Select
            options={[
              { value: '', label: 'Tất cả trạng thái' },
              { value: 'active', label: 'Hoạt động' },
              { value: 'pending', label: 'Chờ duyệt' },
              { value: 'inactive', label: 'Không hoạt động' },
            ]}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          />
        </CardBody>
      </Card>

      {/* Table */}
      <Card>
        <CardBody>
          {filteredTutors.length === 0 ? (
            <EmptyState
              title="Không có gia sư"
              description="Bắt đầu thêm gia sư mới vào hệ thống"
              action={{ label: 'Thêm gia sư', onClick: () => setShowModal(true) }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tên gia sư</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Môn / Lớp</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Kinh nghiệm</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Lương mong muốn</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Điểm hồ sơ</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Trạng thái</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTutors.map((tutor) => (
                    <tr key={tutor.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{tutor.fullName}</p>
                          <p className="text-xs text-gray-500">{tutor.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">{tutor.subjects.join(', ')}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{tutor.experienceYears} năm</td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{formatCurrency(tutor.expectedSalary)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className="bg-indigo-600 h-2 rounded-full"
                              style={{ width: `${tutor.profileScore}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900">{tutor.profileScore}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={tutor.status} />
                      </td>
                      <td className="py-3 px-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/admin/tutors/${tutor.id}`)}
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

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          reset();
        }}
        title="Thêm gia sư mới"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-96 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tên gia sư" placeholder="..." error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Email" type="email" placeholder="..." error={errors.email?.message} {...register('email')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="SĐT" placeholder="0912345678" error={errors.phone?.message} {...register('phone')} />
            <Input label="Trường đại học" placeholder="..." error={errors.university?.message} {...register('university')} />
          </div>
          <Input label="Ngành học" placeholder="..." error={errors.major?.message} {...register('major')} />
          <Input label="Môn dạy (cách nhau bằng dấu phẩy)" placeholder="Toán, Anh Văn" error={errors.subjects?.message} {...register('subjects')} />
          <Input label="Khu vực (cách nhau bằng dấu phẩy)" placeholder="Quận 1, Quận 3" error={errors.areas?.message} {...register('areas')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Năm kinh nghiệm" type="number" placeholder="5" error={errors.experienceYears?.message} {...register('experienceYears', { valueAsNumber: true })} />
            <Input label="Lương mong muốn" type="number" placeholder="600000" error={errors.expectedSalary?.message} {...register('expectedSalary', { valueAsNumber: true })} />
          </div>
          <Input label="Lịch rảnh" placeholder="Tất cả các ngày" error={errors.availableSchedule?.message} {...register('availableSchedule')} />
          <Select
            label="Hình thức dạy"
            options={[
              { value: 'online', label: 'Online' },
              { value: 'offline', label: 'Offline' },
              { value: 'both', label: 'Cả hai' },
            ]}
            {...register('teachingType')}
          />
          <Select
            label="Trạng thái"
            options={[
              { value: 'pending', label: 'Chờ duyệt' },
              { value: 'active', label: 'Hoạt động' },
              { value: 'inactive', label: 'Không hoạt động' },
            ]}
            {...register('status')}
          />
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
            <Button type="submit">Thêm gia sư</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
