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
  const isInitialized = useRef(false);
  const [localValues, setLocalValues] = useState<Record<string, unknown>>({});
  const [localFields, setLocalFields] = useState<MetaFieldDefinition[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [pendingField, setPendingField] = useState<PendingField | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editKeyValue, setEditKeyValue] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newType, setNewType] = useState<MetaFieldType>('string');
  const [newOptions, setNewOptions] = useState('');

  const inferType = (value: unknown): MetaFieldType => {
    if (value === true || value === false) return 'boolean';
    if (typeof value === 'number') return 'number';
    if (typeof value === 'string') {
      const parsed = Date.parse(value as string);
      if (!isNaN(parsed) && (value as string).includes('-')) return 'date';
    }
    return 'string';
  };

  useEffect(() => {
    if (!isInitialized.current) {
      setLocalValues(values);
      let initialFields = fields;
      if (fields.length === 0 && Object.keys(values).length > 0) {
        initialFields = Object.keys(values).map(key => ({
          key,
          type: inferType(values[key]),
        }));
        setLocalFields(initialFields);
      } else if (fields.length > 0) {
        setLocalFields(fields);
      }
      isInitialized.current = true;
    }
  }, []);

  useEffect(() => {
    if (isInitialized.current && fields.length > 0) {
      setLocalFields(fields);
    }
  }, [fields]);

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
            <label className="block text-xs font-medium text-slate-500">
              Valor para &quot;{key}&quot;
            </label>
            <input
              type="text"
              autoFocus
              onChange={e => handleConfirmField(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Ingresa el valor"
            />
          </div>
        );

      case 'number':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500">
              Valor para &quot;{key}&quot;
            </label>
            <div className="relative">
              <input
                type="number"
                autoFocus
                onChange={e => handleConfirmField(e.target.value)}
                className="w-full px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="0"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">$</span>
            </div>
          </div>
        );

      case 'boolean':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500">
              Valor inicial para &quot;{key}&quot;
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleConfirmField(true)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-all"
              >
                <ToggleRight className="w-5 h-5" />
                <span className="text-sm font-medium">Sí</span>
              </button>
              <button
                type="button"
                onClick={() => handleConfirmField(false)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-100 transition-all"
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
            <label className="block text-xs font-medium text-slate-500">
              Fecha para &quot;{key}&quot;
            </label>
            <input
              type="date"
              autoFocus
              onChange={e => handleConfirmField(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        );

      case 'select':
        return (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500">
              Selecciona opción para &quot;{key}&quot;
            </label>
            <select
              autoFocus
              onChange={e => handleConfirmField(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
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
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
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
              className="w-full px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              placeholder="0"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">$</span>
          </div>
        );

      case 'boolean':
        return (
          <button
            type="button"
            onClick={() => handleValueChange(def.key, !value)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
              value
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-500'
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
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
        );

      case 'select':
        return (
          <select
            id={id}
            value={String(value ?? '')}
            onChange={e => handleValueChange(def.key, e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white"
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
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        );
    }
  };

  return (
    <div className="space-y-3">
      {localFields.length > 0 ? (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {localFields.map(def => (
            <div key={def.key} className="group flex items-start gap-2 p-2 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  <label className="block text-xs font-medium text-slate-500 capitalize flex items-center gap-1.5">
                    <span className="p-1 bg-white rounded text-indigo-600">{typeIcons[def.type]}</span>
                    {def.label || def.key}
                  </label>
                  {editable && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingKey(def.key);
                        setEditKeyValue(def.key);
                      }}
                      className="p-1 text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-all"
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
                      className="flex-1 px-2 py-1 text-sm border border-indigo-300 rounded focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameField(def.key, editKeyValue)}
                      className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKey(null)}
                      className="p-1 text-slate-400 hover:bg-slate-100 rounded"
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
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  title="Eliminar campo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 text-sm text-slate-400 bg-slate-50 rounded-lg">
          Sin campos definidos
        </div>
      )}

      {editable && (
        <div className="pt-2 border-t border-slate-100">
          {!showAdd ? (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all font-medium"
            >
              <Plus className="w-4 h-4" />
              Agregar campo
            </button>
          ) : !pendingField ? (
            <div className="p-3 bg-indigo-50 rounded-lg space-y-3 animate-fade-in">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={newKey}
                    onChange={e => setNewKey(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="mi_campo"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Tipo</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as MetaFieldType)}
                    className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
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
                  <label className="block text-xs font-medium text-slate-500 mb-1">Opciones (separadas por coma)</label>
                  <input
                    type="text"
                    value={newOptions}
                    onChange={e => setNewOptions(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="opcion1, opcion2, opcion3"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleStartAddField}
                  disabled={!newKey.trim()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-all"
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
                  className="px-3 py-1.5 text-sm text-slate-500 hover:text-slate-700 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-indigo-50 rounded-lg space-y-3 animate-fade-in">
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
                  className="px-3 py-1.5 text-sm text-slate-500 hover:text-slate-700 transition-all"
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