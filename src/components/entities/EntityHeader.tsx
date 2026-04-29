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
  trip: { icon: Plane, gradient: 'from-sky-100 to-blue-100' },
  medication: { icon: Pill, gradient: 'from-rose-100 to-pink-100' },
  finance: { icon: Wallet, gradient: 'from-emerald-100 to-green-100' },
  home: { icon: Home, gradient: 'from-amber-100 to-orange-100' },
  restaurant: { icon: UtensilsCrossed, gradient: 'from-rose-100 to-red-100' },
  default: { icon: MapPin, gradient: 'from-indigo-100 to-purple-100' },
};

export default function EntityHeader({ entity, blocks = [], history = [], onEdit, onDelete, onOverdueClick }: EntityHeaderProps) {
  const config = categoryIcons[entity.type] || categoryIcons.default;
  const IconComponent = config.icon;
  const overdueBlocks = getOverdueBlocks(blocks, history);
  const hasOverdue = overdueBlocks.length > 0;

  return (
    <div className="p-6 bg-gradient-to-r from-white to-slate-50 border-b border-slate-100">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center`}>
            <IconComponent className="w-7 h-7 text-slate-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{entity.name}</h2>
            <p className="text-sm text-slate-500">{entity.type}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {onOverdueClick && (
            <div 
              onClick={onOverdueClick}
              className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${
                hasOverdue 
                  ? 'bg-amber-50 border-amber-200 hover:bg-amber-100' 
                  : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {hasOverdue ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
                <span className={`text-xs font-medium ${hasOverdue ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {hasOverdue ? `${overdueBlocks.length} vencida${overdueBlocks.length > 1 ? 's' : ''}` : 'Sin vencidas'}
                </span>
              </div>
            </div>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(entity)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(entity)}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      <p className="text-sm text-slate-500 mt-1 leading-relaxed">{entity.description}</p>

      {entity.meta && Object.keys(entity.meta).length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {Object.entries(entity.meta).map(([key, value]) => (
            <span
              key={key}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-600 rounded-lg shadow-sm"
            >
              <span className="text-slate-400">{key}:</span> {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}