import React from 'react';
import { Badge } from '../ui/Badge';
import { getStatusColor, getStatusLabel } from '../../lib/utils';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return <Badge className={getStatusColor(status)}>{getStatusLabel(status)}</Badge>;
};
