'use client';

import { Block } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressIndicator from '@/components/ui/ProgressIndicator';

interface BlockCardProps {
  block: Block;
  isSelected?: boolean;
  onClick?: () => void;
}

export default function BlockCard({ block, isSelected = false, onClick }: BlockCardProps) {
  const { data, schedule } = block;

  const getScheduleLabel = () => {
    if (!schedule) return null;
    switch (schedule.type) {
      case 'fixed':
        return schedule.date
          ? new Date(schedule.date).toLocaleDateString('es-ES')
          : schedule.time
          ? `A las ${schedule.time}`
          : 'Fija';
      case 'interval':
        return schedule.intervalHours
          ? `Cada ${schedule.intervalHours}h`
          : 'Intervalo';
      case 'weekly':
        return schedule.daysOfWeek?.length
          ? `Cada ${schedule.daysOfWeek.join(', ')}`
          : 'Semanal';
      default:
        return schedule.type;
    }
  };

  const typeLabels: Record<string, string> = {
    task: 'Tarea',
    reminder: 'Recordatorio',
    payment: 'Pago',
    workflow: 'Flujo',
  };

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
        isSelected
          ? 'border-indigo-300 bg-indigo-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 truncate">{(data.title as string) || ''}</h4>
          {data.description !== undefined && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{(data.description as string) || ''}</p>
          )}
        </div>
        <StatusBadge status={(data.status as 'pending' | 'done' | 'missed' | 'active')} />
      </div>

      <div className="mt-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="px-2 py-1 bg-gray-100 rounded">{typeLabels[block.type] || block.type}</span>
          {schedule && (
            <span className="text-indigo-600 font-medium">
              {getScheduleLabel()}
            </span>
          )}
        </div>
      </div>

      {(data.status as string) === 'pending' && (
        <div className="mt-3">
          <ProgressIndicator value={0} size="sm" />
        </div>
      )}
    </button>
  );
}