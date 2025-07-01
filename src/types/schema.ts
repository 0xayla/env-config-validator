import { RuleDefinition } from './rules.js';

export interface VariableSchema {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  required?: boolean;
  description?: string;
  default?: any;
  rules?: RuleDefinition[];
}

export interface ConfigSchema {
  version: string;
  variables: VariableSchema[];
  metadata?: {
    name?: string;
    description?: string;
    author?: string;
    version?: string;
  };
}

export interface SchemaValidationOptions {
  strict?: boolean;
  allowUndefined?: boolean;
  customRules?: { [key: string]: any };
}

export interface SchemaValidationResult {
  valid: boolean;
  errors: SchemaValidationError[];
  warnings?: SchemaValidationWarning[];
}

export interface SchemaValidationError {
  variable: string;
  message: string;
  type: 'missing' | 'invalid-type' | 'rule-violation' | 'schema-error';
  value?: any;
  ruleName?: string;
}

export interface SchemaValidationWarning {
  variable: string;
  message: string;
  type: 'deprecated' | 'unused' | 'suggestion';
}