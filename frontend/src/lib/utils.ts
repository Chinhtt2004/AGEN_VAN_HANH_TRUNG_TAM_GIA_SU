export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount: number, currency = 'VND'): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, format = 'dd/MM/yyyy'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  if (format === 'dd/MM/yyyy') {
    return `${day}/${month}/${year}`;
  }
  if (format === 'MM/dd/yyyy') {
    return `${month}/${day}/${year}`;
  }
  return `${year}-${month}-${day}`;
}

export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    // Student & Tutor status
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    banned: 'bg-red-100 text-red-800',
    new: 'bg-blue-100 text-blue-800',

    // Class status
    finding_tutor: 'bg-orange-100 text-orange-800',
    waiting_approval: 'bg-yellow-100 text-yellow-800',
    assigned: 'bg-green-100 text-green-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-red-100 text-red-800',
    difficult: 'bg-red-100 text-red-800',

    // Payment status
    unpaid: 'bg-red-100 text-red-800',
    paid: 'bg-green-100 text-green-800',
    refunded: 'bg-gray-100 text-gray-800',

    // Application status
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    withdrawn: 'bg-gray-100 text-gray-800',
  };

  return statusColors[status] || 'bg-gray-100 text-gray-800';
}

export function getStatusLabel(status: string): string {
  const statusLabels: Record<string, string> = {
    // Status translations
    active: 'Hoạt động',
    inactive: 'Không hoạt động',
    pending: 'Chờ xử lý',
    banned: 'Bị cấm',
    new: 'Mới',
    finding_tutor: 'Đang tìm gia sư',
    waiting_approval: 'Chờ duyệt',
    assigned: 'Đã giao',
    in_progress: 'Đang học',
    completed: 'Hoàn thành',
    cancelled: 'Hủy',
    difficult: 'Khó giao',
    unpaid: 'Chưa thanh toán',
    paid: 'Đã thanh toán',
    refunded: 'Hoàn lại',
    approved: 'Đã duyệt',
    rejected: 'Từ chối',
    withdrawn: 'Hủy đơn',
  };

  return statusLabels[status] || status;
}

export function getDifficultyColor(level: string): string {
  const colors: Record<string, string> = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  return colors[level] || 'bg-gray-100 text-gray-800';
}

export function getDifficultyLabel(level: string): string {
  const labels: Record<string, string> = {
    low: 'Dễ',
    medium: 'Trung bình',
    high: 'Khó',
  };

  return labels[level] || level;
}
