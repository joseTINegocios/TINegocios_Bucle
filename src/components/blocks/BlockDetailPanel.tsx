'use client';

import { Block, Entity, History, getTimeUntilNextExecution, formatTimeRemaining, getPastExecutions, getBlockStatus, isSameDay, getRecurrenceStatus } from '@/types';
import { blocksApi } from '@/lib/endpoints/blocks';
import { historyApi } from '@/lib/endpoints/history';
import { transformBlock } from '@/lib/api';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressIndicator from '@/components/ui/ProgressIndicator';
import DocumentsList from '@/components/documents/DocumentsList';
import { X, Calendar, Clock, Repeat, Check, History as HistoryIcon, DollarSign, Tag, ChevronRight, Zap } from 'lucide-react';

function formatDateLong(date: Date): string {
  const day = date.getDate();
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${day} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
}

interface BlockDetailPanelProps {
  block: Block | null;
  entity?: Entity | null;
  allBlocks?: Block[];
  history?: History[];
  onMarkDone?: (block: Block) => void;
  onClose?: () => void;
  onRefreshHistory?: () => void;
}

export default function BlockDetailPanel({
  block,
  entity,
  allBlocks = [],
  history = [],
  onMarkDone,
  onClose,
  onRefreshHistory,
}: BlockDetailPanelProps) {
  if (!block) {
    return null;
  }
  
const { title, data, schedule } = block;
const blockHistory = history.filter((h) => h.blockId === block.id);

const displayStatus = getBlockStatus(block, blockHistory, new Date());

  const isWorkflow = block.type === 'workflow';

  const getWorkflowDescendants = (): Block[] => {
    if (!isWorkflow || allBlocks.length === 0) return [];
    return allBlocks.filter((b) => b.parentBlockId === block.id);
  };

  const workflowChain = getWorkflowDescendants();
  const workflowDoneCount = workflowChain.filter((b) => b.status === 'done').length;
  const workflowProgress = workflowChain.length > 0
    ? Math.round((workflowDoneCount / workflowChain.length) * 100)
    : 0;

  const getScheduleInfo = () => {
    if (!schedule) return null;
    
    const timeRemaining = getTimeUntilNextExecution(schedule);
    const remainingText = timeRemaining 
      ? ` (${formatTimeRemaining(timeRemaining.days, timeRemaining.hours, timeRemaining.minutes)})`
      : '';
    
    switch (schedule.type) {
      case 'fixed':
        return {
          icon: Calendar,
          text: schedule.date
            ? `Vence: ${formatDateLong(new Date(schedule.date as unknown as string))}${remainingText}`
            : schedule.time
            ? `A las ${schedule.time}${remainingText}`
            : 'Fecha fija',
          timeRemaining: timeRemaining,
        };
      case 'interval': {
        const hours = schedule.intervalHours || 0;
        return {
          icon: Repeat,
          text: schedule.startDate
            ? `Cada ${hours}h desde ${new Date(schedule.startDate).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}${remainingText}`
            : `Cada ${hours} horas${remainingText}`,
          timeRemaining: timeRemaining,
        };
      }
      case 'weekly': {
        if (!schedule.daysOfWeek?.length) return { icon: Repeat, text: 'Semanal', timeRemaining: null };
        const dayMap: Record<string, string> = {
          monday: 'Lun', tuesday: 'Mar', wednesday: 'Mié',
          thursday: 'Jue', friday: 'Vie', saturday: 'Sáb', sunday: 'Dom',
        };
        const days = schedule.daysOfWeek.map(d => dayMap[d] || d).join(', ');
        return {
          icon: Repeat,
          text: schedule.time ? `Semanal: ${days} a las ${schedule.time}${remainingText}` : `Semanal: ${days}`,
          timeRemaining: timeRemaining,
        };
      }
      default:
        return { icon: Clock, text: schedule.type, timeRemaining };
    }
  };

  const typeLabels: Record<string, string> = {
    task: 'Tarea',
    reminder: 'Recordatorio',
    payment: 'Pago',
    workflow: 'Flujo',
    step: 'Paso',
    note: 'Nota',
  };

  const typeColors: Record<string, string> = {
    task: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
    reminder: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
    payment: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
    workflow: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800',
  };

  const scheduleInfo = getScheduleInfo();

  const recurrenceStatus = block.schedule ? getRecurrenceStatus(block, history, new Date()) : null;
  const isRecurrent = !!block.schedule;
  const hasPending = recurrenceStatus ? recurrenceStatus.pending > 0 : false;

  const handleCompleteOne = async () => {
    try {
      await historyApi.completeOne(block, history, entity ? { id: entity.id, name: entity.name, type: entity.type } : null);
      onRefreshHistory?.();
    } catch (e) {
      console.error('Failed to complete one:', e);
    }
  };

  const handleCompleteAll = async () => {
    try {
      await historyApi.completeAll(block, history, entity ? { id: entity.id, name: entity.name, type: entity.type } : null);
      onRefreshHistory?.();
    } catch (e) {
      console.error('Failed to complete all:', e);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-800 shadow-xl">
      <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <h2 className="font-bold text-lg text-slate-800 dark:text-white">Detalles</h2>
        <button
          onClick={onClose}
          className="p-2 text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
          {data.description !== undefined && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{(data.description as string) || ''}</p>
          )}
        </div>

        {isWorkflow && workflowChain.length > 0 && (
          <div className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-2xl border border-purple-100 dark:border-purple-800">
            <h4 className="text-sm font-semibold text-purple-800 dark:text-purple-300 mb-3">Pasos del Flujo</h4>
            <div className="space-y-2">
              {workflowChain.map((step, index) => {
                const isDone = step.status === 'done';
                const isLast = index === workflowChain.length - 1;
                return (
                  <div key={step.id} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isDone ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400'
                    }`}>
                      {isDone ? <Check className="w-3.5 h-3.5" /> : index + 1}
                    </div>
                    <span className={`flex-1 text-sm ${isDone ? 'text-emerald-600 dark:text-emerald-400 line-through' : 'text-slate-700 dark:text-slate-300'}`}>
                      {step.title}
                    </span>
                    {!isLast && (
                      <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-4">
              <ProgressIndicator value={workflowProgress} size="sm" color="emerald" showLabel />
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <StatusBadge status={displayStatus as 'pending' | 'done' | 'missed' | 'active'} size="md" />
          <span className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${typeColors[block.type] || typeColors.task}`}>
            {typeLabels[block.type] || block.type}
          </span>
        </div>

        {block.schedule && scheduleInfo && (
          <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/30 rounded-2xl border border-indigo-100 dark:border-indigo-800">
            <p className="text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-2 font-medium">
              <scheduleInfo.icon className="w-4 h-4" />
              {scheduleInfo.text}
            </p>
          </div>
        )}

        {data.amount !== undefined && (
          <div className="p-4 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/30 dark:to-green-900/30 rounded-2xl border border-emerald-100 dark:border-emerald-800">
            <p className="text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2 font-medium">
              <DollarSign className="w-4 h-4" />
              <span className="font-bold text-base">{(data.amount as number).toLocaleString('es-ES')}</span>
              {(data.currency as string) && ` ${data.currency}`}
            </p>
          </div>
        )}

        {Object.entries(data)
          .filter(([key]) => !['title', 'description', 'status', 'amount', 'currency'].includes(key))
          .map(([key, value]) => (
            <div key={key} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
              <p className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                <span className="font-medium capitalize">{key}:</span> {String(value)}
              </p>
            </div>
          ))}

<div>
  {isRecurrent && recurrenceStatus ? (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
        <Zap className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        Estado de Recurrencia
      </h4>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-slate-500 dark:text-slate-400">
          Esperadas: <span className="font-semibold text-slate-700 dark:text-slate-300">{recurrenceStatus.expected}</span>
        </span>
        <span className="text-slate-300 dark:text-slate-600">|</span>
        <span className="text-emerald-600 dark:text-emerald-400">
          Completadas: <span className="font-semibold">{recurrenceStatus.completed}</span>
        </span>
        {recurrenceStatus.pending > 0 && (
          <>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              Pendientes: {recurrenceStatus.pending}
            </span>
          </>
        )}
      </div>
      {recurrenceStatus.pending > 0 && (
        <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-3 py-2 rounded-lg">
          Hay {recurrenceStatus.pending} ejecuciones pendientes
        </div>
      )}
    </div>
  ) : (
    <div>
      <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
        <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        Progreso
      </h4>
      <ProgressIndicator
        value={isWorkflow ? workflowProgress : (displayStatus === 'done' ? 100 : 0)}
        size="md"
        showLabel
        color={isWorkflow ? 'emerald' : 'indigo'}
      />
    </div>
  )}
</div>

{blockHistory.length > 0 && (
  <div>
    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
      <HistoryIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
      Historial
    </h4>
    <div className="space-y-2">
      {blockHistory.slice(0, 5).map((h) => (
        <div
          key={h.id}
          className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700"
        >
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {new Date(h.scheduledDate).toLocaleString('es-ES', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          <StatusBadge status={h.status} size="sm" />
        </div>
      ))}
    </div>
  </div>
)}

<DocumentsList blockId={block.id} />
      </div>

<div className="p-5 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
  {isRecurrent && hasPending ? (
    <div className="space-y-2">
      <button
        onClick={handleCompleteOne}
        className="w-full py-3 rounded-xl font-semibold text-sm bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 flex items-center justify-center gap-2 transition-all"
      >
        <Check className="w-5 h-5" />
        Completar 1
      </button>
      <button
        onClick={handleCompleteAll}
        className="w-full py-3 rounded-xl font-semibold text-sm bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30 flex items-center justify-center gap-2 transition-all"
      >
        <Zap className="w-5 h-5" />
        Completar todas ({recurrenceStatus?.pending})
      </button>
    </div>
  ) : (
    <button
      onClick={async () => {
        if (schedule) {
          try {
            await historyApi.completeOne(block, history, entity ? { id: entity.id, name: entity.name, type: entity.type } : null);
            onRefreshHistory?.();
          } catch (e) {
            console.error('Failed to complete:', e);
          }
        } else {
          const updatedBlock = await blocksApi.update(block.id, { status: 'done' });
          const transformedBlock = transformBlock(updatedBlock);
          const now = new Date();
          await historyApi.create({
            entityId: block.entityId,
            blockId: block.id,
            status: 'done',
            scheduledDate: now.toISOString(),
            executedAt: now.toISOString(),
            blockName: block.data?.title as string || block.title || 'Sin título',
            blockType: block.type,
            entityName: entity?.name || '',
            entityType: entity?.type || '',
          });
          onMarkDone?.(transformedBlock);
        }
        onRefreshHistory?.();
      }}
      className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
        displayStatus === 'done'
          ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30'
          : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 hover:shadow-xl hover:shadow-indigo-300 dark:hover:shadow-indigo-900/50'
      }`}
    >
      <Check className="w-5 h-5" />
      {displayStatus === 'done' ? 'Completado' : 'Marcar como Completado'}
    </button>
  )}
</div>
    </div>
  );
}