'use client';

import { useState, useEffect } from 'react';
import { Category, Entity, Block } from '@/types';
import { createCategory, createEntity, createBlock } from '@/data/mock-data';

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
  
  useEffect(() => {
  }, [selectedEntity]);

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
          onSubmit={(data) => {
            try {
              const cat = createCategory(data);
              showMessage('success', `✓ "${cat.name}" creada`);
              closePanel();
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
          }}
        />
      )}

      {activeTab === 'entity' && (
        <EntityForm 
          categories={categories}
          onClose={closePanel}
          onSubmit={(data) => {
            try {
              const entity = createEntity(data);
              showMessage('success', `✓ "${entity.name}" creada`);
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
          onSubmit={(data) => {
            try {
              const block = createBlock({
                entityId: selectedEntity.id,
                type: data.type,
                data: data.data,
                schedule: data.schedule || null,
              });
              if (block) {
                showMessage('success', '✓ Bloque creado');
                onBlockCreated?.(block);
                closePanel();
              }
            } catch (e) {
              showMessage('error', (e as Error).message);
            }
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
  onSubmit: (data: { type: string; data: Record<string, unknown>; schedule?: import('@/types').Schedule | null }) => void;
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

  const blockTypes = ['task', 'reminder', 'payment', 'workflow'];

  const addExtraData = () => {
    if (newDataKey && newDataValue) {
      setExtraData({ ...extraData, [newDataKey]: newDataValue });
      setNewDataKey('');
      setNewDataValue('');
    }
  };

  const removeExtraData = (key: string) => {
    const { [key]: _, ...rest } = extraData;
    setExtraData(rest);
  };

  const handleSubmit = () => {
    if (!title.trim()) return;

    const data: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim(),
      status: 'pending',
      ...extraData,
    };

    let schedule: import('@/types').Schedule | undefined | null = undefined;
    
    if (hasSchedule) {
      schedule = {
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
    }

    onSubmit({
      type: blockType,
      data,
      schedule,
    });
  };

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
          <input type="text" value={newDataKey} onChange={(e) => setNewDataKey(e.target.value)} className="flex-1 px-1 py-0.5 border border-gray-300 rounded text-xs" placeholder="clave" />
          <input type="text" value={newDataValue} onChange={(e) => setNewDataValue(e.target.value)} className="flex-1 px-1 py-0.5 border border-gray-300 rounded text-xs" placeholder="valor" />
          <button type="button" onClick={addExtraData} className="px-2 py-0.5 bg-green-600 text-white rounded text-xs">+</button>
        </div>
      </div>

      <div className="flex gap-1">
        <button onClick={handleSubmit} disabled={!title.trim()} className="flex-1 py-1 bg-orange-600 text-white rounded text-xs font-bold hover:bg-orange-700 disabled:opacity-50">Crear bloque</button>
        {onClose && <button onClick={onClose} className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs">✕</button>}
      </div>
    </div>
  );
}

