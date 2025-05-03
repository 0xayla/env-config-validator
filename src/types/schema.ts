export interface VariableDefinition {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'url' | 'email' | 'port';
  required?: boolean;
  description?: string;
  default?: any;
  enum?: any[];
  pattern?: string;
  min?: number;
  max?: number;
  format?: string;
}

export interface SchemaRule {
  type: 'mutually_exclusive' | 'conditional' | 'dependency' | 'custom';
  variables: string[];
  message?: string;
  condition?: string;
  then?: string[];
  requires?: string[];
  validator?: (envData: Record<string, any>, variables: string[]) => ValidationError[] | null;
}

export interface ValidationSchema {
  version?: string;
  name?: string;
  description?: string;
  strict?: boolean;
  variables: Record<string, VariableDefinition>;
  rules?: SchemaRule[];
  metadata?: {
    author?: string;
    created?: string;
    updated?: string;
    tags?: string[];
  };
}

export interface SchemaValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings?: string[];
  summary: {
    totalVariables: number;
    requiredVariables: number;
    validatedVariables: number;
    missingRequired: number;
    invalidValues: number;
  };
}

import { ValidationError } from '../errors/validation-error';