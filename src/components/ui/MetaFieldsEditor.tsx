'use client';

import { useState, useEffect, useRef } from 'react';
import { MetaFieldDefinition, MetaFieldType } from '@/types';
import { X, Plus, Check, Trash2, ChevronDown, Calendar, ToggleLeft, ToggleRight, Edit3 } from 'lucide-react';

interface MetaFieldsEditorProps {
  fields?: MetaFieldDefinition[];
  values: Record<string, unknown>;
  onChange: (values: Record<string, unknown>) => void;
  onFieldsChange?: (fields: MetaFieldDefinition[]) => void;
  editable?: boolean;
}

const typeIcons: Record<string, React.ReactNode> = {
  string: <span className="text-xs">Aa</span>,
  number: <span className="text-xs">#</span>,
  boolean: <ToggleLeft className="w-3.5 h-3.5" />,
  date: <Calendar className="w-3.5 h-3.5" />,
  select: <ChevronDown className="w-3.5 h-3.5" />,
};

interface PendingField {
  key: string;
  type: MetaFieldType;
  options?: string[];
}

export default function MetaFieldsEditor({
  fields = [],
  values,
  onChange,
  onFieldsChange,
  editable = true,
}: MetaFieldsEditorProps) {
  const [localValues, setLocalValues] = useState<Record<string, unknown>>(() => values);
  const [localFields, setLocalFields] = useState<MetaFieldDefinition[]>(() => {
    const inferType = (v: unknown): MetaFieldType => {
      if (v === true || v === false) return 'boolean';
      if (typeof v === 'number') return 'number';
      if (typeof v === 'string') {
        const parsed = Date.parse(v);
        if (!isNaN(parsed) && v.includes('-')) return 'date';
      }
      return 'string';
    };
    if (fields.length > 0) return fields;
    if (Object.keys(values).length > 0) {
      return Object.keys(values).map(key => ({
        key,
        type: inferType(values[key]),
      }));
    }
    return [];
  });
  const [showAdd, setShowAdd] = useState(false);
  const [pendingField, setPendingField] = useState<PendingField | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editKeyValue, setEditKeyValue] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newType, setNewType] = useState<MetaFieldType>('string');
  const [newOptions, setNewOptions] = useState('');

  const isInitialized = useRef(false);
  const prevFieldsRef = useRef<MetaFieldDefinition[]>([]);
  useEffect(() => {
    if (isInitialized.current && JSON.stringify(localFields) !== JSON.stringify(prevFieldsRef.current)) {
      prevFieldsRef.current = localFields;
      onFieldsChange?.(localFields);
    }
  }, [localFields]);

  const handleValueChange = (key: string, value: unknown) => {
    const updated = { ...localValues, [key]: value };
    setLocalValues(updated);
    onChange(updated);
  };

  const handleRenameField = (oldKey: string, newKey: string) => {
    if (!newKey.trim() || newKey === oldKey) {
      setEditingKey(null);
      return;
    }

    const value = localValues[oldKey];
    const newFields = localFields.map(f =>
      f.key === oldKey ? { ...f, key: newKey.trim() } : f
    );

    const newValues = { ...localValues };
    delete newValues[oldKey];
    const updated = { ...newValues, [newKey.trim()]: value };

    setLocalFields(newFields);
    setLocalValues(updated);
    onChange(updated);
    onFieldsChange?.(newFields);
    setEditingKey(null);
  };

  const handleRemoveField = (key: string) => {
    const newValues = { ...localValues };
    delete newValues[key];
    const newFields = localFields.filter(f => f.key !== key);
    setLocalValues(newValues);
    setLocalFields(newFields);
    onChange(newValues);
    onFieldsChange?.(newFields);
  };

  const handleStartAddField = () => {
    if (!newKey.trim()) return;

    const key = newKey.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    const options = newType === 'select'
      ? newOptions.split(',').map(s => s.trim()).filter(Boolean)
      : undefined;

    setPendingField({ key, type: newType, options });
  };

  const handleConfirmField = (initialValue: unknown) => {
    if (!pendingField) return;

    const def: MetaFieldDefinition = {
      key: pendingField.key,
      type: pendingField.type,
      options: pendingField.options,
    };

    let normalizedValue: unknown = initialValue;
    if (pendingField.type === 'number') {
      normalizedValue = Number(initialValue) || 0;
    }

    const newFields = [...localFields, def];
    const newValues = { ...localValues, [pendingField.key]: normalizedValue };

    setLocalFields(newFields);
    setLocalValues(newValues);
    onChange(newValues);
    onFieldsChange?.(newFields);

    setNewKey('');
    setNewType('string');
    setNewOptions('');
    setPendingField(null);
    setShowAdd(false);
  };

  const renderPendingInput = () => {
    if (!pendingField) return null;

    const { key, type, options } = pendingField;

    switch (type) {
      case 'string':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Valor para "{key}"
            </label>
            <input
              type="text"
              autoFocus
              onChange={e => handleConfirmField(e.target.value)}
              className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              placeholder="Ingresa el valor"
            />
          </div>
        );

      case 'number':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Valor para "{key}"
            </label>
            <div className="relative">
              <input
                type="number"
                autoFocus
                onChange={e => handleConfirmField(e.target.value)}
                className="w-full px-3 py-2 pr-8 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400"
                placeholder="0"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500">$</span>
            </div>
          </div>
        );

      case 'boolean':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Valor inicial para "{key}"
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleConfirmField(true)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-800 transition-all"
              >
                <ToggleRight className="w-5 h-5" />
                <span className="text-sm font-medium">Sí</span>
              </button>
              <button
                type="button"
                onClick={() => handleConfirmField(false)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-all"
              >
                <ToggleLeft className="w-5 h-5" />
                <span className="text-sm font-medium">No</span>
              </button>
            </div>
          </div>
        );

      case 'date':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Fecha para "{key}"
            </label>
            <input
              type="date"
              autoFocus
              onChange={e => handleConfirmField(e.target.value)}
              className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400"
            />
          </div>
        );

      case 'select':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Selecciona opción para "{key}"
            </label>
            <select
              autoFocus
              onChange={e => handleConfirmField(e.target.value)}
              className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400"
            >
              <option value="">Seleccionar...</option>
              {options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        );

      default:
        return null;
    }
  };

  const renderFieldInput = (def: MetaFieldDefinition) => {
    const value = localValues[def.key];
    const id = `meta-${def.key}`;

    switch (def.type) {
      case 'string':
        return (
          <input
            id={id}
            type="text"
            value={String(value ?? '')}
            onChange={e => handleValueChange(def.key, e.target.value)}
            className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all"
          />
        );

      case 'number':
        return (
          <div className="relative">
            <input
              id={id}
              type="number"
              value={value === undefined || value === '' ? '' : Number(value)}
              onChange={e => handleValueChange(def.key, Number(e.target.value) || 0)}
              className="w-full px-3 py-2 pr-8 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all"
              placeholder="0"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500">$</span>
          </div>
        );

      case 'boolean':
        return (
          <button
            type="button"
            onClick={() => handleValueChange(def.key, !value)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
              value
                ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-800'
                : 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-600'
            }`}
          >
            {value ? (
              <ToggleRight className="w-5 h-5" />
            ) : (
              <ToggleLeft className="w-5 h-5" />
            )}
            <span className="text-sm font-medium">
              {value ? 'Activado' : 'Desactivado'}
            </span>
          </button>
        );

      case 'date':
        return (
          <input
            id={id}
            type="date"
            value={String(value ?? '')}
            onChange={e => handleValueChange(def.key, e.target.value)}
            className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all"
          />
        );

      case 'select':
        return (
          <select
            id={id}
            value={String(value ?? '')}
            onChange={e => handleValueChange(def.key, e.target.value)}
            className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all"
          >
            <option value="">Seleccionar...</option>
            {def.options?.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        );

      default:
        return (
          <input
            type="text"
            value={String(value ?? '')}
            onChange={e => handleValueChange(def.key, e.target.value)}
            className="w-full px-3 py-2 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
          />
        );
    }
  };

  return (
    <div className="space-y-3">
      {localFields.length > 0 ? (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {localFields.map(def => (
            <div key={def.key} className="group flex items-start gap-2 p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 capitalize flex items-center gap-1.5">
                    <span className="p-1 bg-white dark:bg-slate-700 rounded text-indigo-600 dark:text-indigo-400">{typeIcons[def.type]}</span>
                    {def.label || def.key}
                  </label>
                  {editable && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingKey(def.key);
                        setEditKeyValue(def.key);
                      }}
                      className="p-1 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all"
                      title="Editar nombre"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                {editingKey === def.key ? (
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={editKeyValue}
                      onChange={e => setEditKeyValue(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleRenameField(def.key, editKeyValue);
                        if (e.key === 'Escape') setEditingKey(null);
                      }}
                      onBlur={() => handleRenameField(def.key, editKeyValue)}
                      autoFocus
                      className="flex-1 px-2 py-1 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-indigo-300 dark:border-indigo-700 rounded focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameField(def.key, editKeyValue)}
                      className="p-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKey(null)}
                      className="p-1 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-600 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  renderFieldInput(def)
                )}
              </div>
              {editable && editingKey !== def.key && (
                <button
                  type="button"
                  onClick={() => handleRemoveField(def.key)}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  title="Eliminar campo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 text-sm text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
          Sin campos definidos
        </div>
      )}

      {editable && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
          {!showAdd ? (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-all font-medium"
            >
              <Plus className="w-4 h-4" />
              Agregar campo
            </button>
          ) : !pendingField ? (
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg space-y-3 animate-fade-in">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={newKey}
                    onChange={e => setNewKey(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400"
                    placeholder="mi_campo"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Tipo</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as MetaFieldType)}
                    className="w-full px-2 py-1.5 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400"
                  >
                    <option value="string">Texto</option>
                    <option value="number">Número</option>
                    <option value="boolean">Sí/No</option>
                    <option value="date">Fecha</option>
                    <option value="select">Selección</option>
                  </select>
                </div>
              </div>

              {newType === 'select' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Opciones (separadas por coma)</label>
                  <input
                    type="text"
                    value={newOptions}
                    onChange={e => setNewOptions(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400"
                    placeholder="opcion1, opcion2, opcion3"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleStartAddField}
                  disabled={!newKey.trim()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-50 transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  Siguiente
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdd(false);
                    setNewKey('');
                    setNewType('string');
                    setNewOptions('');
                  }}
                  className="px-3 py-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg space-y-3 animate-fade-in">
              {renderPendingInput()}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPendingField(null);
                    setNewKey('');
                    setNewType('string');
                    setNewOptions('');
                  }}
                  className="px-3 py-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}