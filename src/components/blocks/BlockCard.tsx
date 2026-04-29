'use client';

import { Block, History, getBlockStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressIndicator from '@/components/ui/ProgressIndicator';
import { Calendar, Clock, Repeat, ArrowRight, Pencil } from 'lucide-react';

function formatDateLocal(date: Date): string {
  const day = date.getDate();
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${day} ${months[date.getMonth()]}`;
}

interface BlockCardProps {
  block: Block;
  history?: History[];
  isSelected?: boolean;
  onClick?: () => void;
  onEdit?: () => void;
}

export default function BlockCard({ block, history = [], isSelected = false, onClick, onEdit }: BlockCardProps) {
  const { title, data, schedule } = block;

  const blockHistory = history.filter((h) => h.blockId === block.id);
  const dynamicStatus = schedule
    ? getBlockStatus(block, blockHistory, new Date())
    : (block.status as 'pending' | 'done' | 'missed');

  const getScheduleLabel = () => {
    if (!schedule) return null;
    switch (schedule.type) {
      case 'fixed':
        return schedule.date
          ? { icon: Calendar, text: formatDateLocal(new Date(schedule.date as unknown as string)) }
          : schedule.time
          ? { icon: Clock, text: `A las ${schedule.time}` }
          : { icon: Calendar, text: 'Fecha fija' };
      case 'interval':
        return schedule.intervalHours
          ? { icon: Repeat, text: `Cada ${schedule.intervalHours}h` }
          : { icon: Repeat, text: 'Intervalo' };
      case 'weekly':
        return schedule.daysOfWeek?.length
          ? { icon: Repeat, text: `Cada ${schedule.daysOfWeek.join(', ')}` }
          : { icon: Repeat, text: 'Semanal' };
      default:
        return { icon: Clock, text: schedule.type };
    }
  };

  const typeLabels: Record<string, string> = {
    task: 'Tarea',
    reminder: 'Recordatorio',
    payment: 'Pago',
    workflow: 'Flujo',
  };

  const typeColors: Record<string, { bg: string; text: string; border: string }> = {
    task: { bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' },
    reminder: { bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' },
    payment: { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' },
    workflow: { bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800' },
  };

  const scheduleInfo = getScheduleLabel();
  const currentTypeColors = typeColors[block.type] || typeColors.task;

  return (
    <div
      onClick={onClick}
      className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'border-indigo-400 bg-indigo-50/50 dark:bg-indigo-900/20 shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20'
          : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-600 hover:shadow-md shadow-card-hover'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-slate-800 dark:text-white truncate text-base">{title}</h4>
          {data.description !== undefined && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">{(data.description as string) || ''}</p>
          )}
        </div>
        <div className="flex items-center gap-2 pt-0.5">
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          <StatusBadge status={dynamicStatus} size="sm" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-lg border ${currentTypeColors.bg} ${currentTypeColors.text} ${currentTypeColors.border}`}>
            {typeLabels[block.type] || block.type}
          </span>
          {scheduleInfo && (
            <span className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-lg">
              <scheduleInfo.icon className="w-3.5 h-3.5" size={14} />
              {scheduleInfo.text}
            </span>
          )}
        </div>
        <ArrowRight className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform ${isSelected ? 'translate-x-1 text-indigo-500 dark:text-indigo-400' : ''}`} />
      </div>

      {dynamicStatus === 'pending' && (
        <div className="mt-4">
          <ProgressIndicator value={0} size="sm" color="indigo" />
        </div>
      )}

      {block.type === 'workflow' && dynamicStatus === 'done' && (
        <div className="mt-4">
          <ProgressIndicator value={100} size="sm" color="emerald" showLabel />
        </div>
      )}
    </div>
  );
}