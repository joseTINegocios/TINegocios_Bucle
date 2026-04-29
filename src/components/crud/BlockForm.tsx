'use client';

import { useState } from 'react';
import { Entity, Block, MetaFieldDefinition, getNormalizedMetaValues, inferType } from '@/types';
import { blocksApi } from '@/lib/endpoints/blocks';
import { transformBlock } from '@/lib/api';
import MetaFieldsEditor from '@/components/ui/MetaFieldsEditor';
import {
  Calendar, Plus, Check, Trash2, Save, ChevronDown, ChevronRight
} from 'lucide-react';

interface BlockFormProps {
  block?: Block | null;
  entity: Entity;
  onClose?: () => void;
  onSubmit: (updatedBlock?: Block) => void;
  onDelete?: () => void;
}

export default function BlockForm({ block, entity, onClose, onSubmit, onDelete }: BlockFormProps) {
  const [blockType, setBlockType] = useState(block?.type || 'task');
  const [title, setTitle] = useState(block?.title || '');
  const [description, setDescription] = useState(block?.data?.description as string || '');
  const [extraDataValues, setExtraDataValues] = useState<Record<string, unknown>>(() => {
    if (!block?.data) return {};
    const filtered = { ...block.data };
    delete filtered.status;
    delete filtered.description;
    return filtered as Record<string, unknown>;
  });
  const [extraDataFields, setExtraDataFields] = useState<MetaFieldDefinition[]>(() => {
    if (block?.data) {
      return Object.keys(block.data)
        .filter(k => k !== 'status' && k !== 'description')
        .map(key => ({
          key,
          type: inferType(block.data[key]),
        }));
    }
    return [];
  });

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
const [scheduleStartTime, setScheduleStartTime] = useState(() => {
  if (!block?.schedule?.startDate) return '';
  const d = new Date(block.schedule.startDate as unknown as string);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
});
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

  let startDateValue: Date | undefined;
  if (scheduleType === 'interval' || scheduleType === 'weekly') {
    if (scheduleStartDate || scheduleStartTime) {
      startDateValue = new Date((scheduleStartDate || new Date().toISOString().split('T')[0]) + (scheduleStartTime ? 'T' + scheduleStartTime : ':00'));
    } else {
      startDateValue = new Date();
    }
  }

  return {
    type: scheduleType,
    date: scheduleType === 'fixed' && scheduleDate
    ? new Date(scheduleDate + (scheduleTime ? 'T' + scheduleTime : ''))
    : undefined,
    time: scheduleType !== 'fixed' ? scheduleTime || undefined : undefined,
    intervalHours: scheduleType === 'interval' && scheduleIntervalHours
    ? parseInt(scheduleIntervalHours)
    : undefined,
    daysOfWeek: scheduleType === 'weekly' && scheduleDays.length > 0
    ? scheduleDays
    : undefined,
    startDate: startDateValue,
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
      const dataFields = extraDataFields.length > 0 
        ? extraDataFields 
        : Object.keys(extraDataValues).map(key => ({ key, type: inferType(extraDataValues[key]) }));
      const normalizedData = getNormalizedMetaValues(dataFields, extraDataValues);
      const blockPayload = {
        description: description.trim(),
        status: 'pending',
        ...normalizedData,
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
    <div className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-2xl shadow-lg animate-slide-up max-h-[80vh] overflow-y-auto">
      <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-400" />
        {isEditing ? 'Editar Bloque' : 'Nuevo Bloque'}
      </h3>
      <div className="space-y-3">
        <select
          value={blockType}
          onChange={(e) => setBlockType(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
        >
          {blockTypes.map((type) => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          placeholder="Título *"
          autoFocus
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all resize-none bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          rows={2}
          placeholder="Descripción"
        />

        {blockType === 'workflow' && (
          <div className="p-3 bg-gradient-to-br from-purple-50 dark:from-purple-900/30 to-indigo-50 dark:to-indigo-900/30 rounded-xl border border-purple-100 dark:border-purple-900/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-purple-700 dark:text-purple-300">Pasos del Flujo</span>
              <button type="button" onClick={addWorkflowStep} className="px-3 py-1.5 bg-purple-600 dark:bg-purple-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-purple-700 dark:hover:bg-purple-600">
                <Plus className="w-3.5 h-3.5" />
                Paso
              </button>
            </div>
            {workflowSteps.map((step, index) => (
              <div key={index} className="mb-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-purple-100 dark:border-purple-900/50 last:mb-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  {index < workflowSteps.length - 1 && (
                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-auto">→ siguiente</span>
                  )}
                  {workflowSteps.length > 1 && (
                    <button type="button" onClick={() => removeWorkflowStep(index)} className="p-1 text-red-400 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg ml-auto">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => updateWorkflowStep(index, 'title', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs mb-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder={`Título paso ${index + 1} *`}
                />
                <textarea
                  value={step.description}
                  onChange={(e) => updateWorkflowStep(index, 'description', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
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
          className={`text-xs font-semibold flex items-center gap-1.5 ${scheduleExpanded ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}
        >
          {scheduleExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          Programación: {scheduleExpanded ? 'ACTIVA' : 'No asignada'}
        </button>

        {scheduleExpanded && (
          <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={scheduleExpanded}
                onChange={(e) => setScheduleExpanded(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-500 text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500 dark:focus:ring-indigo-400 bg-white dark:bg-slate-800"
              />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Activar programación</span>
            </label>

            {scheduleExpanded && (
              <>
                <select
                  value={scheduleType}
                  onChange={(e) => setScheduleType(e.target.value as 'fixed' | 'interval' | 'weekly')}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-indigo-500 dark:focus:border-indigo-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  <option value="fixed">Una fecha específica</option>
                  <option value="interval">Cada X horas</option>
                  <option value="weekly">Días de la semana</option>
                </select>

                {scheduleType === 'fixed' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200" />
                    <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200" />
                  </div>
                )}

                {scheduleType === 'interval' && (
                  <div className="space-y-2">
                    <input type="number" value={scheduleIntervalHours} onChange={(e) => setScheduleIntervalHours(e.target.value)} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500" placeholder="Horas entre ejecuciones" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="date" value={scheduleStartDate} onChange={(e) => setScheduleStartDate(e.target.value)} className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200" />
                      <input type="time" value={scheduleStartTime} onChange={(e) => setScheduleStartTime(e.target.value)} className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200" />
                    </div>
                    {scheduleIntervalHours && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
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
                                ? 'bg-indigo-600 dark:bg-indigo-500 text-white shadow-md'
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-500'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                    <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200" />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {blockType !== 'workflow' && (
          <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl max-h-40 overflow-y-auto">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Datos extra:</p>
            <MetaFieldsEditor
              fields={extraDataFields}
              values={extraDataValues}
              onChange={setExtraDataValues}
              onFieldsChange={setExtraDataFields}
              editable={true}
            />
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSubmit}
            disabled={blockType === 'workflow' ? workflowSteps.some(s => !s.title.trim()) : !title.trim()}
            className="flex-1 py-2.5 bg-orange-600 dark:bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-700 dark:hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 shadow-lg shadow-orange-200 dark:shadow-orange-900/30"
          >
            {isEditing ? <Save className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            {isEditing ? 'Guardar' : 'Crear bloque'}
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="px-4 py-2.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Eliminar
            </button>
          )}
          {onClose && (
            <button onClick={onClose} className="px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}