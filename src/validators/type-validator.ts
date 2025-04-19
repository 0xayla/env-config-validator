import { TypeConstraint, TypeValidationResult, TYPE_PATTERNS, VariableType } from '../types/variable-types.js';
import { ValidationError } from '../errors/validation-error.js';

export class TypeValidator {
  static validate(value: string, constraint: TypeConstraint): TypeValidationResult {
    try {
      const convertedValue = this.convertValue(value, constraint.type);
      
      if (!this.validateType(convertedValue, constraint)) {
        return {
          isValid: false,
          error: `Value '${value}' does not match type '${constraint.type}'`
        };
      }

      if (!this.validateConstraints(convertedValue, constraint)) {
        return {
          isValid: false,
          error: this.getConstraintError(value, constraint)
        };
      }

      return {
        isValid: true,
        convertedValue
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Unknown validation error'
      };
    }
  }

  private static convertValue(value: string, type: VariableType): any {
    switch (type) {
      case 'string':
        return value;
      case 'number':
        const num = Number(value);
        if (isNaN(num)) {
          throw new Error(`Cannot convert '${value}' to number`);
        }
        return num;
      case 'boolean':
        const lower = value.toLowerCase();
        if (['true', '1', 'yes', 'on'].includes(lower)) return true;
        if (['false', '0', 'no', 'off'].includes(lower)) return false;
        throw new Error(`Cannot convert '${value}' to boolean`);
      case 'port':
        const port = Number(value);
        if (isNaN(port) || port < 1 || port > 65535) {
          throw new Error(`Invalid port number: ${value}`);
        }
        return port;
      default:
        return value;
    }
  }

  private static validateType(value: any, constraint: TypeConstraint): boolean {
    const { type } = constraint;
    
    switch (type) {
      case 'email':
        return TYPE_PATTERNS.email.test(value as string);
      case 'url':
        return TYPE_PATTERNS.url.test(value as string);
      case 'path':
        return TYPE_PATTERNS.path.test(value as string);
      case 'port':
        return typeof value === 'number' && value >= 1 && value <= 65535;
      default:
        return true;
    }
  }

  private static validateConstraints(value: any, constraint: TypeConstraint): boolean {
    if (constraint.min !== undefined && typeof value === 'number' && value < constraint.min) {
      return false;
    }
    
    if (constraint.max !== undefined && typeof value === 'number' && value > constraint.max) {
      return false;
    }
    
    if (constraint.pattern && typeof value === 'string') {
      return new RegExp(constraint.pattern).test(value);
    }
    
    if (constraint.enum && !constraint.enum.includes(String(value))) {
      return false;
    }
    
    return true;
  }

  private static getConstraintError(value: string, constraint: TypeConstraint): string {
    if (constraint.min !== undefined && typeof value === 'number' && value < constraint.min) {
      return `Value ${value} is below minimum ${constraint.min}`;
    }
    
    if (constraint.max !== undefined && typeof value === 'number' && value > constraint.max) {
      return `Value ${value} is above maximum ${constraint.max}`;
    }
    
    if (constraint.enum) {
      return `Value '${value}' must be one of: ${constraint.enum.join(', ')}`;
    }
    
    return `Value '${value}' does not meet the specified constraints`;
  }
}