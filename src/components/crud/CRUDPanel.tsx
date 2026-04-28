'use client';

import { useState, useEffect } from 'react';
import { Category, Entity, Block } from '@/types';
import { categoriesApi } from '@/lib/endpoints/categories';
import { entitiesApi } from '@/lib/endpoints/entities';
import { blocksApi } from '@/lib/endpoints/blocks';
import { transformBlock } from '@/lib/api';
import {
  Plus, X, FolderPlus, Layers, Calendar,
  ChevronDown, ChevronRight, Check, Trash2, Save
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

interface CategoryFormProps {
  category?: Category | null;
  onClose?: () => void;
  onSubmit: (data: { name: string; icon: string }) => void;
  onDelete?: () => void;
}

function CategoryForm({ category, onClose, onSubmit, onDelete }: CategoryFormProps) {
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

interface EntityFormProps {
  entity?: Entity | null;
  categories: Category[];
  onClose?: () => void;
  onSubmit: (data: { categoryId: string; name: string; description: string; type: string; meta: Record<string, unknown> }) => void;
  onDelete?: () => void;
}

function EntityForm({ entity, categories, onClose, onSubmit, onDelete }: EntityFormProps) {
  const [categoryId, setCategoryId] = useState(entity?.categoryId || categories[0]?.id || '');
  const [name, setName] = useState(entity?.name || '');
  const [description, setDescription] = useState(entity?.description || '');
  const [entityType, setEntityType] = useState(entity?.type || '');
  const [meta, setMeta] = useState<Record<string, string>>(entity?.meta as Record<string, string> || {});
  const [newMetaKey, setNewMetaKey] = useState('');
  const [newMetaValue, setNewMetaValue] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const isEditing = !!entity;

  const addMeta = () => {
    if (newMetaKey && newMetaValue) {
      setMeta({ ...meta, [newMetaKey]: newMetaValue });
      setNewMetaKey('');
      setNewMetaValue('');
    }
  };

  const removeMeta = (key: string) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { [key]: _, ...rest } = meta;
    setMeta(rest);
  };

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
          Metadatos ({Object.keys(meta).length})
        </button>

        {showAdvanced && (
          <div className="p-3 bg-slate-50 rounded-xl space-y-2">
            {Object.entries(meta).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2">
                <span className="flex-1 text-xs bg-white px-2 py-1.5 rounded-lg truncate">{key}: {value}</span>
                <button type="button" onClick={() => removeMeta(key)} className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <input type="text" value={newMetaKey} onChange={(e) => setNewMetaKey(e.target.value)} className="flex-1 px-2 py-1.5 border border-slate-200 rounded-lg text-xs" placeholder="campo" />
              <input type="text" value={newMetaValue} onChange={(e) => setNewMetaValue(e.target.value)} className="flex-1 px-2 py-1.5 border border-slate-200 rounded-lg text-xs" placeholder="valor" />
              <button type="button" onClick={addMeta} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold">+</button>
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            onClick={() => onSubmit({ categoryId, name, description, type: entityType, meta })}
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

interface BlockFormProps {
  block?: Block | null;
  entity: Entity;
  onClose?: () => void;
  onSubmit: (updatedBlock?: Block) => void;
  onDelete?: () => void;
}

function BlockForm({ block, entity, onClose, onSubmit, onDelete }: BlockFormProps) {
  const [blockType, setBlockType] = useState(block?.type || 'task');
  const [title, setTitle] = useState(block?.title || '');
  const [description, setDescription] = useState(block?.data?.description as string || '');
  const [extraData, setExtraData] = useState<Record<string, string>>(() => {
    if (!block?.data) return {};
    const filtered = { ...block.data };
    delete filtered.status;
    delete filtered.description;
    return filtered as Record<string, string>;
  });
  const [newDataKey, setNewDataKey] = useState('');
  const [newDataValue, setNewDataValue] = useState('');

  const [scheduleType, setScheduleType] = useState<'fixed' | 'interval' | 'weekly'>(block?.schedule?.type as 'fixed' | 'interval' | 'weekly' || 'fixed');
  const [scheduleDate, setScheduleDate] = useState(() => {
    if (!block?.schedule?.date) return '';
    const d = new Date(block.schedule.date as unknown as string);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [scheduleTime, setScheduleTime] = useState(block?.schedule?.time || '');
  const [scheduleIntervalHours, setScheduleIntervalHours] = useState(block?.schedule?.intervalHours?.toString() || '');
  const [scheduleStartDate, setScheduleStartDate] = useState(() => {
    if (!block?.schedule?.startDate) return '';
    const d = new Date(block.schedule.startDate as unknown as string);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [scheduleStartTime, setScheduleStartTime] = useState(block?.schedule?.time || '');
  const [scheduleDays, setScheduleDays] = useState<string[]>(block?.schedule?.daysOfWeek || []);
  const [scheduleExpanded, setScheduleExpanded] = useState(!!block?.schedule);
  const [workflowSteps, setWorkflowSteps] = useState<{ title: string; description: string }[]>(
    block?.type === 'workflow' && block?.data?.steps 
      ? (block.data.steps as { title: string; description: string }[])
      : [{ title: '', description: '' }]
  );

  const isEditing = !!block;

  const blockTypes = [
    { value: 'task', label: 'Tarea' },
    { value: 'reminder', label: 'Recordatorio' },
    { value: 'payment', label: 'Pago' },
    { value: 'workflow', label: 'Flujo' },
  ];

  const addExtraData = () => {
    if (newDataKey && newDataValue) {
      setExtraData({ ...extraData, [newDataKey]: newDataValue });
      setNewDataKey('');
      setNewDataValue('');
    }
  };

  const removeExtraData = (key: string) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { [key]: _, ...rest } = extraData;
    setExtraData(rest);
  };

  const addWorkflowStep = () => {
    setWorkflowSteps([...workflowSteps, { title: '', description: '' }]);
  };

  const removeWorkflowStep = (index: number) => {
    setWorkflowSteps(workflowSteps.filter((_, i) => i !== index));
  };

  const updateWorkflowStep = (index: number, field: 'title' | 'description', value: string) => {
    const updated = [...workflowSteps];
    updated[index][field] = value;
    setWorkflowSteps(updated);
  };

  const buildSchedule = () => {
    if (!scheduleExpanded) return undefined;
    return {
      type: scheduleType,
      date: scheduleType === 'fixed' && scheduleDate
        ? new Date(scheduleDate + (scheduleTime ? 'T' + scheduleTime : ''))
        : undefined,
      time: scheduleType !== 'fixed' ? scheduleTime || undefined : undefined,
      intervalHours: scheduleType === 'interval' && scheduleIntervalHours
        ? parseInt(scheduleIntervalHours)
        : undefined,
      startDate: scheduleType === 'interval' && (scheduleStartDate || scheduleStartTime)
        ? new Date((scheduleStartDate || new Date().toISOString().split('T')[0]) + (scheduleStartTime ? 'T' + scheduleStartTime : ''))
        : undefined,
daysOfWeek: scheduleType === 'weekly' && scheduleDays.length > 0
        ? scheduleDays
        : undefined,
    };
  };

const handleSubmit = async () => {
    if (!title.trim()) return;

    const entityId = entity.id;

    if (blockType === 'workflow') {
      if (workflowSteps.some(s => !s.title.trim())) return;

      if (isEditing && block) {
        const blockId = block.id;
        const updated = await blocksApi.update(blockId, {
          title: title.trim(),
          status: block.status || 'pending',
          type: 'workflow',
          data: {
            description: description.trim(),
            steps: workflowSteps,
          },
          schedule: buildSchedule(),
        });
        onSubmit?.(transformBlock(updated));
      } else {
        const workflowBlock = await blocksApi.create({
          entityId,
          title: title.trim(),
          status: 'pending',
          type: 'workflow',
          data: {
            description: description.trim(),
          },
          schedule: buildSchedule(),
          parentBlockId: null,
        });

        if (!workflowBlock) return;

        onSubmit?.();

        for (const step of workflowSteps) {
          await blocksApi.create({
            entityId,
            title: step.title.trim(),
            type: 'step',
            data: {
              description: step.description.trim(),
              status: 'pending',
            },
            schedule: buildSchedule(),
            parentBlockId: workflowBlock._id,
          });
        }
      }
    } else {
      const filteredExtraData: Record<string, string> = {};
      Object.entries(extraData).forEach(([k, v]) => {
        if (k && v !== undefined && v !== null && v !== '') {
          filteredExtraData[k] = v;
        }
      });
      const blockPayload = {
        description: description.trim(),
        ...filteredExtraData,
      };

      if (isEditing && block) {
        const blockId = block.id;
        
        if (!blockId || blockId === '') return;
        
        const updated = await blocksApi.update(blockId, {
          title: title.trim(),
          status: (block?.status) || 'pending',
          type: blockType,
          data: blockPayload,
          schedule: buildSchedule(),
        });
        onSubmit?.(transformBlock(updated));
      } else {
        await blocksApi.create({
          entityId: entity.id,
          title: title.trim(),
          status: 'pending',
          type: blockType,
          data: blockPayload,
          schedule: buildSchedule(),
        });
        onSubmit?.();
      }
    }
  };

  return (
    <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-lg animate-slide-up max-h-[80vh] overflow-y-auto">
      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-orange-600" />
        {isEditing ? 'Editar Bloque' : 'Nuevo Bloque'}
      </h3>
      <div className="space-y-3">
        <select
          value={blockType}
          onChange={(e) => setBlockType(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
        >
          {blockTypes.map((type) => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          placeholder="Título *"
          autoFocus
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
          rows={2}
          placeholder="Descripción"
        />

        {blockType === 'workflow' && (
          <div className="p-3 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-purple-700">Pasos del Flujo</span>
              <button type="button" onClick={addWorkflowStep} className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-bold flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" />
                Paso
              </button>
            </div>
            {workflowSteps.map((step, index) => (
              <div key={index} className="mb-3 p-3 bg-white rounded-xl border border-purple-100 last:mb-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  {index < workflowSteps.length - 1 && (
                    <span className="text-xs text-slate-400 ml-auto">→ siguiente</span>
                  )}
                  {workflowSteps.length > 1 && (
                    <button type="button" onClick={() => removeWorkflowStep(index)} className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg ml-auto">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => updateWorkflowStep(index, 'title', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs mb-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  placeholder={`Título paso ${index + 1} *`}
                />
                <textarea
                  value={step.description}
                  onChange={(e) => updateWorkflowStep(index, 'description', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  rows={1}
                  placeholder="Descripción (opcional)"
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setScheduleExpanded(!scheduleExpanded)}
          className={`text-xs font-semibold flex items-center gap-1.5 ${scheduleExpanded ? 'text-emerald-600' : 'text-indigo-600'}`}
        >
          {scheduleExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          Programación: {scheduleExpanded ? 'ACTIVA' : 'No asignada'}
        </button>

        {scheduleExpanded && (
          <div className="p-3 bg-slate-50 rounded-xl space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={scheduleExpanded}
                onChange={(e) => setScheduleExpanded(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-xs font-medium text-slate-600">Activar programación</span>
            </label>

            {scheduleExpanded && (
              <>
                <select
                  value={scheduleType}
                  onChange={(e) => setScheduleType(e.target.value as 'fixed' | 'interval' | 'weekly')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="fixed">Una fecha específica</option>
                  <option value="interval">Cada X horas</option>
                  <option value="weekly">Días de la semana</option>
                </select>

                {scheduleType === 'fixed' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-xs" />
                    <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-xs" />
                  </div>
                )}

                {scheduleType === 'interval' && (
                  <div className="space-y-2">
                    <input type="number" value={scheduleIntervalHours} onChange={(e) => setScheduleIntervalHours(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs" placeholder="Horas entre ejecuciones" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="date" value={scheduleStartDate} onChange={(e) => setScheduleStartDate(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-xs" />
                      <input type="time" value={scheduleStartTime} onChange={(e) => setScheduleStartTime(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg text-xs" />
                    </div>
                    {scheduleIntervalHours && (
                      <p className="text-xs text-slate-500">
                        Cada {scheduleIntervalHours} horas
                      </p>
                    )}
                  </div>
                )}

                {scheduleType === 'weekly' && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day, i) => {
                        const dayKey = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'][i];
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => setScheduleDays(scheduleDays.includes(dayKey) ? scheduleDays.filter(d => d !== dayKey) : [...scheduleDays, dayKey])}
                            className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                              scheduleDays.includes(dayKey)
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                    <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs" />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {blockType !== 'workflow' && (
          <>
            {Object.keys(extraData).length > 0 && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-xs font-semibold text-emerald-700 mb-2">Campos extra:</p>
                {Object.entries(extraData).map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2 mb-1.5 last:mb-0">
                    <span className="text-emerald-600 font-medium text-xs">{key}:</span>
                    <span className="text-emerald-800 text-xs flex-1">{value}</span>
                    <button type="button" onClick={() => removeExtraData(key)} className="p-1 text-red-400 hover:text-red-600">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-xl">
              <p className="text-xs font-medium text-slate-600 mb-2">Agregar campo extra:</p>
              <div className="flex gap-2">
                <input type="text" value={newDataKey} onChange={(e) => setNewDataKey(e.target.value)} className="flex-1 px-2 py-1.5 border border-slate-200 rounded-lg text-xs" placeholder="clave" />
                <input type="text" value={newDataValue} onChange={(e) => setNewDataValue(e.target.value)} className="flex-1 px-2 py-1.5 border border-slate-200 rounded-lg text-xs" placeholder="valor" />
                <button type="button" onClick={addExtraData} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold">+</button>
              </div>
            </div>
          </>
        )}

        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSubmit}
            disabled={blockType === 'workflow' ? workflowSteps.some(s => !s.title.trim()) : !title.trim()}
            className="flex-1 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 shadow-lg shadow-orange-200"
          >
            {isEditing ? <Save className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            {isEditing ? 'Guardar' : 'Crear bloque'}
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