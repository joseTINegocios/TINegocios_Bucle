'use client';

import { Entity, Block, History, getOverdueBlocks } from '@/types';
import { Plane, Pill, Wallet, Home, UtensilsCrossed, MapPin, Pencil, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface EntityHeaderProps {
  entity: Entity;
  blocks?: Block[];
  history?: History[];
  onEdit?: (entity: Entity) => void;
  onDelete?: (entity: Entity) => void;
  onOverdueClick?: () => void;
}

const categoryIcons: Record<string, { icon: React.ComponentType<{ className?: string; size?: number }>; gradient: string }> = {
  trip: { icon: Plane, gradient: 'from-sky-100 dark:from-sky-900/50 to-blue-100 dark:to-blue-900/50' },
  medication: { icon: Pill, gradient: 'from-rose-100 dark:from-rose-900/50 to-pink-100 dark:to-pink-900/50' },
  finance: { icon: Wallet, gradient: 'from-emerald-100 dark:from-emerald-900/50 to-green-100 dark:to-green-900/50' },
  home: { icon: Home, gradient: 'from-amber-100 dark:from-amber-900/50 to-orange-100 dark:to-orange-900/50' },
  restaurant: { icon: UtensilsCrossed, gradient: 'from-rose-100 dark:from-rose-900/50 to-red-100 dark:to-red-900/50' },
  default: { icon: MapPin, gradient: 'from-indigo-100 dark:from-indigo-900/50 to-purple-100 dark:to-purple-900/50' },
};

export default function EntityHeader({ entity, blocks = [], history = [], onEdit, onDelete, onOverdueClick }: EntityHeaderProps) {
  const config = categoryIcons[entity.type] || categoryIcons.default;
  const IconComponent = config.icon;
  const overdueBlocks = getOverdueBlocks(blocks, history);
  const hasOverdue = overdueBlocks.length > 0;

  return (
    <div className="p-6 bg-gradient-to-r from-white dark:from-slate-800 to-slate-50 dark:to-slate-900 border-b border-slate-100 dark:border-slate-700">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center`}>
            <IconComponent className="w-7 h-7 text-slate-600 dark:text-slate-300" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">{entity.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{entity.type}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {onOverdueClick && (
            <div
              onClick={onOverdueClick}
              className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${
                hasOverdue
                  ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                  : 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700'
              }`}
            >
              <div className="flex items-center gap-2">
                {hasOverdue ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                )}
                <span className={`text-xs font-medium ${hasOverdue ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                  {hasOverdue ? `${overdueBlocks.length} vencida${overdueBlocks.length > 1 ? 's' : ''}` : 'Sin vencidas'}
                </span>
              </div>
            </div>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(entity)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(entity)}
              className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{entity.description}</p>

      {entity.meta && Object.keys(entity.meta).length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {Object.entries(entity.meta).map(([key, value]) => (
            <span
              key={key}
              className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-lg shadow-sm"
            >
              <span className="text-slate-400 dark:text-slate-500">{key}:</span> {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}