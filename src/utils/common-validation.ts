import { ValidationResult, ValidationError, VariableType } from '../types/index.js';
import { BaseError } from '../errors/base-error.js';

/**
 * Common validation utilities shared across different validators
 */
export class CommonValidationUtils {
  /**
   * Validates that a value matches the expected type
   */
  static validateType(value: string, expectedType: VariableType, variableName: string): ValidationError[] {
    const errors: ValidationError[] = [];

    switch (expectedType) {
      case 'string':
        // String validation (always valid for env vars)
        break;
      case 'number':
        if (isNaN(Number(value))) {
          errors.push({
            variable: variableName,
            message: `Expected number, got "${value}"`,
            value,
            expectedType
          });
        }
        break;
      case 'boolean':
        const booleanValues = ['true', 'false', '1', '0', 'yes', 'no'];
        if (!booleanValues.includes(value.toLowerCase())) {
          errors.push({
            variable: variableName,
            message: `Expected boolean (${booleanValues.join(', ')}), got "${value}"`,
            value,
            expectedType
          });
        }
        break;
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          errors.push({
            variable: variableName,
            message: `Expected valid email address, got "${value}"`,
            value,
            expectedType
          });
        }
        break;
      case 'url':
        try {
          new URL(value);
        } catch {
          errors.push({
            variable: variableName,
            message: `Expected valid URL, got "${value}"`,
            value,
            expectedType
          });
        }
        break;
    }

    return errors;
  }

  /**
   * Validates that required variables are present
   */
  static validateRequired(variables: Record<string, string>, requiredVars: string[]): ValidationError[] {
    const errors: ValidationError[] = [];
    const missingVars = requiredVars.filter(varName => !(varName in variables));

    for (const varName of missingVars) {
      errors.push({
        variable: varName,
        message: `Required variable "${varName}" is missing`,
        value: undefined,
        expectedType: undefined
      });
    }

    return errors;
  }

  /**
   * Validates variable patterns using regex
   */
  static validatePattern(value: string, pattern: RegExp, variableName: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!pattern.test(value)) {
      errors.push({
        variable: variableName,
        message: `Value "${value}" does not match required pattern ${pattern.source}`,
        value,
        expectedType: undefined
      });
    }

    return errors;
  }

  /**
   * Validates that a value is within allowed values
   */
  static validateEnum(value: string, allowedValues: string[], variableName: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!allowedValues.includes(value)) {
      errors.push({
        variable: variableName,
        message: `Value "${value}" is not in allowed values: ${allowedValues.join(', ')}`,
        value,
        expectedType: undefined
      });
    }

    return errors;
  }

  /**
   * Combines multiple validation results into a single result
   */
  static combineResults(...results: ValidationResult[]): ValidationResult {
    const combinedErrors: ValidationError[] = [];
    let isValid = true;

    for (const result of results) {
      if (!result.isValid) {
        isValid = false;
      }
      combinedErrors.push(...result.errors);
    }

    return {
      isValid,
      errors: combinedErrors
    };
  }

  /**
   * Creates a validation result from errors array
   */
  static createResult(errors: ValidationError[]): ValidationResult {
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Sanitizes variable names for logging and error messages
   */
  static sanitizeVariableName(name: string): string {
    return name.replace(/[^a-zA-Z0-9_]/g, '_');
  }

  /**
   * Checks if a value is empty or whitespace only
   */
  static isEmpty(value: string | undefined | null): boolean {
    return !value || value.trim().length === 0;
  }
}