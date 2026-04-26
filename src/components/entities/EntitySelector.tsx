'use client';

import { Entity } from '@/types';

interface EntitySelectorProps {
  entities: Entity[];
  selectedId?: string | null;
  onSelect: (entity: Entity) => void;
}

export default function EntitySelector({
  entities,
  selectedId,
  onSelect,
}: EntitySelectorProps) {
  const selected = entities.find((e) => e.id === selectedId);

  return (
    <div className="p-4 border-b border-gray-200 bg-gray-100">
      <label className="block text-sm font-bold text-gray-800 mb-2">
        Seleccionar Entidad
      </label>
      <select
        value={selectedId || ''}
        onChange={(e) => {
          const entity = entities.find((en) => en.id === e.target.value);
          if (entity) onSelect(entity);
        }}
        className="w-full px-3 py-2.5 bg-white border-2 border-gray-400 rounded-lg text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      >
        <option value="" disabled>Selecciona una entidad...</option>
        {entities.map((entity) => (
          <option key={entity.id} value={entity.id}>
            {entity.name}
          </option>
        ))}
      </select>

      {selected && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <span className="text-gray-700 font-medium">{entities.length} entidades</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-700 font-medium">{selected.blocks.length} bloques</span>
        </div>
      )}
    </div>
  );
}