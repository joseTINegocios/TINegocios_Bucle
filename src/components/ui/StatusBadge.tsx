import { BlockStatus } from '@/types';

interface StatusBadgeProps {
  status: BlockStatus;
  size?: 'sm' | 'md';
}

const statusConfig: Record<BlockStatus, { label: string; className: string }> = {
  pending: { label: 'Pendiente', className: 'bg-yellow-100 text-yellow-800' },
  done: { label: 'Hecho', className: 'bg-green-100 text-green-800' },
  missed: { label: 'Perdido', className: 'bg-red-100 text-red-800' },
  active: { label: 'Activo', className: 'bg-blue-100 text-blue-800' },
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${config.className} ${sizeClass}`}>
      {config.label}
    </span>
  );
}