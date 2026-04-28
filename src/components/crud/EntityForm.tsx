'use client';

import { useState, useEffect } from 'react';
import { Category, Entity, MetaFieldDefinition, getNormalizedMetaValues, inferType } from '@/types';
import MetaFieldsEditor from '@/components/ui/MetaFieldsEditor';
import {
  Layers, Check, Trash2, Save, ChevronDown, ChevronRight
} from 'lucide-react';

interface EntityFormProps {
  entity?: Entity | null;
  categories: Category[];
  onClose?: () => void;
  onSubmit: (data: { categoryId: string; name: string; description: string; type: string; meta: Record<string, unknown> }) => void;
  onDelete?: () => void;
}

export default function EntityForm({ entity, categories, onClose, onSubmit, onDelete }: EntityFormProps) {
  const [categoryId, setCategoryId] = useState(entity?.categoryId || categories[0]?.id || '');
  const [name, setName] = useState(entity?.name || '');
  const [description, setDescription] = useState(entity?.description || '');
  const [entityType, setEntityType] = useState(entity?.type || '');
  const [metaValues, setMetaValues] = useState<Record<string, unknown>>(entity?.meta || {});
  const [metaFields, setMetaFields] = useState<MetaFieldDefinition[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (entity?.meta) {
      const fields = Object.keys(entity.meta).map(key => ({
        key,
        type: inferType(entity.meta[key]),
      }));
      setMetaFields(fields);
    }
  }, [entity]);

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
    <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-lg animate-slide-up">
      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Layers className="w-4 h-4 text-indigo-600" />
        {isEditing ? 'Editar Entidad' : 'Nueva Entidad'}
      </h3>
      <div className="space-y-3">
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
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
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          placeholder="Nombre de la entidad"
          autoFocus
        />
        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
        >
          <option value="">Tipo (opcional)</option>
          {entityTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
          rows={2}
          placeholder="Descripción"
        />

        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-xs text-indigo-600 font-semibold flex items-center gap-1"
        >
          {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          Metadatos ({Object.keys(metaValues).length})
        </button>

        {showAdvanced && (
          <div className="p-3 bg-slate-50 rounded-xl max-h-48 overflow-y-auto">
            <MetaFieldsEditor
              fields={metaFields}
              values={metaValues}
              onChange={setMetaValues}
              onFieldsChange={setMetaFields}
              editable={true}
            />
          </div>
        )}

<div className="flex gap-2 pt-2">
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || !categoryId}
            className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isEditing ? <Save className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            {isEditing ? 'Guardar' : 'Crear'}
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="px-4 py-2.5 bg-red-100 text-red-600 rounded-xl text-sm font-medium hover:bg-red-200 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Eliminar
            </button>
          )}
          {onClose && (
            <button onClick={onClose} className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors">
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}