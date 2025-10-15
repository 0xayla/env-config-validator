import { ValidationResult } from '../types';
import { ValidationError } from '../errors';

/**
 * Common validation utilities used across different validators
 */
export class CommonValidation {
  /**
   * Validates that a value is not null or undefined
   */
  static validateRequired(value: any, fieldName: string): void {
    if (value === null || value === undefined) {
      throw new ValidationError(`Field '${fieldName}' is required but was not provided`);
    }
  }

  /**
   * Validates string length constraints
   */
  static validateStringLength(
    value: string,
    fieldName: string,
    minLength?: number,
    maxLength?: number
  ): void {
    if (minLength !== undefined && value.length < minLength) {
      throw new ValidationError(
        `Field '${fieldName}' must be at least ${minLength} characters long, got ${value.length}`
      );
    }

    if (maxLength !== undefined && value.length > maxLength) {
      throw new ValidationError(
        `Field '${fieldName}' must be at most ${maxLength} characters long, got ${value.length}`
      );
    }
  }

  /**
   * Validates numeric range constraints
   */
  static validateNumericRange(
    value: number,
    fieldName: string,
    min?: number,
    max?: number
  ): void {
    if (min !== undefined && value < min) {
      throw new ValidationError(
        `Field '${fieldName}' must be at least ${min}, got ${value}`
      );
    }

    if (max !== undefined && value > max) {
      throw new ValidationError(
        `Field '${fieldName}' must be at most ${max}, got ${value}`
      );
    }
  }

  /**
   * Validates that a value matches one of the allowed values
   */
  static validateEnum(
    value: string,
    fieldName: string,
    allowedValues: string[]
  ): void {
    if (!allowedValues.includes(value)) {
      throw new ValidationError(
        `Field '${fieldName}' must be one of [${allowedValues.join(', ')}], got '${value}'`
      );
    }
  }

  /**
   * Validates that a value matches a regex pattern
   */
  static validatePattern(
    value: string,
    fieldName: string,
    pattern: RegExp,
    patternDescription?: string
  ): void {
    if (!pattern.test(value)) {
      const description = patternDescription || pattern.toString();
      throw new ValidationError(
        `Field '${fieldName}' does not match required pattern ${description}, got '${value}'`
      );
    }
  }

  /**
   * Sanitizes input by trimming whitespace and normalizing case
   */
  static sanitizeInput(value: string, options?: {
    trim?: boolean;
    toLowerCase?: boolean;
    toUpperCase?: boolean;
  }): string {
    let result = value;

    if (options?.trim !== false) {
      result = result.trim();
    }

    if (options?.toLowerCase) {
      result = result.toLowerCase();
    }

    if (options?.toUpperCase) {
      result = result.toUpperCase();
    }

    return result;
  }

  /**
   * Converts string boolean representations to actual boolean values
   */
  static parseBoolean(value: string): boolean {
    const normalizedValue = value.toLowerCase().trim();
    
    switch (normalizedValue) {
      case 'true':
      case '1':
      case 'yes':
      case 'on':
        return true;
      case 'false':
      case '0':
      case 'no':
      case 'off':
        return false;
      default:
        throw new ValidationError(`Cannot parse '${value}' as boolean`);
    }
  }

  /**
   * Safely parses a number with proper error handling
   */
  static parseNumber(value: string, fieldName: string): number {
    const trimmedValue = value.trim();
    
    if (trimmedValue === '') {
      throw new ValidationError(`Field '${fieldName}' cannot be empty when expecting a number`);
    }

    const numValue = Number(trimmedValue);
    
    if (isNaN(numValue)) {
      throw new ValidationError(`Field '${fieldName}' must be a valid number, got '${value}'`);
    }

    if (!isFinite(numValue)) {
      throw new ValidationError(`Field '${fieldName}' must be a finite number, got '${value}'`);
    }

    return numValue;
  }

  /**
   * Creates a comprehensive validation result
   */
  static createValidationResult(
    isValid: boolean,
    errors: ValidationError[] = [],
    warnings: string[] = []
  ): ValidationResult {
    return {
      isValid,
      errors: errors.map(error => ({
        message: error.message,
        field: error.field,
        value: error.value,
        type: 'validation'
      })),
      warnings: warnings.map(warning => ({
        message: warning,
        type: 'warning'
      }))
    };
  }
}