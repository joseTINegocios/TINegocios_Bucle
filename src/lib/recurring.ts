import { Block, Entity, History, getPastExecutions, getBlockStatus, isSameDay } from '@/types';
import { historyApi } from '@/lib/endpoints/history';

export async function markBlockAsDone(
  block: Block,
  scheduledDate: Date,
  note?: string
): Promise<History> {
  return historyApi.create({
    entityId: block.entityId,
    blockId: block.id,
    status: 'done',
    scheduledDate: scheduledDate.toISOString(),
    executedAt: new Date().toISOString(),
    note,
    blockName: block.data?.title as string || block.title || 'Sin título',
    blockType: block.type,
    entityName: '',
    entityType: '',
  });
}

export async function registerMissedExecutions(block: Block): Promise<void> {
  if (!block.schedule) return;
  
  const now = new Date();
  const pastExecutions = getPastExecutions(block.schedule, now, 30);
  
  const existing = await historyApi.getByBlock(block.id);
  
  for (const execDate of pastExecutions) {
    const alreadyExists = existing.some(
      h => h.blockId === block.id && isSameDay(h.scheduledDate, execDate)
    );
    
    if (!alreadyExists) {
      await historyApi.create({
        entityId: block.entityId,
        blockId: block.id,
        status: 'missed',
        scheduledDate: execDate.toISOString(),
        blockName: block.data?.title as string || block.title || 'Sin título',
        blockType: block.type,
        entityName: '',
        entityType: '',
      });
    }
  }
}

export function calculateBlockStatus(
  block: Block,
  historyRecords: History[]
): 'pending' | 'done' | 'missed' {
  const now = new Date();
  return getBlockStatus(block, historyRecords, now);
}

export async function getHistoryForBlock(blockId: string): Promise<History[]> {
  return historyApi.getByBlock(blockId);
}

export async function getHistoryForEntity(entityId: string): Promise<History[]> {
  return historyApi.getByEntity(entityId);
}