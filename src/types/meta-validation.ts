import { MetaFieldDefinition, MetaFieldError } from './meta';

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

export function validateField(
  key: string,
  value: unknown,
  definition: MetaFieldDefinition
): MetaFieldError | null {
  const { type, options, required } = definition;

  if (isEmpty(value)) {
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
  type: string
): unknown {
  if (isEmpty(value)) {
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
  }

  return value;
}

export function getNormalizedMetaValues(
  fields: MetaFieldDefinition[],
  values: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const field of fields) {
    const rawValue = values[field.key];

    if (isEmpty(rawValue)) {
      continue;
    }

    const parsed = normalizeValue(rawValue, field.type);
    if (parsed !== undefined) {
      result[field.key] = parsed;
    }
  }

  return result;
}

export function inferType(value: unknown): string {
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
) {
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

export function getDefaultValue(type: string): unknown {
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
  return '';
}

const META_FIELD_TYPES = ['string', 'number', 'boolean', 'date', 'select'];

export function isValidType(type: string): boolean {
  return META_FIELD_TYPES.includes(type);
}