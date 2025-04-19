export interface ValidationOptions {
  strictMode?: boolean;
  allowExtra?: boolean;
  continueOnError?: boolean;
  outputFormat?: 'text' | 'json' | 'table';
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  summary: {
    total: number;
    valid: number;
    invalid: number;
    missing: number;
  };
}

export interface ConfigFile {
  path: string;
  format: 'env' | 'yaml' | 'json';
  variables: Record<string, string>;
}

export interface Parser {
  parse(content: string): Record<string, string>;
  supports(filePath: string): boolean;
}

export interface Validator {
  validate(configFile: ConfigFile, schema?: any): Promise<ValidationResult>;
}

// Re-export type validation types
export * from './variable-types.js';
export * from './schema.js';