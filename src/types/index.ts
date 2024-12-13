export interface ValidateOptions {
  schema?: string;
  format: string;
  strict: boolean;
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
}

export interface ValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}

export type FileFormat = 'env' | 'yaml' | 'json';
