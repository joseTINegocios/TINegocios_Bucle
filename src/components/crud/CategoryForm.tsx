'use client';

import { useState } from 'react';
import { Category } from '@/types';
import {
  FolderPlus, Check, Trash2, Save, X
} from 'lucide-react';

const categoryIconOptions = ['✈️', '💊', '💰', '🏠', '🏪', '🚗', '🎓', '🏥', '📱', '💼', '🎮', '📦'];

interface CategoryFormProps {
  category?: Category | null;
  onClose?: () => void;
  onSubmit: (data: { name: string; icon: string }) => void;
  onDelete?: () => void;
}

export default function CategoryForm({ category, onClose, onSubmit, onDelete }: CategoryFormProps) {
  const [name, setName] = useState(category?.name || '');
  const [icon, setIcon] = useState(category?.icon || '📁');

  const isEditing = !!category;

  return (
    <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-lg animate-slide-up">
      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
        <FolderPlus className="w-4 h-4 text-emerald-600" />
        {isEditing ? 'Editar Categoría' : 'Nueva Categoría'}
      </h3>
      <div className="space-y-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          placeholder="Nombre de la categoría"
          autoFocus
        />
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-2">Icono</label>
          <div className="flex flex-wrap gap-2">
            {categoryIconOptions.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIcon(i)}
                className={`w-9 h-9 text-lg rounded-xl transition-all ${
                  icon === i
                    ? 'bg-indigo-100 ring-2 ring-indigo-500 shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200'
                }`}
              >
                {i}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button
            onClick={() => onSubmit({ name, icon })}
            disabled={!name.trim()}
            className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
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
            <button
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}