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
  date: Date;
  status: 'done' | 'missed';
  note?: Record<string, unknown>;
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