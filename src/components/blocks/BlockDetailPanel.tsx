'use client';

import { Block, History } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressIndicator from '@/components/ui/ProgressIndicator';

interface BlockDetailPanelProps {
  block: Block | null;
  allBlocks?: Block[];
  history?: History[];
  onMarkDone?: (block: Block) => void;
  onClose?: () => void;
}

export default function BlockDetailPanel({
  block,
  allBlocks = [],
  history = [],
  onMarkDone,
  onClose,
}: BlockDetailPanelProps) {
  if (!block) {
    return null;
  }

  const { data, schedule } = block;
  const blockHistory = history.filter((h) => h.blockId === block.id);

  const isWorkflow = block.type === 'workflow';
  
  const getWorkflowChain = (): Block[] => {
    if (!isWorkflow || allBlocks.length === 0) return [];
    const chain: Block[] = [block];
    let current = block;
    while (current.data.nextBlockId) {
      const next = allBlocks.find((b) => b.id === current.data.nextBlockId);
      if (next) {
        chain.push(next);
        current = next;
      } else {
        break;
      }
    }
    return chain;
  };

  const workflowChain = getWorkflowChain();
  const workflowDoneCount = workflowChain.filter((b) => (b.data.status as string) === 'done').length;
  const workflowProgress = workflowChain.length > 0 
    ? Math.round((workflowDoneCount / workflowChain.length) * 100) 
    : 0;

  const getScheduleInfo = () => {
    if (!schedule) return null;
    switch (schedule.type) {
      case 'fixed':
        return schedule.date
          ? `Vence: ${new Date(schedule.date).toLocaleDateString('es-ES')}`
          : schedule.time
          ? `A las ${schedule.time}`
          : 'Fecha fija';
      case 'interval': {
        const hours = schedule.intervalHours || 0;
        if (schedule.startDate) {
          const startStr = new Date(schedule.startDate).toLocaleString('es-ES', { 
            day: 'numeric', month: 'short',
            hour: '2-digit', minute: '2-digit'
          });
          return `Cada ${hours}h desde ${startStr}`;
        }
        return `Cada ${hours} horas`;
      }
      case 'weekly': {
        if (!schedule.daysOfWeek?.length) return 'Semanal';
        const dayMap: Record<string, string> = {
          monday: 'Lun', tuesday: 'Mar', wednesday: 'Mié', thursday: 'Jue',
          friday: 'Vie', saturday: 'Sáb', sunday: 'Dom',
        };
        const days = schedule.daysOfWeek.map(d => dayMap[d] || d).join(', ');
        return schedule.time ? `Semanal: ${days} a las ${schedule.time}` : `Semanal: ${days}`;
      }
      default:
        return schedule.type;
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

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">Detalles del Bloque</h2>
        <button
          onClick={onClose}
          className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{(data.title as string) || ''}</h3>
          {data.description !== undefined && (
<p className="text-sm text-gray-500 mt-1">{(data.description as string) || ''}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <StatusBadge status={(data.status as 'pending' | 'done' | 'missed' | 'active')} size="md" />
          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
            {typeLabels[block.type] || block.type}
          </span>
        </div>

        {block.schedule && (
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">{getScheduleInfo()}</p>
          </div>
        )}

        {data.amount !== undefined && (
          <div className="p-3 bg-indigo-50 rounded-lg">
            <p className="text-sm text-indigo-700">
              <span className="font-medium">Monto:</span> {data.amount as number}
              {(data.currency as string) && ` ${data.currency}`}
            </p>
          </div>
        )}

        {Object.entries(data)
          .filter(([key]) => !['title', 'description', 'status', 'amount', 'currency'].includes(key))
          .map(([key, value]) => (
            <div key={key} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <span className="font-medium capitalize">{key}:</span> {String(value)}
              </p>
            </div>
          ))}

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Progreso</h4>
          <ProgressIndicator
            value={isWorkflow ? workflowProgress : ((data.status as string) === 'done' ? 100 : 0)}
            size="md"
            showLabel
          />
        </div>

        {isWorkflow && workflowChain.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Pasos del Flujo</h4>
            <div className="space-y-2">
              {workflowChain.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    step.data.status === 'done'
                      ? 'bg-green-50 border-green-200'
                      : step.id === block.id
                      ? 'bg-indigo-50 border-indigo-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      (step.data.status as string) === 'done'
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {(step.data.status as string) === 'done' ? '✓' : index + 1}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      (step.data.status as string) === 'done' ? 'text-green-800' : 'text-gray-700'
                    }`}>
                      {(step.data.title as string) || ''}
                    </p>
                    {step.data.description !== undefined ? (
                      <p className="text-xs text-gray-500">{(step.data.description as string) || ''}</p>
                    ) : null}
                  </div>
                  <StatusBadge status={(step.data.status as 'pending' | 'done' | 'missed' | 'active')} size="sm" />
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {workflowDoneCount} de {workflowChain.length} pasos completados → {workflowProgress}%
            </p>
          </div>
        )}

        {blockHistory.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Historial</h4>
            <div className="space-y-2">
              {blockHistory.slice(0, 5).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                >
                  <span className="text-sm text-gray-600">
                    {new Date(h.date).toLocaleString()}
                  </span>
                  <StatusBadge status={h.status} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => onMarkDone?.(block)}
          disabled={data.status === 'done'}
          className={`w-full py-2.5 rounded-lg font-medium transition-colors ${
            data.status === 'done'
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {data.status === 'done' ? 'Completado ✓' : 'Marcar como Completado'}
        </button>
      </div>
    </div>
  );
}