'use client';

import { useState, useMemo } from 'react';
import { Category, Entity, getNormalizedMetaValues, inferType } from '@/types';
import MetaFieldsEditor from '@/components/ui/MetaFieldsEditor';
import { Layers, Check, X } from 'lucide-react';

interface EntityFormProps {
  entity?: Entity | null;
  categories: Category[];
  onClose: () => void;
  onSubmit: (data: { categoryId: string; name: string; description: string; type: string; meta: Record<string, unknown> }) => void;
}

export default function EntityForm({ entity, categories, onClose, onSubmit }: EntityFormProps) {
  const [categoryId, setCategoryId] = useState(entity?.categoryId || categories[0]?.id || '');
  const [name, setName] = useState(entity?.name || '');
  const [description, setDescription] = useState(entity?.description || '');
  const [entityType, setEntityType] = useState(entity?.type || '');
  const [metaValues, setMetaValues] = useState<Record<string, unknown>>(entity?.meta || {});
  const [showAdvanced, setShowAdvanced] = useState(false);

  const metaFields = useMemo(() => {
    return Object.keys(metaValues).map(key => ({
      key,
      type: inferType(metaValues[key]),
    }));
  }, [metaValues]);

  const handleSubmit = () => {
    const fields = metaFields.length > 0
      ? metaFields
      : Object.keys(metaValues).map(key => ({ key, type: inferType(metaValues[key]) }));
    const normalizedMeta = getNormalizedMetaValues(fields, metaValues);
    onSubmit({ categoryId, name, description, type: entityType, meta: normalizedMeta });
  };

  const isEditing = !!entity;
  const entityTypes = ['trip', 'medication', 'finance', 'home', 'restaurant'];

  return (
    <div className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg animate-slide-up">
      <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
        <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        {isEditing ? 'Editar Entidad' : 'Nueva Entidad'}
      </h3>
      <div className="space-y-3">
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
        >
          <option value="">Selecciona una categoría</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
          ))}
        </select>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          placeholder="Nombre de la entidad"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          placeholder="Descripción (opcional)"
        />
        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
        >
          <option value="">Selecciona un tipo</option>
          {entityTypes.map((type) => (
            <option key={type} value={type} className="capitalize">{type}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
        >
          {showAdvanced ? 'Ocultar' : 'Mostrar'} campos avanzados
        </button>

        {showAdvanced && (
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl max-h-48 overflow-y-auto">
            <MetaFieldsEditor
              fields={metaFields}
              values={metaValues}
              onChange={setMetaValues}
              editable={true}
            />
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-4">
        <button
          type="button"
          onClick={handleSubmit}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium text-sm hover:bg-indigo-700 transition-colors"
        >
          <Check className="w-4 h-4" />
          {isEditing ? 'Guardar' : 'Crear'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}