'use client';

import { Block, Schedule } from '@/types/core';
import { getTimeUntilNextExecution } from '@/types/schedule-utils';

const notifiedMap = new Map<string, number>();

const POLLING_INTERVAL_MS = 60000;
const TOLERANCE_WINDOW_MS = 60000;
const NOTIFICATION_COOLDOWN_MS = 60000;

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  
  if (!('Notification' in window)) {
    console.warn('Notifications not supported');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission === 'denied') {
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (e) {
    console.error('Failed to request notification permission:', e);
    return false;
  }
}

export function showNotification(block: Block): void {
  if (typeof window === 'undefined') return;
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const notification = new Notification(block.title, {
    body: (block.data?.description as string) || 'Recordatorio',
    icon: '/icon-192x192.png',
  });

  notification.onclick = () => {
    window.focus();
  };
}

function getNextExecution(schedule: Schedule, now: Date): Date | null {
  const result = getTimeUntilNextExecution(schedule, now);
  return result?.nextExecution || null;
}

function getAllSchedulableBlocks(entities: { blocks?: Block[] }[]): Block[] {
  const blocks: Block[] = [];
  
  for (const entity of entities) {
    if (entity.blocks) {
      for (const block of entity.blocks) {
        if (block.schedule && block.schedule.type) {
          blocks.push(block);
        }
      }
    }
  }
  
  return blocks;
}

export function startNotificationPolling(
  getEntities: () => { blocks?: Block[] }[],
  customIntervalMs?: number
): () => void {
  const intervalMs = customIntervalMs || POLLING_INTERVAL_MS;
  
  const checkAndNotify = () => {
    const now = new Date();
    const entities = getEntities();
    const blocks = getAllSchedulableBlocks(entities);

    for (const block of blocks) {
      if (!block.schedule) continue;

      const next = getNextExecution(block.schedule, now);
      if (!next) continue;

      const diff = now.getTime() - next.getTime();
      const isDue = diff >= 0 && diff < TOLERANCE_WINDOW_MS;

      if (isDue) {
        const lastNotified = notifiedMap.get(block.id) || 0;

        if (now.getTime() - lastNotified > NOTIFICATION_COOLDOWN_MS) {
          showNotification(block);
          notifiedMap.set(block.id, now.getTime());
        }
      }
    }
  };

  const intervalId = setInterval(checkAndNotify, intervalMs);

  checkAndNotify();

  return () => clearInterval(intervalId);
}

export function clearNotificationHistory(): void {
  notifiedMap.clear();
}

export function getNotifiedTimestamp(blockId: string): number | undefined {
  return notifiedMap.get(blockId);
}