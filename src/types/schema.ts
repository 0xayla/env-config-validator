export interface SchemaField {
  type: 'string' | 'number' | 'boolean' | 'array';
  required?: boolean;
  default?: any;
  pattern?: string;
  min?: number;
  max?: number;
  enum?: string[];
  description?: string;
}

export interface ValidationSchema {
  [key: string]: SchemaField;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
  expected?: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}

export interface ValidatorOptions {
  strict?: boolean;
  allowUnknown?: boolean;
  format?: 'env' | 'yaml' | 'json';
  schemaPath?: string;
}