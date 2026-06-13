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
import { studentsService } from '../../services/studentsService';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Student } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { Plus } from 'lucide-react';

const studentSchema = z.object({
  parentName: z.string().min(2, 'Tên phụ huynh bắt buộc'),
  phone: z.string().min(10, 'SĐT không hợp lệ'),
  studentName: z.string().min(2, 'Tên học viên bắt buộc'),
  grade: z.string().min(1, 'Khối lớp bắt buộc'),
  subject: z.string().min(1, 'Môn học bắt buộc'),
  area: z.string().min(1, 'Khu vực bắt buộc'),
  learningType: z.enum(['online', 'offline']),
  schedule: z.string().min(2, 'Lịch học bắt buộc'),
  budget: z.number().min(100000, 'Học phí phải lớn hơn 100.000'),
  note: z.string(),
});

type StudentFormData = z.infer<typeof studentSchema>;

export const StudentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await studentsService.getAll();
        setStudents(data);
        setFilteredStudents(data);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    let filtered = students;

    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.phone.includes(searchTerm) ||
          s.studentName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterSubject) {
      filtered = filtered.filter((s) => s.subject === filterSubject);
    }

    if (filterArea) {
      filtered = filtered.filter((s) => s.area === filterArea);
    }

    if (filterStatus) {
      filtered = filtered.filter((s) => s.status === filterStatus);
    }

    setFilteredStudents(filtered);
  }, [searchTerm, filterSubject, filterArea, filterStatus, students]);

  const onSubmit = async (data: StudentFormData) => {
    try {
      await studentsService.create({ ...data, status: 'new' });
      const updated = await studentsService.getAll();
      setStudents(updated);
      setShowModal(false);
      reset();
    } catch (error) {
      console.error('Error creating student:', error);
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý học viên"
        action={<Button onClick={() => setShowModal(true)}><Plus size={18} className="mr-2" />Thêm học viên</Button>}
      />

      {/* Filter Bar */}
      <Card>
        <CardBody className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="Tìm theo tên, SĐT..."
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
              { value: 'new', label: 'Mới' },
              { value: 'finding_tutor', label: 'Đang tìm gia sư' },
              { value: 'assigned', label: 'Đã giao' },
            ]}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          />
        </CardBody>
      </Card>

      {/* Table */}
      <Card>
        <CardBody>
          {filteredStudents.length === 0 ? (
            <EmptyState
              title="Không có học viên"
              description="Bắt đầu thêm học viên mới vào hệ thống"
              action={{ label: 'Thêm học viên', onClick: () => setShowModal(true) }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Phụ huynh</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Học viên</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Môn / Lớp</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Khu vực</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Học phí</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Trạng thái</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{student.parentName}</p>
                          <p className="text-xs text-gray-500">{student.phone}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.studentName}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.subject} / Lớp {student.grade}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.area}</td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{formatCurrency(student.budget)}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={student.status} />
                      </td>
                      <td className="py-3 px-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/admin/students/${student.id}`)}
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
        title="Thêm học viên mới"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tên phụ huynh" placeholder="..." error={errors.parentName?.message} {...register('parentName')} />
            <Input label="SĐT" placeholder="0912345678" error={errors.phone?.message} {...register('phone')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tên học viên" placeholder="..." error={errors.studentName?.message} {...register('studentName')} />
            <Input label="Lớp" placeholder="10" error={errors.grade?.message} {...register('grade')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Môn học"
              options={[
                { value: 'Toán', label: 'Toán' },
                { value: 'Anh Văn', label: 'Anh Văn' },
                { value: 'Vật lý', label: 'Vật lý' },
              ]}
              error={errors.subject?.message}
              {...register('subject')}
            />
            <Select
              label="Khu vực"
              options={[
                { value: 'Quận 1', label: 'Quận 1' },
                { value: 'Quận 3', label: 'Quận 3' },
                { value: 'Quận 5', label: 'Quận 5' },
              ]}
              error={errors.area?.message}
              {...register('area')}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Hình thức học"
              options={[
                { value: 'online', label: 'Online' },
                { value: 'offline', label: 'Offline' },
              ]}
              {...register('learningType')}
            />
            <Input label="Lịch học" placeholder="Thứ 2, 4, 6" error={errors.schedule?.message} {...register('schedule')} />
          </div>
          <Input label="Học phí" type="number" placeholder="500000" error={errors.budget?.message} {...register('budget', { valueAsNumber: true })} />
          <Input label="Ghi chú" placeholder="..." error={errors.note?.message} {...register('note')} />
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Hủy</Button>
            <Button type="submit">Thêm học viên</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
