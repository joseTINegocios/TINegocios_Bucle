'use client';

import { useState, useRef } from 'react';
import { Category, Entity } from '@/types';
import { ChevronDown, ChevronRight, Pencil } from 'lucide-react';

interface EntitySelectorProps {
  categories: Category[];
  entities: Entity[];
  selectedEntityId?: string | null;
  selectedCategoryId?: string | null;
  onEntitySelect?: (entityId: string) => void;
  onCategorySelect?: (categoryId: string) => void;
  onCategoryEdit?: (category: Category) => void;
}

export default function EntitySelector({
  categories,
  entities,
  selectedEntityId,
  selectedCategoryId,
  onEntitySelect,
  onCategorySelect,
  onCategoryEdit,
}: EntitySelectorProps) {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [entityOpen, setEntityOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);
  const entityRef = useRef<HTMLDivElement>(null);

  const filteredEntities = selectedCategoryId
    ? entities.filter((e) => e.categoryId === selectedCategoryId)
    : entities;

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);
  const activeEntity = entities.find((e) => e.id === selectedEntityId);

  return (
    <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
      <div className="flex items-center gap-3">
        <div className="flex-1 grid grid-cols-2 gap-3">
          <div ref={categoryRef} className="relative">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
              Categoría
            </label>
            <button
              type="button"
              onClick={() => {
                setCategoryOpen(!categoryOpen);
                setEntityOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:border-indigo-300 transition-colors"
            >
              <span className="truncate flex items-center gap-2">
                {selectedCategory ? (
                  <>
                    <span>{selectedCategory.icon}</span>
                    <span className="text-slate-700">{selectedCategory.name}</span>
                  </>
                ) : (
                  <span className="text-slate-400">Seleccionar</span>
                )}
              </span>
              {categoryOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
            </button>
            {categoryOpen && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className={`flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50 ${
                      selectedCategoryId === cat.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryOpen(false);
                        onCategorySelect?.(cat.id);
                      }}
                      className="flex-1 flex items-center gap-2 text-left"
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                    {onCategoryEdit && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCategoryOpen(false);
                          onCategoryEdit(cat);
                        }}
                        className="p-1 text-slate-400 hover:text-indigo-600"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div ref={entityRef} className="relative">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
              Entidad
            </label>
            <button
              type="button"
              onClick={() => {
                setEntityOpen(!entityOpen);
                setCategoryOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:border-indigo-300 transition-colors"
            >
              <span className="truncate flex items-center gap-2">
                {activeEntity ? (
                  <>
                    <span className="truncate">{activeEntity.name}</span>
                  </>
                ) : (
                  <span className="text-slate-400">Seleccionar</span>
                )}
              </span>
              {entityOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
              )}
            </button>
            {entityOpen && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {filteredEntities.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-slate-400">
                    No hay entidades
                  </div>
                ) : (
                  filteredEntities.map((entity) => (
                    <button
                      key={entity.id}
                      type="button"
                      onClick={() => {
                        setEntityOpen(false);
                        onEntitySelect?.(entity.id);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 ${
                        selectedEntityId === entity.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'
                      }`}
                    >
                      <span className="truncate">{entity.name}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      {activeEntity && (
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <span>{activeEntity.blocks.length} bloques</span>
        </div>
      )}
    </div>
  );
}