'use client';

import { useState, useEffect } from 'react';
import { Category, Entity, Block } from '@/types';
import { categoriesApi } from '@/lib/endpoints/categories';
import { entitiesApi } from '@/lib/endpoints/entities';
import { blocksApi } from '@/lib/endpoints/blocks';
import { transformBlock } from '@/lib/api';
import CategoryForm from './CategoryForm';
import EntityForm from './EntityForm';
import BlockForm from './BlockForm';
import {
  Plus, X, FolderPlus, Layers, Check, Trash2
} from 'lucide-react';

const categoryIconOptions = ['✈️', '💊', '💰', '🏠', '🏪', '🚗', '🎓', '🏥', '📱', '💼', '🎮', '📦'];

interface CRUDPanelProps {
  categories: Category[];
  selectedEntity?: Entity | null;
  entityToEdit?: Entity | null;
  categoryToEdit?: Category | null;
  editingBlock?: Block | null;
  onEntityCreated?: (entity: Entity) => void;
  onEntityUpdated?: (entity: Entity) => void;
  onEntityDeleted?: (entityId: string) => void;
  onBlockCreated?: () => void;
  onBlockUpdated?: (block: Block) => void;
  onBlockDeleted?: (blockId: string) => void;
  onCategoryCreated?: (category: Category) => void;
  onCategoryUpdated?: (category: Category) => void;
  onCategoryDeleted?: (categoryId: string) => void;
  onEditModeClose?: () => void;
}

export default function CRUDPanel({
  categories,
  selectedEntity,
  entityToEdit,
  categoryToEdit,
  editingBlock: initialEditingBlock,
  onEntityCreated,
  onEntityUpdated,
  onEntityDeleted,
  onBlockCreated,
  onBlockUpdated,
  onBlockDeleted,
  onCategoryCreated,
  onCategoryUpdated,
  onCategoryDeleted,
  onEditModeClose,
}: CRUDPanelProps) {
  const [activeTab, setActiveTab] = useState<'category' | 'entity' | 'block' | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingEntity, setEditingEntity] = useState<Entity | null>(null);
  const [localEditingBlock, setLocalEditingBlock] = useState<Block | null>(null);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  
  const blockToEdit = initialEditingBlock ?? localEditingBlock;
  const isBlockTabActive = activeTab === 'block' || !!initialEditingBlock;
  const [newCategories, setNewCategories] = useState<Category[]>([]);

  const currentEntity = selectedEntity ?? entityToEdit;
  const currentCategory = categoryToEdit;

  useEffect(() => {
    if (entityToEdit) {
      setEditingEntity(entityToEdit);
      setActiveTab('entity');
    }
  }, [entityToEdit]);

  useEffect(() => {
    if (categoryToEdit) {
      setEditingCategory(categoryToEdit);
      setActiveTab('category');
    }
  }, [categoryToEdit]);

  const allCategories = [...categories, ...newCategories.filter(nc => !categories.some(c => c.id === nc.id))];

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const closePanel = () => {
    setActiveTab(null);
    setEditingCategory(null);
    setEditingEntity(null);
    setLocalEditingBlock(null);
    onEditModeClose?.();
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const startEditCategory = (category: Category) => {
    setEditingCategory(category);
    setActiveTab('category');
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const startEditEntity = (entity: Entity) => {
    setEditingEntity(entity);
    setActiveTab('entity');
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const startEditBlock = (block: Block) => {
    setLocalEditingBlock(block);
    setActiveTab('block');
  };

  return (
    <div className="p-2 relative">
      {activeTab && (
        <button
          onClick={closePanel}
          className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {!activeTab && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('entity')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
          >
            <Plus className="w-4 h-4" />
            Entidad
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('category')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all"
          >
            <FolderPlus className="w-4 h-4" />
            Categoría
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('block')}
            disabled={!currentEntity}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none shadow-lg shadow-orange-200 transition-all"
          >
            <Layers className="w-4 h-4" />
            Bloque
          </button>
        </div>
      )}

      {message && (
        <div className={`p-3 mb-3 rounded-xl text-sm font-medium animate-fade-in flex items-center gap-2 ${
          message.type === 'success'
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          <Check className={`w-4 h-4 ${message.type === 'success' ? '' : 'hidden'}`} />
          {message.text}
        </div>
      )}

      {activeTab === 'category' && (
        <CategoryForm
          category={editingCategory}
          onClose={closePanel}
          onSubmit={async (data) => {
            try {
              if (editingCategory) {
                const updated = await categoriesApi.update(editingCategory.id, data);
                showMessage('success', `"${updated.name}" actualizada`);
                onCategoryUpdated?.({ id: updated._id, name: updated.name, icon: updated.icon });
              } else {
                const created = await categoriesApi.create(data);
                const new_cat = { id: created._id, name: created.name, icon: created.icon };
                setNewCategories([...newCategories, new_cat]);
                showMessage('success', `"${created.name}" creada`);
                onCategoryCreated?.(new_cat);
              }
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          }}
          onDelete={editingCategory ? async () => {
            try {
              await categoriesApi.delete(editingCategory.id);
              showMessage('success', 'Categoría eliminada');
              onCategoryDeleted?.(editingCategory.id);
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          } : undefined}
        />
      )}

      {activeTab === 'entity' && (
        <EntityForm
          entity={editingEntity}
          categories={allCategories}
          onClose={closePanel}
          onSubmit={async (data) => {
            try {
              if (editingEntity) {
                const updated = await entitiesApi.update(editingEntity.id, data);
                const entity: Entity = {
                  id: updated._id,
                  categoryId: updated.categoryId,
                  name: updated.name,
                  description: updated.description,
                  type: updated.type,
                  meta: updated.meta,
                  blocks: editingEntity.blocks,
                };
                showMessage('success', `"${updated.name}" actualizada`);
                onEntityUpdated?.(entity);
              } else {
                const created = await entitiesApi.create(data);
                const entity = {
                  id: created._id,
                  categoryId: created.categoryId,
                  name: created.name,
                  description: created.description,
                  type: created.type,
                  meta: created.meta,
                  blocks: [],
                };
                showMessage('success', `"${created.name}" creada`);
                onEntityCreated?.(entity);
              }
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          }}
          onDelete={editingEntity ? async () => {
            try {
              await entitiesApi.delete(editingEntity.id);
              showMessage('success', 'Entidad eliminada');
              onEntityDeleted?.(editingEntity.id);
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          } : undefined}
        />
      )}

      {isBlockTabActive && currentEntity && (
        <BlockForm
          block={blockToEdit}
          entity={currentEntity}
          onClose={closePanel}
          onSubmit={async (updatedBlock) => {
            if (blockToEdit) {
              showMessage('success', 'Bloque actualizado');
              onBlockUpdated?.(updatedBlock || blockToEdit);
              closePanel();
            } else {
              showMessage('success', 'Bloque creado');
              onBlockCreated?.();
              closePanel();
            }
          }}
          onDelete={blockToEdit ? async () => {
            try {
              const blockId = blockToEdit.id;
              if (!blockId || blockId === '') {
                showMessage('error', 'ID de bloque inválida');
                return;
              }
              await blocksApi.delete(blockId);
              showMessage('success', 'Bloque eliminado');
              onBlockDeleted?.(blockId);
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          } : undefined}
        />
      )}
</div>
  );
}