import { ValidationError } from '../errors/validation-error';
import { ParserError } from '../errors/parser-error';
import { SchemaError } from '../errors/schema-error';
import { BaseError } from '../errors/base-error';
import { ValidationResult, VariableDefinition } from '../types';

/**
 * Enhanced error handling utilities for the validation pipeline
 */
export class ValidationErrorHandler {
  private errors: BaseError[] = [];
  private warnings: string[] = [];

  /**
   * Add an error to the collection
   */
  addError(error: BaseError): void {
    this.errors.push(error);
  }

  /**
   * Add a warning to the collection
   */
  addWarning(message: string): void {
    this.warnings.push(message);
  }

  /**
   * Check if there are any errors
   */
  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  /**
   * Check if there are any warnings
   */
  hasWarnings(): boolean {
    return this.warnings.length > 0;
  }

  /**
   * Get all errors
   */
  getErrors(): BaseError[] {
    return [...this.errors];
  }

  /**
   * Get all warnings
   */
  getWarnings(): string[] {
    return [...this.warnings];
  }

  /**
   * Clear all errors and warnings
   */
  clear(): void {
    this.errors = [];
    this.warnings = [];
  }

  /**
   * Create a validation result from the current state
   */
  toValidationResult(isValid: boolean = false): ValidationResult {
    return {
      isValid: isValid && !this.hasErrors(),
      errors: this.errors.map(error => ({
        code: error.code,
        message: error.message,
        variable: error instanceof ValidationError ? error.variable : undefined,
        value: error instanceof ValidationError ? error.value : undefined,
        path: error.path
      })),
      warnings: [...this.warnings],
      validatedVariables: []
    };
  }
}

/**
 * Validate variable value against its definition
 */
export function validateVariable(
  name: string,
  value: any,
  definition: VariableDefinition,
  errorHandler: ValidationErrorHandler
): boolean {
  try {
    // Check required
    if (definition.required && (value === undefined || value === null || value === '')) {
      errorHandler.addError(new ValidationError(
        `Required variable '${name}' is missing or empty`,
        'REQUIRED_MISSING',
        name,
        value
      ));
      return false;
    }

    // Skip validation if value is empty and not required
    if (!definition.required && (value === undefined || value === null || value === '')) {
      return true;
    }

    // Type validation
    if (!validateType(value, definition.type)) {
      errorHandler.addError(new ValidationError(
        `Variable '${name}' has invalid type. Expected ${definition.type}, got ${typeof value}`,
        'INVALID_TYPE',
        name,
        value
      ));
      return false;
    }

    // Pattern validation
    if (definition.pattern && typeof value === 'string') {
      const regex = new RegExp(definition.pattern);
      if (!regex.test(value)) {
        errorHandler.addError(new ValidationError(
          `Variable '${name}' does not match required pattern: ${definition.pattern}`,
          'PATTERN_MISMATCH',
          name,
          value
        ));
        return false;
      }
    }

    // Enum validation
    if (definition.enum && !definition.enum.includes(value)) {
      errorHandler.addError(new ValidationError(
        `Variable '${name}' must be one of: ${definition.enum.join(', ')}`,
        'INVALID_ENUM',
        name,
        value
      ));
      return false;
    }

    // Range validation for numbers
    if (typeof value === 'number') {
      if (definition.min !== undefined && value < definition.min) {
        errorHandler.addError(new ValidationError(
          `Variable '${name}' is below minimum value of ${definition.min}`,
          'VALUE_TOO_SMALL',
          name,
          value
        ));
        return false;
      }

      if (definition.max !== undefined && value > definition.max) {
        errorHandler.addError(new ValidationError(
          `Variable '${name}' exceeds maximum value of ${definition.max}`,
          'VALUE_TOO_LARGE',
          name,
          value
        ));
        return false;
      }
    }

    return true;
  } catch (error) {
    errorHandler.addError(new ValidationError(
      `Unexpected error validating variable '${name}': ${error instanceof Error ? error.message : 'Unknown error'}`,
      'VALIDATION_ERROR',
      name,
      value
    ));
    return false;
  }
}

/**
 * Validate type conversion
 */
function validateType(value: any, expectedType: string): boolean {
  switch (expectedType) {
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number' && !isNaN(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'url':
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    case 'email':
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return typeof value === 'string' && emailRegex.test(value);
    case 'port':
      const port = Number(value);
      return Number.isInteger(port) && port >= 0 && port <= 65535;
    default:
      return true; // Unknown type, assume valid
  }
}