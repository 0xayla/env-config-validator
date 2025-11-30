import { EnvVariable } from '../types';
import { ValidationError } from '../errors/validation-error';

export class CommonValidation {
  static validateRequired(variables: Record<string, EnvVariable>, requiredKeys: string[]): ValidationError[] {
    const errors: ValidationError[] = [];
    
    for (const key of requiredKeys) {
      const variable = variables[key];
      if (!variable || !variable.value || variable.value.trim() === '') {
        errors.push(new ValidationError(
          `Missing required variable: ${key}`,
          key,
          'required'
        ));
      }
    }
    
    return errors;
  }

  static validateTypes(variables: Record<string, EnvVariable>): ValidationError[] {
    const errors: ValidationError[] = [];
    
    for (const [key, variable] of Object.entries(variables)) {
      if (!variable.value) continue;
      
      const typeError = this.validateSingleType(variable);
      if (typeError) {
        errors.push(new ValidationError(
          typeError,
          key,
          'type'
        ));
      }
    }
    
    return errors;
  }

  private static validateSingleType(variable: EnvVariable): string | null {
    const { value, type } = variable;
    
    // Handle empty strings for optional variables
    if (!value || value.trim() === '') {
      return variable.required ? `Required variable cannot be empty` : null;
    }
    
    switch (type) {
      case 'number':
        if (isNaN(Number(value)) || value.trim() === '') {
          return `Expected number but got: ${value}`;
        }
        break;
      case 'boolean':
        const lowerValue = value.toLowerCase().trim();
        if (!['true', 'false', '1', '0', 'yes', 'no'].includes(lowerValue)) {
          return `Expected boolean but got: ${value}`;
        }
        break;
      case 'string':
        // Strings are always valid, but check for specific patterns if needed
        break;
      default:
        return `Unknown type: ${type}`;
    }
    
    return null;
  }

  static validateFormat(variable: EnvVariable, pattern?: RegExp): ValidationError | null {
    if (!pattern || !variable.value) return null;
    
    if (!pattern.test(variable.value)) {
      return new ValidationError(
        `Value does not match required format`,
        variable.key,
        'format'
      );
    }
    
    return null;
  }

  static validateRange(
    variable: EnvVariable,
    min?: number,
    max?: number
  ): ValidationError | null {
    if (variable.type !== 'number' || !variable.value) return null;
    
    const numValue = Number(variable.value);
    
    if (min !== undefined && numValue < min) {
      return new ValidationError(
        `Value ${numValue} is below minimum ${min}`,
        variable.key,
        'range'
      );
    }
    
    if (max !== undefined && numValue > max) {
      return new ValidationError(
        `Value ${numValue} is above maximum ${max}`,
        variable.key,
        'range'
      );
    }
    
    return null;
  }

  static sanitizeValue(value: string, type: 'string' | 'number' | 'boolean'): string {
    if (!value) return '';
    
    switch (type) {
      case 'boolean':
        const lower = value.toLowerCase().trim();
        if (['1', 'yes', 'on'].includes(lower)) return 'true';
        if (['0', 'no', 'off'].includes(lower)) return 'false';
        return lower;
      case 'number':
        return value.trim();
      case 'string':
      default:
        return value.trim();
    }
  }
}