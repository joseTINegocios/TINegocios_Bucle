import type { ApiEntity, ApiBlock } from '@/lib/types/api-types';
import type { Entity, Block, Schedule } from '@/types';

export function transformEntity(apiEnt: ApiEntity): Entity {
  return {
    id: apiEnt._id,
    categoryId: apiEnt.categoryId,
    name: apiEnt.name || '',
    description: apiEnt.description || '',
    type: apiEnt.type || 'generic',
    meta: apiEnt.meta || {},
    blocks: (apiEnt.blocks || []).map((b) => transformBlock(b)),
  };
}

export function transformBlock(apiBlock: ApiBlock): Block {
  const schedule = apiBlock.schedule as unknown as Schedule;
  return {
    id: apiBlock._id,
    title: apiBlock.title || '',
    status: apiBlock.status || 'pending',
    entityId: apiBlock.entityId,
    parentBlockId: apiBlock.parentBlockId,
    type: apiBlock.type || 'task',
    data: apiBlock.data || {},
    schedule: schedule ? {
      ...schedule,
      startDate: schedule.startDate ? new Date(schedule.startDate as unknown as string) : undefined,
    } : null,
  };
}