import { Schedule, TimeRemaining } from './core';

const DAY_MAP: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function parseTime(time: string): { hours: number; minutes: number } {
  const [h, m] = time.split(':').map(Number);
  return { hours: h || 0, minutes: m || 0 };
}

function getNextExecutionForFixed(schedule: Schedule, now: Date): TimeRemaining | null {
  if (!schedule.date) return null;

  const scheduledDate = schedule.date instanceof Date
    ? schedule.date
    : new Date(schedule.date);

  if (scheduledDate <= now) return null;

  const diff = scheduledDate.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return { nextExecution: scheduledDate, days, hours, minutes };
}

function getNextExecutionForInterval(schedule: Schedule, now: Date): TimeRemaining | null {
  if (!schedule.intervalHours || schedule.intervalHours <= 0) return null;

  const intervalMs = schedule.intervalHours * 60 * 60 * 1000;
  const startDate = schedule.startDate instanceof Date
    ? schedule.startDate
    : schedule.startDate
      ? new Date(schedule.startDate)
      : now;

  if (startDate > now) {
    const diff = startDate.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return { nextExecution: startDate, days, hours, minutes };
  }

  const elapsed = now.getTime() - startDate.getTime();
  const nextTime = startDate.getTime() + Math.ceil(elapsed / intervalMs) * intervalMs;
  const nextExecution = new Date(nextTime);

  const diff = nextExecution.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return { nextExecution, days, hours, minutes };
}

function getNextExecutionForWeekly(schedule: Schedule, now: Date): TimeRemaining | null {
  if (!schedule.daysOfWeek?.length || !schedule.time) return null;

  const validDays = schedule.daysOfWeek.map(d => DAY_MAP[d.toLowerCase()]).filter(d => d !== undefined);
  if (validDays.length === 0) return null;

  validDays.sort((a, b) => a - b);

  const { hours, minutes } = parseTime(schedule.time);
  const nowDay = now.getDay();
  const nowHours = now.getHours();
  const nowMinutes = now.getMinutes();
  const currentTimeMinutes = nowHours * 60 + nowMinutes;
  const targetTimeMinutes = hours * 60 + minutes;

  let nextDay = -1;
  let daysUntil = 0;

  for (let i = 0; i < validDays.length; i++) {
    const day = validDays[i];
    if (day > nowDay) {
      nextDay = day;
      daysUntil = day - nowDay;
      break;
    }
    if (day === nowDay && targetTimeMinutes > currentTimeMinutes) {
      nextDay = day;
      daysUntil = 0;
      break;
    }
  }

  if (nextDay === -1) {
    nextDay = validDays[0];
    daysUntil = 7 - nowDay + nextDay;
  }

  const nextExecution = new Date(now);
  nextExecution.setDate(now.getDate() + daysUntil);
  nextExecution.setHours(hours, minutes, 0, 0);
  nextExecution.setMilliseconds(0);

  const diff = nextExecution.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const diffHours = diff % (1000 * 60 * 60 * 24);
  const hoursCalc = Math.floor(diffHours / (1000 * 60 * 60));
  const minutesCalc = Math.floor(diffHours % (1000 * 60 * 60) / (1000 * 60));

  return { nextExecution, days, hours: hoursCalc, minutes: minutesCalc };
}

export function getTimeUntilNextExecution(
  schedule: Schedule | null | undefined,
  nowParam?: Date
): TimeRemaining | null {
  const now = nowParam || new Date();

  if (!schedule || !schedule.type) return null;

  switch (schedule.type) {
    case 'fixed':
      return getNextExecutionForFixed(schedule, now);
    case 'interval':
      return getNextExecutionForInterval(schedule, now);
    case 'weekly':
      return getNextExecutionForWeekly(schedule, now);
  }

  return null;
}

export function formatTimeRemaining(days: number, hours: number, minutes: number): string {
  const parts: string[] = [];

  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes}m`);

  return parts.join(' ');
}

export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

export function dateToString(date: Date): string {
  return date.toISOString().split('T')[0];
}