import { fetchApi } from '@/lib/client/fetch-client';
import type { ApiHistory } from '@/lib/types/api-types';
import type { History, Block, Schedule } from '@/types';
import { dateToString } from '@/types';
import { getExpectedExecutions, getCompletedCount, getPastExecutions } from '@/types/schedule-executions';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function transformHistory(apiHistory: ApiHistory): History {
  return {
    id: apiHistory._id,
    entityId: apiHistory.entityId,
    blockId: apiHistory.blockId,
    scheduledDate: new Date(apiHistory.scheduledDate),
    executedAt: apiHistory.executedAt ? new Date(apiHistory.executedAt) : undefined,
    status: apiHistory.status,
    completedCount: apiHistory.completedCount,
    note: apiHistory.note,
    blockName: apiHistory.blockName || 'Bloque eliminado',
    blockType: apiHistory.blockType,
    entityName: apiHistory.entityName || 'Entidad eliminada',
    entityType: apiHistory.entityType,
    categoryName: apiHistory.categoryName,
  };
}

export const historyApi = {
  getAll: () => fetchApi<ApiHistory[]>('/history').then(list => list.map(transformHistory)),
  get: (id: string) => fetchApi<ApiHistory>(`/history/${id}`).then(transformHistory),
  
  getByBlock: (blockId: string) => 
    fetchApi<ApiHistory[]>(`/history?blockId=${blockId}`).then(list => list.map(transformHistory)),
  
  getByEntity: (entityId: string) => 
    fetchApi<ApiHistory[]>(`/history?entityId=${entityId}`).then(list => list.map(transformHistory)),
  
  create: (payload: { entityId: string; blockId: string; status: string; scheduledDate: string; executedAt?: string; note?: string; blockName: string; blockType?: string; entityName?: string; entityType?: string; categoryName?: string; completedCount?: number }) =>
    fetchApi<ApiHistory>('/history', { method: 'POST', body: JSON.stringify(payload) }).then(transformHistory),
  
  markAsDone: async (blockId: string, scheduledDate: Date, note?: string): Promise<History> => {
    const existing = await fetchApi<ApiHistory[]>(`/history?blockId=${blockId}`);
    const dateStr = dateToString(scheduledDate);
    
    const duplicate = existing.find(h => 
      h.blockId === blockId && 
      h.status === 'done' && 
      new Date(h.scheduledDate).toISOString().split('T')[0] === dateStr
    );
    
    if (duplicate) {
      return transformHistory(duplicate);
    }
    
    return fetchApi<ApiHistory>('/history', { 
      method: 'POST', 
      body: JSON.stringify({
        entityId: '',
        blockId,
        status: 'done',
        scheduledDate: scheduledDate.toISOString(),
        executedAt: new Date().toISOString(),
        note,
      })
    }).then(transformHistory);
  },
  
  createMissed: (payload: { entityId: string; blockId: string; scheduledDate: string }) =>
    fetchApi<ApiHistory>('/history', { method: 'POST', body: JSON.stringify({ ...payload, status: 'missed' }) }).then(transformHistory),
  
  update: (id: string, payload: Partial<{ status: string; note?: string }>) =>
    fetchApi<ApiHistory>(`/history/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  
  delete: async (id: string) => {
    const res = await fetch(`${API_URL}/history/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
  },

  completeOne: async (
    block: Block,
    historyRecords: History[],
    entity?: { id: string; name: string; type?: string } | null
  ): Promise<History> => {
    if (!block.schedule) {
      return historyApi.markAsDone(block.id, new Date());
    }

    const expected = getExpectedExecutions(block.schedule, new Date());
    const completed = getCompletedCount(historyRecords, block.id);
    const pending = expected - completed;

    if (pending <= 0) {
      throw new Error('No pending executions to complete');
    }

    const pendingExecutions = getPastExecutions(block.schedule, new Date(), pending);
    const oldestPendingDate = pendingExecutions[pendingExecutions.length - 1];

    return historyApi.create({
      entityId: entity?.id || block.entityId,
      blockId: block.id,
      status: 'done',
      scheduledDate: oldestPendingDate.toISOString(),
      executedAt: new Date().toISOString(),
      blockName: block.data?.title as string || block.title || 'Sin título',
      blockType: block.type,
      entityName: entity?.name || '',
      entityType: entity?.type,
      completedCount: 1,
    });
  },

  completeAll: async (
    block: Block,
    historyRecords: History[],
    entity?: { id: string; name: string; type?: string } | null
  ): Promise<History> => {
    if (!block.schedule) {
      return historyApi.markAsDone(block.id, new Date());
    }

    const expected = getExpectedExecutions(block.schedule, new Date());
    const completed = getCompletedCount(historyRecords, block.id);
    const pending = expected - completed;

    if (pending <= 0) {
      throw new Error('No pending executions to complete');
    }

    return historyApi.create({
      entityId: entity?.id || block.entityId,
      blockId: block.id,
      status: 'done',
      scheduledDate: new Date().toISOString(),
      executedAt: new Date().toISOString(),
      blockName: block.data?.title as string || block.title || 'Sin título',
      blockType: block.type,
      entityName: entity?.name || '',
      entityType: entity?.type,
      completedCount: pending,
    });
  },
};