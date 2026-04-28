'use client';

import { Block, History, getOverdueBlocks } from '@/types';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface EntityOverdueWidgetProps {
  blocks: Block[];
  history: History[];
  onClick?: (overdueBlocks: Block[]) => void;
}

export default function EntityOverdueWidget({ blocks, history, onClick }: EntityOverdueWidgetProps) {
  const overdueBlocks = getOverdueBlocks(blocks, history);
  const isEmpty = overdueBlocks.length === 0;

  return (
    <div
      onClick={() => !isEmpty && onClick?.(overdueBlocks)}
      className={`p-4 rounded-xl border transition-all ${
        isEmpty
          ? 'bg-emerald-50 border-emerald-200'
          : 'bg-amber-50 border-amber-200 cursor-pointer hover:bg-amber-100 hover:border-amber-300'
      }`}
    >
      <div className="flex items-center gap-3">
        {isEmpty ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-amber-600" />
        )}
        <div>
          <p className={`text-sm font-semibold ${isEmpty ? 'text-emerald-700' : 'text-amber-700'}`}>
            {isEmpty ? 'Sin tareas vencidas' : `${overdueBlocks.length} tarea${overdueBlocks.length > 1 ? 's' : ''} vencida${overdueBlocks.length > 1 ? 's' : ''}`}
          </p>
          {!isEmpty && (
            <p className="text-xs text-amber-600 mt-0.5">
              Click para ver
            </p>
          )}
        </div>
      </div>
      {!isEmpty && overdueBlocks.length <= 5 && (
        <div className="mt-3 pt-3 border-t border-amber-200 space-y-1">
          {overdueBlocks.slice(0, 5).map(block => (
            <p key={block.id} className="text-xs text-amber-700 truncate">
              • {block.title}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}