import { MetaFieldType } from './enums';

export type { MetaFieldType };

export interface MetaFieldDefinition {
  key: string;
  type: MetaFieldType | string;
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