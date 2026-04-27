import { BlockStatus } from '@/types';
import { CheckCircle2, Clock, AlertCircle, CircleDot } from 'lucide-react';

interface StatusBadgeProps {
  status: BlockStatus;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig: Record<BlockStatus, { label: string; className: string; icon: React.ComponentType<{ className?: string; size?: number }> }> = {
  pending: { label: 'Pendiente', className: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
  done: { label: 'Hecho', className: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  missed: { label: 'Perdido', className: 'bg-red-50 text-red-700 border-red-200', icon: AlertCircle },
  active: { label: 'Activo', className: 'bg-blue-50 text-blue-700 border-blue-200', icon: CircleDot },
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;
  const IconComponent = config.icon;

  const sizeClasses = {
    sm: 'px-2.5 py-1 text-xs gap-1.5',
    md: 'px-3 py-1.5 text-sm gap-2',
    lg: 'px-4 py-2 text-base gap-2.5',
  };

  const iconSizes = { sm: 12, md: 14, lg: 16 };

  return (
    <span className={`inline-flex items-center rounded-full font-semibold border ${config.className} ${sizeClasses[size]}`}>
      <IconComponent className="flex-shrink-0" size={iconSizes[size]} />
      {config.label}
    </span>
  );
}