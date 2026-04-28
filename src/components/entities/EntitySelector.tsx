'use client';

import { useState, useEffect, useRef } from 'react';
import { Category, Entity } from '@/types';
import { ChevronDown, FolderOpen, Layers, Pencil, Trash2 } from 'lucide-react';

interface EntitySelectorProps {
  categories: Category[];
  entities: Entity[];
  selectedEntityId?: string | null;
  onSelect: (entity: Entity) => void;
  onCategoryEdit?: (category: Category) => void;
  onCategoryDelete?: (category: Category) => void;
}

export default function EntitySelector({
  categories,
  entities,
  selectedEntityId,
  onSelect,
  onCategoryEdit,
  onCategoryDelete,
}: EntitySelectorProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [entityOpen, setEntityOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);
  const entityRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const entity = entities.find((e) => e.id === selectedEntityId);
    if (entity && entity.categoryId !== selectedCategoryId) {
      setSelectedCategoryId(entity.categoryId);
    }
  }, [selectedEntityId, entities]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setCategoryOpen(false);
      }
      if (entityRef.current && !entityRef.current.contains(event.target as Node)) {
        setEntityOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredEntities = selectedCategoryId
    ? entities.filter((e) => e.categoryId === selectedCategoryId)
    : [];

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);
  const selectedEntity = entities.find((e) => e.id === selectedEntityId);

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
              className="w-full flex items-center justify-between px-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:border-indigo-300 hover:shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <span className="flex items-center gap-2">
                {selectedCategory ? (
                  <>
                    <span>{selectedCategory.icon}</span>
                    <span className="truncate">{selectedCategory.name}</span>
                  </>
                ) : (
                  <span className="text-slate-400">Seleccionar...</span>
                )}
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${categoryOpen ? 'rotate-180' : ''}`} />
            </button>

            {categoryOpen && (
              <div className="absolute z-50 mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden animate-fade-in">
                <div className="py-1 max-h-60 overflow-auto">
                  {categories.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-slate-400 text-center">Sin categorías</div>
                  ) : (
                    categories.map((cat) => (
                      <div
                        key={cat.id}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sm ${
                          selectedCategoryId === cat.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-indigo-50'
                        }`}
                      >
                        <div
                          onClick={() => {
                            setSelectedCategoryId(cat.id);
                            setCategoryOpen(false);
                          }}
                          className="flex items-center gap-3 flex-1 cursor-pointer"
                        >
                          <span className="text-lg">{cat.icon}</span>
                          <span className="font-medium">{cat.name}</span>
                        </div>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          {onCategoryEdit && (
                            <button
                              onClick={() => {
                                onCategoryEdit(cat);
                                setCategoryOpen(false);
                              }}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {onCategoryDelete && (
                            <button
                              onClick={() => {
                                onCategoryDelete(cat);
                                setCategoryOpen(false);
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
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
              disabled={!selectedCategoryId}
              className={`w-full flex items-center justify-between px-4 py-2.5 border-2 rounded-xl text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                !selectedCategoryId
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:shadow-sm focus:border-indigo-500'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                {selectedEntity ? (
                  <>
                    <Layers className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                    <span className="truncate">{selectedEntity.name}</span>
                  </>
                ) : (
                  <span className={!selectedCategoryId ? 'text-slate-300' : 'text-slate-400'}>
                    {selectedCategoryId ? 'Seleccionar...' : 'Primero elige categoría'}
                  </span>
                )}
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${entityOpen ? 'rotate-180' : ''}`} />
            </button>

            {entityOpen && selectedCategoryId && (
              <div className="absolute z-50 mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden animate-fade-in">
                <div className="py-1 max-h-60 overflow-auto">
                  {filteredEntities.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-slate-400 text-center">Sin entidades</div>
                  ) : (
                    filteredEntities.map((entity) => (
                      <button
                        key={entity.id}
                        onClick={() => {
                          onSelect(entity);
                          setEntityOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left hover:bg-indigo-50 transition-colors ${
                          selectedEntityId === entity.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'
                        }`}
                      >
                        <Layers className="w-4 h-4 text-slate-400" />
                        <span className="font-medium">{entity.name}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedEntity && (
        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-lg">
            <FolderOpen className="w-3.5 h-3.5" />
            {filteredEntities.length} entidades
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-medium">
            <Layers className="w-3.5 h-3.5" />
            {selectedEntity.blocks.length} bloques
          </span>
        </div>
      )}
    </div>
  );
}