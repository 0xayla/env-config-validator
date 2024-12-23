export interface CliOptions {
  file?: string;
  schema?: string;
  format?: string;
  strict?: boolean;
  verbose?: boolean;
  output?: string;
}

export interface ConfigFile {
  path: string;
  format: 'env' | 'yaml' | 'json';
  content: Record<string, any>;
}

// Re-export schema types
export * from './schema';