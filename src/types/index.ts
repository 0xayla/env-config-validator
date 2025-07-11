export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  metadata: {
    file: string;
    format: string;
    variableCount: number;
    processingTime: number;
  };
}

export interface ValidationError {
  message: string;
  code: string;
  severity: 'error' | 'warning' | 'info';
  variable?: string;
  file?: string;
  line?: number;
  column?: number;
  context?: Record<string, unknown>;
  timestamp?: Date;
  suggestions?: string[];
}

export interface ConfigFile {
  path: string;
  format: 'env' | 'yaml' | 'json';
  content: Record<string, unknown>;
  variables: Record<string, string | number | boolean>;
}

export interface ValidationContext {
  file: ConfigFile;
  schema?: SchemaDefinition;
  options: ValidationOptions;
}

export interface ValidationOptions {
  strict?: boolean;
  allowUndefined?: boolean;
  typeCoercion?: boolean;
  customRules?: string[];
  ignorePatterns?: string[];
  verbose?: boolean;
}

export interface SchemaDefinition {
  version: string;
  variables: Record<string, VariableSchema>;
  rules?: RuleDefinition[];
  metadata?: {
    name?: string;
    description?: string;
    author?: string;
    version?: string;
  };
}

export interface VariableSchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required?: boolean;
  default?: unknown;
  description?: string;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    enum?: unknown[];
    custom?: string;
  };
}

export interface RuleDefinition {
  name: string;
  description?: string;
  severity: 'error' | 'warning' | 'info';
  condition: string;
  message?: string;
}

export * from './cli';
export * from './schema';
export * from './variable-types';
export * from './rules';