'use client';

import { Entity } from '@/types';

interface EntityHeaderProps {
  entity: Entity;
}

export default function EntityHeader({ entity }: EntityHeaderProps) {
  const categoryIcons: Record<string, string> = {
    trip: '✈️',
    medication: '💊',
    finance: '💰',
    home: '🏠',
    restaurant: '🍽️',
  };

  return (
    <div className="p-6 bg-white border-b border-gray-200">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-3xl">
          {categoryIcons[entity.type] || '📁'}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-semibold text-gray-900">{entity.name}</h1>
          <p className="text-sm text-gray-500 mt-1">{entity.description}</p>

          {entity.meta && Object.keys(entity.meta).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {Object.entries(entity.meta).map(([key, value]) => (
                <span
                  key={key}
                  className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded"
                >
                  {key}: {String(value)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}