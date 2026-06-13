import React from 'react';
import { Badge } from '../ui/Badge';
import { getDifficultyColor, getDifficultyLabel } from '../../lib/utils';

interface DifficultyBadgeProps {
  level: string;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ level }) => {
  return <Badge className={getDifficultyColor(level)}>{getDifficultyLabel(level)}</Badge>;
};
