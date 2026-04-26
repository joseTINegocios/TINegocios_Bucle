'use client';

import { useState, useEffect } from 'react';
import { Category, Entity } from '@/types';

interface EntitySelectorProps {
  categories: Category[];
  entities: Entity[];
  selectedEntityId?: string | null;
  onSelect: (entity: Entity) => void;
}

export default function EntitySelector({
  categories,
  entities,
  selectedEntityId,
  onSelect,
}: EntitySelectorProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedEntityId) {
      const entity = entities.find((e) => e.id === selectedEntityId);
      if (entity) {
        setSelectedCategoryId(entity.categoryId);
      }
    }
  }, [selectedEntityId, entities]);

  const filteredEntities = selectedCategoryId
    ? entities.filter((e) => e.categoryId === selectedCategoryId)
    : [];

  const selectedEntity = entities.find((e) => e.id === selectedEntityId);

  return (
    <div className="p-4 border-b border-gray-200 bg-gray-100">
      <label className="block text-sm font-bold text-gray-800 mb-2">
        Seleccionar Categoría
      </label>
      <select
        value={selectedCategoryId || ''}
        onChange={(e) => {
          setSelectedCategoryId(e.target.value || null);
        }}
        className="w-full px-3 py-2.5 mb-3 bg-white border-2 border-gray-400 rounded-lg text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      >
        <option value="">Selecciona una categoría...</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.icon} {cat.name}
          </option>
        ))}
      </select>

      {selectedCategoryId && (
        <>
          <label className="block text-sm font-bold text-gray-800 mb-2">
            Seleccionar Entidad
          </label>
          <select
            value={selectedEntityId || ''}
            onChange={(e) => {
              const entity = entities.find((en) => en.id === e.target.value);
              if (entity) onSelect(entity);
            }}
            className="w-full px-3 py-2.5 bg-white border-2 border-gray-400 rounded-lg text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Selecciona una entidad...</option>
            {filteredEntities.map((entity) => (
              <option key={entity.id} value={entity.id}>
                {entity.name}
              </option>
            ))}
          </select>
        </>
      )}

      {selectedEntity && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <span className="text-gray-700 font-medium">{filteredEntities.length} entidades</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-700 font-medium">{selectedEntity.blocks.length} bloques</span>
        </div>
      )}
    </div>
  );
}