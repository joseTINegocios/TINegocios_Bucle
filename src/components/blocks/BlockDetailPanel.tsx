'use client';

import { Block, History } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressIndicator from '@/components/ui/ProgressIndicator';

interface BlockDetailPanelProps {
  block: Block | null;
  history?: History[];
  onMarkDone?: (block: Block) => void;
  onClose?: () => void;
}

export default function BlockDetailPanel({
  block,
  history = [],
  onMarkDone,
  onClose,
}: BlockDetailPanelProps) {
  if (!block) {
    return null;
  }

  const { data, schedule } = block;
  const blockHistory = history.filter((h) => h.blockId === block.id);

  const getScheduleInfo = () => {
    if (!schedule) return null;
    switch (schedule.type) {
      case 'fixed':
        return schedule.date
          ? `Vence: ${new Date(schedule.date).toLocaleDateString('es-ES')}`
          : schedule.time
          ? `A las ${schedule.time}`
          : 'Fecha fija';
      case 'interval':
        return schedule.intervalHours
          ? `Cada ${schedule.intervalHours} horas`
          : 'Basado en intervalo';
      case 'weekly':
        return schedule.daysOfWeek?.length
          ? `Semanalmente los ${schedule.daysOfWeek.join(', ')} a las ${schedule.time || 'por definir'}`
          : 'Semanal';
      default:
        return schedule.type;
    }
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
          <h3 className="text-lg font-semibold text-gray-900">{data.title}</h3>
          {data.description && (
            <p className="text-sm text-gray-500 mt-1">{data.description}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <StatusBadge status={data.status} size="md" />
          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
            {block.type}
          </span>
        </div>

        {schedule && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Horario:</span> {getScheduleInfo()}
            </p>
          </div>
        )}

        {data.amount && (
          <div className="p-3 bg-indigo-50 rounded-lg">
            <p className="text-sm text-indigo-700">
              <span className="font-medium">Monto:</span> {data.amount}
              {data.currency && ` ${data.currency}`}
            </p>
          </div>
        )}

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Progreso</h4>
          <ProgressIndicator
            value={data.status === 'done' ? 100 : 0}
            size="md"
            showLabel
          />
        </div>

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