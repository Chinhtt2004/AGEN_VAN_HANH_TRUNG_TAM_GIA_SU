import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { paymentsService } from '../../services/paymentsService';
import { Payment } from '../../types';
import { formatCurrency, formatDate } from '../../lib/utils';
import { DollarSign } from 'lucide-react';

export const PaymentsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await paymentsService.getAll();
        setPayments(data);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleMarkPaid = async (id: string) => {
    try {
      const updated = await paymentsService.markPaid(id);
      setPayments((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (error) {
      alert('Không thể xác nhận thanh toán.');
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = payments
    .filter((p) => p.paymentStatus === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const unpaidCount = payments.filter((p) => p.paymentStatus === 'unpaid').length;

  return (
    <div className="space-y-6">
      <PageHeader title="Quản lý doanh thu" description="Theo dõi thanh toán và doanh thu" />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Tổng doanh thu"
          value={formatCurrency(totalRevenue)}
          icon={<DollarSign size={24} />}
        />
        <StatCard
          title="Đã thanh toán"
          value={formatCurrency(paidAmount)}
          icon={<DollarSign size={24} />}
        />
        <StatCard
          title="Chưa thanh toán"
          value={unpaidCount}
          trend="up"
          icon={<DollarSign size={24} />}
        />
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Chi tiết thanh toán</h3>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Mã lớp</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Gia sư</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Số tiền</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Trạng thái</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Phương thức</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Ngày thanh toán</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{payment.classCode}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{payment.tutorName}</td>
                    <td className="py-3 px-4 text-sm font-bold text-indigo-600">{formatCurrency(payment.amount)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={payment.paymentStatus} />
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{payment.paymentMethod}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {payment.paidAt ? formatDate(payment.paidAt) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      {payment.paymentStatus === 'unpaid' ? (
                        <Button variant="primary" size="sm" onClick={() => handleMarkPaid(payment.id)}>Đã thanh toán</Button>
                      ) : (
                        <Button variant="ghost" size="sm">Xem</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
