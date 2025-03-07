import * as fs from 'fs';
import * as path from 'path';
import { SchemaError } from '../errors/schema-error';
import { ValidationSchema } from '../types/schema';

export interface SchemaLoaderOptions {
  schemaPath?: string;
  autoDiscovery?: boolean;
  defaultSchema?: ValidationSchema;
}

export class SchemaLoader {
  private static readonly DEFAULT_SCHEMA_FILES = [
    'env-schema.json',
    'environment-schema.json',
    '.env-schema.json',
    'config/env-schema.json'
  ];

  constructor(private options: SchemaLoaderOptions = {}) {}

  async loadSchema(): Promise<ValidationSchema> {
    if (this.options.schemaPath) {
      return this.loadSchemaFromPath(this.options.schemaPath);
    }

    if (this.options.autoDiscovery) {
      const discoveredSchema = await this.discoverSchema();
      if (discoveredSchema) {
        return discoveredSchema;
      }
    }

    if (this.options.defaultSchema) {
      return this.options.defaultSchema;
    }

    throw new SchemaError('No schema found. Provide a schema path or enable auto-discovery.');
  }

  private async loadSchemaFromPath(schemaPath: string): Promise<ValidationSchema> {
    try {
      if (!fs.existsSync(schemaPath)) {
        throw new SchemaError(`Schema file not found: ${schemaPath}`);
      }

      const content = await fs.promises.readFile(schemaPath, 'utf-8');
      const schema = JSON.parse(content) as ValidationSchema;
      
      this.validateSchemaStructure(schema);
      return schema;
    } catch (error) {
      if (error instanceof SchemaError) {
        throw error;
      }
      throw new SchemaError(`Failed to load schema from ${schemaPath}: ${error.message}`);
    }
  }

  private async discoverSchema(): Promise<ValidationSchema | null> {
    for (const schemaFile of SchemaLoader.DEFAULT_SCHEMA_FILES) {
      const fullPath = path.resolve(process.cwd(), schemaFile);
      if (fs.existsSync(fullPath)) {
        try {
          return await this.loadSchemaFromPath(fullPath);
        } catch (error) {
          // Continue to next file if current one fails
          console.warn(`Failed to load discovered schema ${schemaFile}: ${error.message}`);
        }
      }
    }
    return null;
  }

  private validateSchemaStructure(schema: any): void {
    if (!schema || typeof schema !== 'object') {
      throw new SchemaError('Schema must be a valid object');
    }

    if (!schema.variables || typeof schema.variables !== 'object') {
      throw new SchemaError('Schema must contain a "variables" object');
    }

    // Validate each variable definition
    for (const [key, value] of Object.entries(schema.variables)) {
      if (!value || typeof value !== 'object') {
        throw new SchemaError(`Invalid variable definition for "${key}"`);
      }
    }
  }
}