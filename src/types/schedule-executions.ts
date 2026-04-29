import { Schedule, History, Block } from './core';

export interface RecurrenceStatus {
  expected: number;
  completed: number;
  pending: number;
  isUpToDate: boolean;
}

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

export function getExpectedExecutions(
  schedule: Schedule | null | undefined,
  now: Date = new Date()
): number {
  if (!schedule || !schedule.type) return 0;

  const effectiveStart = schedule.startDate instanceof Date
    ? schedule.startDate
    : schedule.startDate
    ? new Date(schedule.startDate)
    : now;

  const startTime = effectiveStart.getTime();
  const nowTime = now.getTime();

  if (nowTime < startTime) return 0;

  switch (schedule.type) {
    case 'fixed': {
      if (!schedule.date) return 0;
      const scheduledDate = schedule.date instanceof Date
        ? schedule.date
        : new Date(schedule.date);
      return scheduledDate <= now ? 1 : 0;
    }

    case 'interval': {
      if (!schedule.intervalHours || schedule.intervalHours <= 0) return 0;
      const intervalMs = schedule.intervalHours * 60 * 60 * 1000;
      const diffMs = nowTime - startTime;
      return Math.floor(diffMs / intervalMs) + 1;
    }

    case 'weekly': {
      if (!schedule.daysOfWeek?.length || !schedule.time) return 0;
      const dayMap: Record<string, number> = {
        sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
        thursday: 4, friday: 5, saturday: 6,
      };
      const validDays = schedule.daysOfWeek
        .map(d => dayMap[d.toLowerCase()])
        .filter(d => d !== undefined);
      if (validDays.length === 0) return 0;

      const [h, m] = schedule.time.split(':').map(Number);
      const targetTimeMinutes = h * 60 + m;

      const startDate = effectiveStart;
      const iterDate = new Date(startDate);
      iterDate.setHours(h, m, 0, 0);

      let count = 0;
      while (iterDate <= now) {
        if (validDays.includes(iterDate.getDay())) {
          if (iterDate.getHours() * 60 + iterDate.getMinutes() <= targetTimeMinutes) {
            if (iterDate >= startDate) count++;
          }
        }
        iterDate.setDate(iterDate.getDate() + 1);
      }
      return count;
    }

    default:
      return 0;
  }
}

export function getCompletedCount(
  historyRecords: History[],
  blockId: string
): number {
  return historyRecords
    .filter(h => h.blockId === blockId && h.status === 'done')
    .reduce((sum, h) => sum + (h.completedCount || 1), 0);
}

export function getRecurrenceStatus(
  block: Block,
  historyRecords: History[],
  now: Date = new Date()
): RecurrenceStatus {
  if (!block.schedule) {
    return {
      expected: 0,
      completed: block.status === 'done' ? 1 : 0,
      pending: block.status === 'done' ? 0 : 1,
      isUpToDate: block.status === 'done',
    };
  }

  const expected = getExpectedExecutions(block.schedule, now);
  const completed = getCompletedCount(historyRecords, block.id);
  const pending = Math.max(0, expected - completed);

  return {
    expected,
    completed,
    pending,
    isUpToDate: pending === 0,
  };
}

export function getPastExecutions(
  schedule: Schedule | null | undefined,
  now: Date,
  limit = 30
): Date[] {
  if (!schedule || !schedule.type) return [];

  const executions: Date[] = [];

  const effectiveStart = schedule.startDate instanceof Date
    ? schedule.startDate
    : schedule.startDate
    ? new Date(schedule.startDate)
    : null;

  switch (schedule.type) {
    case 'fixed': {
      if (!schedule.date) return [];
      const scheduledDate = schedule.date instanceof Date
        ? schedule.date
        : new Date(schedule.date);
      if (scheduledDate < now && (!effectiveStart || scheduledDate >= effectiveStart)) {
        executions.push(scheduledDate);
      }
      break;
    }

    case 'interval': {
      if (!schedule.intervalHours || schedule.intervalHours <= 0) return [];
      const intervalMs = schedule.intervalHours * 60 * 60 * 1000;
      const iterStart = effectiveStart || now;
      if (iterStart > now) return [];

      let currentTime = iterStart.getTime();
      const nowTime = now.getTime();

      while (currentTime <= nowTime && executions.length < limit) {
        if (!effectiveStart || currentTime >= effectiveStart.getTime()) {
          executions.push(new Date(currentTime));
        }
        currentTime += intervalMs;
      }
      break;
    }

    case 'weekly': {
      if (!schedule.daysOfWeek?.length || !schedule.time) return [];

      const dayMap: Record<string, number> = {
        sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
        thursday: 4, friday: 5, saturday: 6,
      };
      const validDays = schedule.daysOfWeek
        .map(d => dayMap[d.toLowerCase()])
        .filter(d => d !== undefined);
      if (validDays.length === 0) return [];

      validDays.sort((a, b) => a - b);
      const [h, m] = schedule.time.split(':').map(Number);

      const iterDate = new Date(now);
      iterDate.setDate(now.getDate() - 7);
      iterDate.setHours(h, m, 0, 0);

      while (iterDate <= now && executions.length < limit) {
        if (validDays.includes(iterDate.getDay())) {
          if (!effectiveStart || iterDate >= effectiveStart) {
            executions.push(new Date(iterDate));
          }
        }
        iterDate.setDate(iterDate.getDate() + 1);
      }
      break;
    }
  }

  return executions.sort((a, b) => b.getTime() - a.getTime());
}

export type BlockExecutionStatus = 'pending' | 'done' | 'missed';

export function getBlockStatus(
  block: Block,
  historyRecords: History[],
  now: Date
): BlockExecutionStatus {
  if (!block.schedule) {
    return block.status === 'done' ? 'done' : 'pending';
  }

  const pastExecutions = getPastExecutions(block.schedule, now, 1);

  if (pastExecutions.length === 0) {
    if (block.schedule.type === 'fixed' && block.status === 'done') {
      return 'done';
    }
    return 'pending';
  }

  const lastExecution = pastExecutions[0];

  const missedRecord = historyRecords.find(
    h => h.blockId === block.id && h.status === 'missed' && isSameDay(h.scheduledDate, lastExecution)
  );
  if (missedRecord) return 'missed';

  if (block.schedule.type === 'fixed') {
    const doneRecord = historyRecords.find(
      h => h.blockId === block.id && h.status === 'done' && isSameDay(h.scheduledDate, lastExecution)
    );
    if (doneRecord || block.status === 'done') return 'done';
  }

  return 'pending';
}

export function getOverdueBlocks(
  blocks: Block[],
  historyRecords: History[],
  now: Date = new Date()
): Block[] {
  const overdueBlockIds = new Set<string>();

  for (const block of blocks) {
    if (!block.schedule) continue;

    const pastExecutions = getPastExecutions(block.schedule, now, 30);
    if (pastExecutions.length === 0) continue;

    const blockHistory = historyRecords.filter(h => h.blockId === block.id);

    for (const execDate of pastExecutions) {
      const hasDone = blockHistory.some(
        h => h.status === 'done' && isSameDay(h.scheduledDate, execDate)
      );
      if (!hasDone) {
        overdueBlockIds.add(block.id);
        break;
      }
    }
  }

  return blocks.filter(b => overdueBlockIds.has(b.id));
}