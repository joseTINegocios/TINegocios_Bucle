export type BlockType = 'task' | 'reminder' | 'payment' | 'step' | 'note' | 'workflow';
export type BlockStatus = 'pending' | 'done' | 'missed' | 'active';
export type ScheduleType = 'fixed' | 'interval' | 'cron' | 'weekly';

export type MetaFieldType = 'string' | 'number' | 'boolean' | 'date' | 'select';

export interface MetaFieldDefinition {
  key: string;
  type: MetaFieldType;
  options?: string[];
  label?: string;
  required?: boolean;
}

export interface MetaFieldError {
  key: string;
  message: string;
}

export interface NormalizeResult {
  values: Record<string, unknown>;
  errors: MetaFieldError[];
  isValid: boolean;
}

export function validateField(
  key: string,
  value: unknown,
  definition: MetaFieldDefinition
): MetaFieldError | null {
  const { type, options, required } = definition;
  const isEmpty = value === undefined || value === null || value === '';

  if (isEmpty) {
    if (required) {
      return { key, message: `${key} es requerido` };
    }
    return null;
  }

  switch (type) {
    case 'string': {
      if (typeof value !== 'string') {
        return { key, message: `${key} debe ser texto` };
      }
      break;
    }

    case 'number': {
      const num = Number(value);
      if (isNaN(num)) {
        return { key, message: `${key} debe ser un número válido` };
      }
      break;
    }

    case 'boolean': {
      if (typeof value !== 'boolean') {
        const strVal = String(value).toLowerCase();
        if (strVal !== 'true' && strVal !== 'false' && value !== 1 && value !== 0) {
          return { key, message: `${key} debe ser verdadero o falso` };
        }
      }
      break;
    }

    case 'date': {
      const dateStr = String(value);
      const parsed = new Date(dateStr);
      if (isNaN(parsed.getTime())) {
        return { key, message: `${key} debe ser una fecha válida (YYYY-MM-DD)` };
      }
      break;
    }

    case 'select': {
      if (!options || !options.includes(String(value))) {
        return { key, message: `${key} debe ser una opción válida` };
      }
      break;
    }
  }

  return null;
}

export function normalizeValue(
  value: unknown,
  type: MetaFieldType
): unknown {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  switch (type) {
    case 'string':
      return String(value).trim();

    case 'number':
      return Number(value);

    case 'boolean':
      if (typeof value === 'boolean') return value;
      const strBool = String(value).toLowerCase();
      return strBool === 'true' || value === 1;

    case 'date':
      return String(value).split('T')[0];

    case 'select':
      return String(value);

    default:
      return value;
  }
}

export function getNormalizedMetaValues(
  fields: MetaFieldDefinition[],
  values: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const field of fields) {
    const rawValue = values[field.key];

    if (rawValue === undefined || rawValue === null || rawValue === '') {
      continue;
    }

    const parsed = normalizeValue(rawValue, field.type);
    if (parsed !== undefined) {
      result[field.key] = parsed;
    }
  }

  return result;
}

export function inferType(value: unknown): MetaFieldType {
  if (value === true || value === false) return 'boolean';
  if (typeof value === 'number') return 'number';
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!isNaN(parsed) && value.includes('-')) return 'date';
  }
  return 'string';
}

export function normalizeMeta(
  definitions: MetaFieldDefinition[],
  values: Record<string, unknown>
): NormalizeResult {
  const errors: MetaFieldError[] = [];
  const normalized: Record<string, unknown> = {};

  for (const def of definitions) {
    const rawValue = values[def.key];
    const error = validateField(def.key, rawValue, def);

    if (error) {
      errors.push(error);
    } else {
      const parsed = normalizeValue(rawValue, def.type);
      if (parsed !== undefined) {
        normalized[def.key] = parsed;
      }
    }
  }

  return {
    values: normalized,
    errors,
    isValid: errors.length === 0,
  };
}

export function getDefaultValue(type: MetaFieldType): unknown {
  switch (type) {
    case 'string':
      return '';
    case 'number':
      return '';
    case 'boolean':
      return false;
    case 'date':
      return '';
    case 'select':
      return '';
  }
}

export function isValidType(type: string): type is MetaFieldType {
  return ['string', 'number', 'boolean', 'date', 'select'].includes(type);
}

export interface Schedule {
  type: ScheduleType;
  time?: string;
  intervalHours?: number;
  daysOfWeek?: string[];
  date?: Date;
  startDate?: Date;
}

export interface Block {
  id: string;
  title: string;
  status: string;
  entityId: string;
  parentBlockId?: string | null;
  type: string;
  data: Record<string, unknown>;
  schedule?: Schedule | null;
}

export interface BlockTreeNode extends Block {
  children: BlockTreeNode[];
}

export type EntityType = string;

export interface Entity {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  type: string;
  meta: Record<string, unknown>;
  blocks: Block[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface History {
  id: string;
  entityId: string;
  blockId: string;
  scheduledDate: Date;
  executedAt?: Date;
  status: 'done' | 'missed';
  note?: string;
}

export interface Document {
  id: string;
  entityId: string;
  title: string;
  url: string;
  type: 'pdf' | 'image' | 'note' | 'link';
  createdAt: Date;
}

export interface NavItem {
  label: string;
  icon: string;
  href: string;
}

export interface TimeRemaining {
  nextExecution: Date | null;
  days: number;
  hours: number;
  minutes: number;
}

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
    default:
      return null;
  }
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

      const validDays = schedule.daysOfWeek.map(d => DAY_MAP[d.toLowerCase()]).filter(d => d !== undefined);
      if (validDays.length === 0) return [];

      validDays.sort((a, b) => a - b);
      const { hours, minutes } = parseTime(schedule.time);

      const iterDate = new Date(now);
      iterDate.setDate(now.getDate() - 7);
      iterDate.setHours(hours, minutes, 0, 0);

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

export function getBlockStatus(
  block: Block,
  historyRecords: History[],
  now: Date
): 'pending' | 'done' | 'missed' {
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