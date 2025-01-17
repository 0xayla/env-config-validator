import * as yaml from 'js-yaml';
import * as fs from 'fs';
import { EnvConfig } from '../types';

export interface YamlParseOptions {
  allowNull?: boolean;
  strict?: boolean;
  schema?: yaml.Schema;
}

export class YamlParser {
  private options: YamlParseOptions;

  constructor(options: YamlParseOptions = {}) {
    this.options = {
      allowNull: false,
      strict: true,
      ...options
    };
  }

  parse(filePath: string): EnvConfig {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = yaml.load(content, {
        schema: this.options.schema || yaml.JSON_SCHEMA,
        onWarning: (warning) => {
          if (this.options.strict) {
            throw new Error(`YAML warning: ${warning.message}`);
          }
          console.warn(`YAML warning: ${warning.message}`);
        }
      });

      if (typeof parsed !== 'object' || parsed === null) {
        throw new Error('YAML file must contain an object at root level');
      }

      return this.transformToEnvConfig(parsed as Record<string, any>);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to parse YAML file ${filePath}: ${error.message}`);
      }
      throw new Error(`Failed to parse YAML file ${filePath}: Unknown error`);
    }
  }

  private transformToEnvConfig(data: Record<string, any>): EnvConfig {
    const config: EnvConfig = {};
    
    for (const [key, value] of Object.entries(data)) {
      if (value === null && !this.options.allowNull) {
        throw new Error(`Null value not allowed for key: ${key}`);
      }
      
      if (typeof value === 'object' && value !== null) {
        // Handle nested objects by flattening with underscore notation
        const flattened = this.flattenObject(value, key);
        Object.assign(config, flattened);
      } else {
        config[key] = value?.toString() || '';
      }
    }

    return config;
  }

  private flattenObject(obj: Record<string, any>, prefix: string = ''): EnvConfig {
    const flattened: EnvConfig = {};
    
    for (const [key, value] of Object.entries(obj)) {
      const newKey = prefix ? `${prefix}_${key.toUpperCase()}` : key.toUpperCase();
      
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        Object.assign(flattened, this.flattenObject(value, newKey));
      } else {
        flattened[newKey] = value?.toString() || '';
      }
    }
    
    return flattened;
  }

  validate(filePath: string): boolean {
    try {
      this.parse(filePath);
      return true;
    } catch {
      return false;
    }
  }
}