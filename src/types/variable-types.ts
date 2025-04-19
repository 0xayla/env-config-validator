export type VariableType = 'string' | 'number' | 'boolean' | 'url' | 'email' | 'port' | 'path';

export interface TypeConstraint {
  type: VariableType;
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  enum?: string[];
}

export interface VariableDefinition {
  name: string;
  description?: string;
  constraint: TypeConstraint;
  defaultValue?: string;
}

export interface TypeValidationResult {
  isValid: boolean;
  error?: string;
  convertedValue?: any;
}

export const TYPE_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/.+/,
  port: /^\d{1,5}$/,
  path: /^[\w\-_.\/ ]+$/
} as const;