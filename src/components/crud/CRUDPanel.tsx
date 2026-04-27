'use client';

import { useState, useEffect } from 'react';
import { Category, Entity, Block } from '@/types';
import { api, transformBlock } from '@/lib/api';

interface CRUDPanelProps {
  categories: Category[];
  entities: Entity[];
  selectedEntity?: Entity | null;
  onEntityCreated?: (entity: Entity) => void;
  onBlockCreated?: (block: Block) => void;
}

export default function CRUDPanel({
  categories,
  entities,
  selectedEntity,
  onEntityCreated,
  onBlockCreated,
}: CRUDPanelProps) {
  const [activeTab, setActiveTab] = useState<'category' | 'entity' | 'block' | null>(null);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [localCategories, setLocalCategories] = useState<Category[]>(categories);

  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const closePanel = () => {
    setActiveTab(null);
  };

  return (
    <div className="p-2">
      {activeTab && (
        <button
          onClick={closePanel}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-lg font-bold"
        >
          ✕
        </button>
      )}

      {!activeTab && (
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('entity')}
            className="px-2 py-1 text-xs font-bold rounded bg-indigo-600 text-white hover:bg-indigo-700"
          >
            + Entidad
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('category')}
            className="px-2 py-1 text-xs font-bold rounded bg-green-600 text-white hover:bg-green-700"
          >
            + Categoría
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('block')}
            disabled={!selectedEntity}
            className="px-2 py-1 text-xs font-bold rounded bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            + Bloque
          </button>
        </div>
      )}

      {message && (
        <div className={`p-2 mb-2 rounded text-xs ${
          message.type === 'success' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      {activeTab === 'category' && (
        <CategoryForm 
          onClose={closePanel}
          onSubmit={async (data) => {
            try {
              const created = await api.categories.create(data);
              const new_cat = { id: created._id, name: created.name, icon: created.icon };
              setLocalCategories([...localCategories, new_cat]);
              showMessage('success', `✓ "${created.name}" creada`);
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          }}
        />
      )}

      {activeTab === 'entity' && (
        <EntityForm 
          categories={localCategories}
          onClose={closePanel}
          onSubmit={async (data) => {
            try {
              const created = await api.entities.create(data);
              const entity = {
                id: created._id,
                categoryId: created.categoryId,
                name: created.name,
                description: created.description,
                type: created.type,
                meta: created.meta,
                blocks: [],
              };
              showMessage('success', `✓ "${created.name}" creada`);
              onEntityCreated?.(entity);
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          }}
        />
      )}

      {activeTab === 'block' && selectedEntity && (
        <BlockForm 
          entity={selectedEntity}
          onClose={closePanel}
          onSubmit={async () => {
            showMessage('success', '✓ Bloque creado');
            closePanel();
          }}
        />
      )}
    </div>
  );
}

interface CategoryFormProps {
  onClose?: () => void;
  onSubmit: (data: { name: string; icon: string }) => void;
}

function CategoryForm({ onClose, onSubmit }: CategoryFormProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');

  const icons = ['✈️', '💊', '💰', '🏠', '🏪', '🚗', '🎓', '🏥', '📱', '💼', '🎮', '📦'];

  return (
    <div className="p-2 bg-white border border-gray-300 rounded text-sm">
      <div className="flex items-center gap-2 mb-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
          placeholder="Nombre categoría"
          autoFocus
        />
        <button
          type="button"
          onClick={() => setIcon('📁')}
          className={`w-6 h-6 text-sm rounded ${icon === '📁' ? 'bg-indigo-100 ring-1 ring-indigo-500' : 'bg-gray-100'}`}
        >
          📁
        </button>
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {icons.slice(0, 6).map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIcon(i)}
            className={`w-6 h-6 text-xs rounded ${icon === i ? 'bg-indigo-100 ring-1 ring-indigo-500' : 'bg-gray-100'}`}
          >
            {i}
          </button>
        ))}
      </div>
      <div className="flex gap-1">
        <button
          onClick={() => onSubmit({ name, icon })}
          disabled={!name.trim()}
          className="flex-1 py-1 bg-green-600 text-white rounded text-xs font-bold hover:bg-green-700 disabled:opacity-50"
        >
          Crear
        </button>
        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs"
          >
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
}

interface EntityFormProps {
  categories: Category[];
  onClose?: () => void;
  onSubmit: (data: { categoryId: string; name: string; description: string; type: string; meta: Record<string, unknown> }) => void;
}

function EntityForm({ categories, onClose, onSubmit }: EntityFormProps) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [entityType, setEntityType] = useState('');
  const [meta, setMeta] = useState<Record<string, string>>({});
  const [newMetaKey, setNewMetaKey] = useState('');
  const [newMetaValue, setNewMetaValue] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const addMeta = () => {
    if (newMetaKey && newMetaValue) {
      setMeta({ ...meta, [newMetaKey]: newMetaValue });
      setNewMetaKey('');
      setNewMetaValue('');
    }
  };

  const removeMeta = (key: string) => {
    const { [key]: _, ...rest } = meta;
    setMeta(rest);
  };

  return (
    <div className="p-2 bg-white border border-gray-300 rounded text-sm">
      <select
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
      >
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
        ))}
      </select>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
        placeholder="Nombre entidad"
        autoFocus
      />
      <input
        type="text"
        value={entityType}
        onChange={(e) => setEntityType(e.target.value)}
        className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
        placeholder="Tipo (opcional)"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
        rows={2}
        placeholder="Descripción"
      />
      
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-xs text-blue-600 mb-2"
      >
        {showAdvanced ? '▼' : '▶'} Metadatos ({Object.keys(meta).length})
      </button>
      
      {showAdvanced && (
        <div className="mb-2 p-2 bg-gray-50 rounded">
          {Object.entries(meta).map(([key, value]) => (
            <div key={key} className="flex items-center gap-1 mb-1">
              <span className="flex-1 text-xs bg-white px-1 py-0.5 rounded truncate">{key}: {value}</span>
              <button type="button" onClick={() => removeMeta(key)} className="text-red-600 text-xs">✕</button>
            </div>
          ))}
          <div className="flex gap-1">
            <input type="text" value={newMetaKey} onChange={(e) => setNewMetaKey(e.target.value)} className="flex-1 px-1 py-0.5 border border-gray-300 rounded text-xs" placeholder="campo" />
            <input type="text" value={newMetaValue} onChange={(e) => setNewMetaValue(e.target.value)} className="flex-1 px-1 py-0.5 border border-gray-300 rounded text-xs" placeholder="valor" />
            <button type="button" onClick={addMeta} className="px-2 py-0.5 bg-gray-200 rounded text-xs">+</button>
          </div>
        </div>
      )}

      <div className="flex gap-1">
        <button
          onClick={() => onSubmit({ categoryId, name, description, type: entityType, meta })}
          disabled={!name.trim() || !categoryId}
          className="flex-1 py-1 bg-indigo-600 text-white rounded text-xs font-bold hover:bg-indigo-700 disabled:opacity-50"
        >
          Crear
        </button>
        {onClose && <button onClick={onClose} className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs">✕</button>}
      </div>
    </div>
  );
}

interface BlockFormProps {
  entity: Entity;
  onClose?: () => void;
  onSubmit: () => void;
}

function BlockForm({ entity, onClose, onSubmit }: BlockFormProps) {
  const [blockType, setBlockType] = useState('task');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [extraData, setExtraData] = useState<Record<string, string>>({});
  const [newDataKey, setNewDataKey] = useState('');
  const [newDataValue, setNewDataValue] = useState('');
  
  const [hasSchedule, setHasSchedule] = useState(false);
  const [scheduleType, setScheduleType] = useState<'fixed' | 'interval' | 'weekly'>('fixed');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [scheduleIntervalHours, setScheduleIntervalHours] = useState('');
  const [scheduleStartDate, setScheduleStartDate] = useState('');
  const [scheduleStartTime, setScheduleStartTime] = useState('');
  const [scheduleDays, setScheduleDays] = useState<string[]>([]);
  
  const [showSchedule, setShowSchedule] = useState(false);
  const [showWorkflowSteps, setShowWorkflowSteps] = useState(false);
  const [workflowSteps, setWorkflowSteps] = useState<{ title: string; description: string }[]>([
    { title: '', description: '' }
  ]);

  const blockTypes = ['task', 'reminder', 'payment', 'workflow'];

  const addExtraData = () => {
    console.log('addExtraData CLICK - newDataKey:', newDataKey, 'newDataValue:', newDataValue);
    console.log('extraData BEFORE:', JSON.stringify(extraData));
    if (newDataKey && newDataValue) {
      const newData = { ...extraData, [newDataKey]: newDataValue };
      console.log('extraData AFTER:', JSON.stringify(newData));
      setExtraData(newData);
      setNewDataKey('');
      setNewDataValue('');
    }
  };

  const removeExtraData = (key: string) => {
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
    if (!hasSchedule) return undefined;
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
      
      const workflowBlock = await api.blocks.create({
        entityId,
        type: 'workflow',
        data: {
          title: title.trim(),
          description: description.trim(),
          status: 'pending',
        },
        schedule: buildSchedule(),
        parentBlockId: null,
      });

      if (!workflowBlock) return;
      
      onSubmit?.();

      for (const step of workflowSteps) {
        await api.blocks.create({
          entityId,
          type: 'step',
          data: {
            title: step.title.trim(),
            description: step.description.trim(),
            status: 'pending',
          },
          schedule: buildSchedule(),
          parentBlockId: workflowBlock._id,
        });
      }
    } else {
      const blockData = {
        title: title.trim(),
        description: description.trim(),
        status: 'pending',
        ...extraData,
      };
      console.log('Creating block with data:', blockData);
      console.log('ExtraData object:', extraData);
      console.log('EntityId:', entityId, 'Entity.id:', entity.id);
      await api.blocks.create({
        entityId: entity.id,
        type: blockType,
        data: blockData,
        schedule: buildSchedule(),
      });
      onSubmit?.();
    }
  };

  // Add debug logging for extraData
  console.log('extraData:', extraData);

  return (
    <div className="p-2 bg-white border border-gray-300 rounded text-sm">
      <select
        value={blockType}
        onChange={(e) => setBlockType(e.target.value)}
        className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
      >
        {blockTypes.map((type) => (
          <option key={type} value={type}>{type}</option>
        ))}
      </select>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
        placeholder="Título *"
        autoFocus
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
        rows={2}
        placeholder="Descripción"
      />

      {blockType === 'workflow' && (
        <div className="mb-2 p-2 bg-purple-50 rounded">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-purple-700">Pasos del flujo</span>
            <button type="button" onClick={addWorkflowStep} className="px-2 py-1 bg-purple-200 text-purple-700 rounded text-xs">+ Paso</button>
          </div>
          {workflowSteps.map((step, index) => {
            const nextId = index < workflowSteps.length - 1 ? crypto.randomUUID() : null;
            return (
              <div key={index} className="mb-2 p-2 bg-white rounded border border-purple-200">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-purple-600">#{index + 1}</span>
                  <span className="text-xs text-gray-400 truncate">{nextId ? nextId.slice(0, 8) : 'null'}</span>
                  {index < workflowSteps.length - 1 && (
                    <span className="text-xs text-gray-400 ml-auto">→</span>
                  )}
                  {index === workflowSteps.length - 1 && (
                    <span className="text-xs text-gray-400 ml-auto">→ null</span>
                  )}
                  {workflowSteps.length > 1 && (
                    <button type="button" onClick={() => removeWorkflowStep(index)} className="text-red-500 hover:text-red-700 text-xs">×</button>
                  )}
                </div>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => updateWorkflowStep(index, 'title', e.target.value)}
                  className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs mb-1"
                  placeholder={`Título paso ${index + 1} *`}
                />
                <textarea
                  value={step.description}
                  onChange={(e) => updateWorkflowStep(index, 'description', e.target.value)}
                  className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs"
                  rows={1}
                  placeholder="Descripción (opcional)"
                />
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowSchedule(!showSchedule)}
        className={`text-xs mb-2 ${hasSchedule ? 'text-green-600 font-bold' : 'text-blue-600'}`}
      >
        {showSchedule ? '▼' : '▶'} Schedule: {hasSchedule ? 'ACTIVO' : 'No asignado'}
      </button>
      
      {showSchedule && (
        <div className="mb-2 p-2 bg-gray-50 rounded">
          <div className="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              checked={hasSchedule}
              onChange={(e) => setHasSchedule(e.target.checked)}
              className="rounded"
            />
            <span className="text-xs font-medium">Activar schedule</span>
          </div>
          
          {hasSchedule && (
            <>
              <select
                value={scheduleType}
                onChange={(e) => setScheduleType(e.target.value as 'fixed' | 'interval' | 'weekly')}
                className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
              >
                <option value="fixed">Una fecha específica</option>
                <option value="interval">Cada X horas</option>
                <option value="weekly">Días de la semana</option>
              </select>
              
              {scheduleType === 'fixed' && (
                <div className="space-y-1">
                  <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded text-xs" />
                  <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded text-xs" placeholder="Hora (opcional)" />
                </div>
              )}
              
              {scheduleType === 'interval' && (
                <div className="space-y-2">
                  <input type="number" value={scheduleIntervalHours} onChange={(e) => setScheduleIntervalHours(e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded text-xs" placeholder="Horas entre cada ejecución" />
                  <div className="flex gap-1">
                    <input type="date" value={scheduleStartDate} onChange={(e) => setScheduleStartDate(e.target.value)} className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs" placeholder="Desde fecha" />
                    <input type="time" value={scheduleStartTime} onChange={(e) => setScheduleStartTime(e.target.value)} className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs" placeholder="Hora" />
                  </div>
                  {scheduleIntervalHours && (
                    <p className="text-xs text-gray-500">
                      {scheduleStartDate || scheduleStartTime
                        ? `Desde ${scheduleStartDate || ''} ${scheduleStartTime || ''}, cada ${scheduleIntervalHours}h`
                        : `Cada ${scheduleIntervalHours} horas`}
                    </p>
                  )}
                </div>
              )}
              
              {scheduleType === 'weekly' && (
                <div className="space-y-1">
                  <div className="flex flex-wrap gap-1">
                    {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day, i) => {
                      const dayKey = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'][i];
                      return (
                        <button key={day} type="button" onClick={() => setScheduleDays(scheduleDays.includes(dayKey) ? scheduleDays.filter(d => d !== dayKey) : [...scheduleDays, dayKey])} className={`px-2 py-1 text-xs rounded ${scheduleDays.includes(dayKey) ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>{day}</button>
                      );
                    })}
                  </div>
                  <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full px-2 py-1 border border-gray-300 rounded text-xs" placeholder="Hora (opcional)" />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {blockType !== 'workflow' && (
        <>
          {Object.keys(extraData).length > 0 && (
            <div className="mb-2 p-2 bg-green-50 rounded">
              <p className="text-xs font-medium text-green-700 mb-1">Campos extra:</p>
              {Object.entries(extraData).map(([key, value]) => (
                <div key={key} className="flex items-center gap-1 text-xs mb-1">
                  <span className="text-green-600 font-medium">{key}:</span>
                  <span className="text-green-800">{value}</span>
                  <button type="button" onClick={() => removeExtraData(key)} className="ml-auto text-red-500 hover:text-red-700">×</button>
                </div>
              ))}
            </div>
          )}

          <div className="mb-2 p-2 bg-gray-50 rounded">
            <p className="text-xs font-medium text-gray-600 mb-1">Agregar campo extra:</p>
            <div className="flex gap-1">
              <input type="text" value={newDataKey} onChange={(e) => { console.log('Key input:', e.target.value); setNewDataKey(e.target.value); }} className="flex-1 px-1 py-0.5 border border-gray-300 rounded text-xs" placeholder="clave" />
              <input type="text" value={newDataValue} onChange={(e) => { console.log('Value input:', e.target.value); setNewDataValue(e.target.value); }} className="flex-1 px-1 py-0.5 border border-gray-300 rounded text-xs" placeholder="valor" />
              <button type="button" onClick={() => { console.log('BUTTON CLICKED'); addExtraData(); }} className="px-2 py-0.5 bg-green-600 text-white rounded text-xs">+</button>
            </div>
          </div>
        </>
      )}

      <div className="flex gap-1">
        <button onClick={handleSubmit} disabled={blockType === 'workflow' ? workflowSteps.some(s => !s.title.trim()) : !title.trim()} className="flex-1 py-1 bg-orange-600 text-white rounded text-xs font-bold hover:bg-orange-700 disabled:opacity-50">Crear bloque</button>
        {onClose && <button onClick={onClose} className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs">✕</button>}
      </div>
    </div>
  );
}