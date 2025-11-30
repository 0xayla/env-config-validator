import * as yaml from 'js-yaml';
import { ParserError } from '../errors/parser-error';
import { EnvVariable } from '../types';

export class YamlParser {
  parse(content: string): Record<string, EnvVariable> {
    try {
      const parsed = yaml.load(content) as Record<string, any>;
      
      if (!parsed || typeof parsed !== 'object') {
        throw new ParserError('Invalid YAML structure: expected object at root level');
      }

      return this.flattenYamlObject(parsed);
    } catch (error) {
      if (error instanceof ParserError) {
        throw error;
      }
      throw new ParserError(`Failed to parse YAML: ${error.message}`);
    }
  }

  private flattenYamlObject(
    obj: Record<string, any>,
    prefix = '',
    result: Record<string, EnvVariable> = {}
  ): Record<string, EnvVariable> {
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}_${key.toUpperCase()}` : key.toUpperCase();
      
      if (value === null || value === undefined) {
        result[fullKey] = {
          key: fullKey,
          value: '',
          required: false,
          type: 'string'
        };
      } else if (Array.isArray(value)) {
        // Handle arrays by converting to comma-separated string
        // Special handling for nested objects in arrays
        const arrayValue = value.map(item => {
          if (typeof item === 'object' && item !== null) {
            return JSON.stringify(item);
          }
          return String(item);
        }).join(',');
        
        result[fullKey] = {
          key: fullKey,
          value: arrayValue,
          required: true,
          type: 'string'
        };
      } else if (typeof value === 'object') {
        this.flattenYamlObject(value, fullKey, result);
      } else {
        result[fullKey] = {
          key: fullKey,
          value: String(value),
          required: true,
          type: this.inferType(value)
        };
      }
    }

    return result;
  }

  private inferType(value: any): 'string' | 'number' | 'boolean' {
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'number') return 'number';
    return 'string';
  }

  validateStructure(content: string): boolean {
    try {
      const parsed = yaml.load(content);
      return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed);
    } catch {
      return false;
    }
  }
}