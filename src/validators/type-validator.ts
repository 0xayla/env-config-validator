import { VariableType, ValidationRule } from '../types';
import { ValidationError } from '../errors';

export class TypeValidator {
  private static readonly TYPE_PATTERNS = {
    string: () => true,
    number: (value: string) => !isNaN(Number(value)) && value.trim() !== '',
    boolean: (value: string) => ['true', 'false', '1', '0', 'yes', 'no'].includes(value.toLowerCase()),
    url: (value: string) => {
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    },
    email: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    port: (value: string) => {
      const num = Number(value);
      return !isNaN(num) && num >= 1 && num <= 65535 && Number.isInteger(num);
    },
    json: (value: string) => {
      try {
        JSON.parse(value);
        return true;
      } catch {
        return false;
      }
    },
    uuid: (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  };

  static validateType(value: string, type: VariableType, variableName: string): void {
    if (value === undefined || value === null) {
      throw new ValidationError(
        `Variable '${variableName}' is required but not provided`,
        variableName
      );
    }

    const validator = this.TYPE_PATTERNS[type];
    if (!validator) {
      throw new ValidationError(
        `Unsupported variable type '${type}' for variable '${variableName}'`,
        variableName
      );
    }

    if (!validator(value)) {
      const suggestion = this.getTypeSuggestion(type, value);
      throw new ValidationError(
        `Variable '${variableName}' has invalid ${type} format: '${value}'${suggestion ? `. ${suggestion}` : ''}`,
        variableName
      );
    }
  }

  static validateRule(value: string, rule: ValidationRule, variableName: string): void {
    try {
      switch (rule.type) {
        case 'min_length':
          if (value.length < rule.value) {
            throw new ValidationError(
              `Variable '${variableName}' must be at least ${rule.value} characters long (current: ${value.length})`,
              variableName
            );
          }
          break;

        case 'max_length':
          if (value.length > rule.value) {
            throw new ValidationError(
              `Variable '${variableName}' must be at most ${rule.value} characters long (current: ${value.length})`,
              variableName
            );
          }
          break;

        case 'pattern':
          const regex = new RegExp(rule.value);
          if (!regex.test(value)) {
            throw new ValidationError(
              `Variable '${variableName}' does not match required pattern: ${rule.value}`,
              variableName
            );
          }
          break;

        case 'enum':
          if (!rule.values?.includes(value)) {
            throw new ValidationError(
              `Variable '${variableName}' must be one of: ${rule.values?.join(', ')} (current: '${value}')`,
              variableName
            );
          }
          break;

        case 'min_value':
          const minNum = Number(value);
          if (isNaN(minNum) || minNum < rule.value) {
            throw new ValidationError(
              `Variable '${variableName}' must be at least ${rule.value} (current: ${value})`,
              variableName
            );
          }
          break;

        case 'max_value':
          const maxNum = Number(value);
          if (isNaN(maxNum) || maxNum > rule.value) {
            throw new ValidationError(
              `Variable '${variableName}' must be at most ${rule.value} (current: ${value})`,
              variableName
            );
          }
          break;

        default:
          throw new ValidationError(
            `Unknown validation rule type: ${(rule as any).type}`,
            variableName
          );
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new ValidationError(
        `Failed to validate rule '${rule.type}' for variable '${variableName}': ${error instanceof Error ? error.message : 'Unknown error'}`,
        variableName
      );
    }
  }

  private static getTypeSuggestion(type: VariableType, value: string): string | null {
    switch (type) {
      case 'boolean':
        return 'Expected: true, false, 1, 0, yes, or no';
      case 'number':
        return 'Expected a valid numeric value';
      case 'port':
        return 'Expected a number between 1 and 65535';
      case 'email':
        return 'Expected format: user@domain.com';
      case 'url':
        return 'Expected format: https://example.com';
      case 'uuid':
        return 'Expected format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx';
      case 'json':
        return 'Expected valid JSON string';
      default:
        return null;
    }
  }

  static getAvailableTypes(): VariableType[] {
    return Object.keys(this.TYPE_PATTERNS) as VariableType[];
  }
}