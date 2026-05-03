import { Block, History } from '@/types/core';
import { getPastExecutions, getRecurrenceStatus, getCompletedCount } from '@/types/schedule-executions';

export interface NotificationItem {
  id: string;
  blockId: string;
  title: string;
  scheduledDate: Date;
  type: 'task' | 'reminder' | 'payment';
  isOverdue: boolean;
}

const MAX_PER_BLOCK = 20;

function getNotificationType(block: Block): 'task' | 'reminder' | 'payment' {
  const blockType = block.type?.toLowerCase() || '';
  const title = block.title?.toLowerCase() || '';
  
  if (blockType.includes('payment') || title.includes('pago') || title.includes('factura') || title.includes('cobro')) {
    return 'payment';
  }
  if (blockType.includes('reminder') || title.includes('recordatorio') || title.includes('recordar')) {
    return 'reminder';
  }
  return 'task';
}

export function getNotifications(
  blocks: Block[],
  historyRecords: History[],
  maxPerBlock: number = MAX_PER_BLOCK
): NotificationItem[] {
  const notifications: NotificationItem[] = [];
  const now = new Date();

  for (const block of blocks) {
    if (!block.schedule || !block.schedule.type) continue;

    const status = getRecurrenceStatus(block, historyRecords, now);
    
    if (status.pending === 0) continue;

    const pastExecutions = getPastExecutions(block.schedule, now, maxPerBlock);
    const completedDates = new Set(
      historyRecords
        .filter(h => h.blockId === block.id && h.status === 'done')
        .map(h => h.scheduledDate.getTime())
    );

    for (const execDate of pastExecutions) {
      if (!completedDates.has(execDate.getTime())) {
        notifications.push({
          id: `${block.id}-${execDate.getTime()}`,
          blockId: block.id,
          title: block.title,
          scheduledDate: execDate,
          type: getNotificationType(block),
          isOverdue: execDate < now,
        });
      }
    }

    if (notifications.length > maxPerBlock * blocks.length) break;
  }

  return notifications.sort((a, b) => a.scheduledDate.getTime() - b.scheduledDate.getTime());
}

export function getPendingNotificationCount(
  blocks: Block[],
  historyRecords: History[]
): number {
  const notifications = getNotifications(blocks, historyRecords);
  return notifications.length;
}