import { Schema, ValidationRule, ValidationResult } from '../types';
import { ValidationError } from '../errors';
import { RuleEngine } from './rule-engine';

/**
 * Schema validator that validates environment configuration against defined schemas.
 * Provides comprehensive validation including type checking, format validation,
 * and custom rule enforcement.
 */
export class SchemaValidator {
  private ruleEngine: RuleEngine;

  constructor() {
    this.ruleEngine = new RuleEngine();
  }

  /**
   * Validates environment variables against a schema definition.
   * 
   * @param variables - The environment variables to validate
   * @param schema - The schema definition to validate against
   * @returns Promise resolving to validation results
   * @throws {ValidationError} When schema validation fails
   */
  async validate(
    variables: Record<string, any>,
    schema: Schema
  ): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: string[] = [];
    const validatedVariables: Record<string, any> = {};

    try {
      // Validate required variables
      for (const [key, definition] of Object.entries(schema.variables)) {
        const value = variables[key];
        
        if (definition.required && (value === undefined || value === null)) {
          errors.push(new ValidationError(
            `Missing required variable: ${key}`,
            { variable: key, expected: definition.type }
          ));
          continue;
        }

        if (value !== undefined) {
          // Type validation
          if (!this.validateType(value, definition.type)) {
            errors.push(new ValidationError(
              `Invalid type for variable '${key}': expected ${definition.type}, got ${typeof value}`,
              { variable: key, value, expected: definition.type, actual: typeof value }
            ));
            continue;
          }

          // Format validation
          if (definition.format && !this.validateFormat(value, definition.format)) {
            errors.push(new ValidationError(
              `Invalid format for variable '${key}': expected ${definition.format}`,
              { variable: key, value, format: definition.format }
            ));
            continue;
          }

          // Custom rules validation
          if (definition.rules) {
            const ruleResults = await this.ruleEngine.validateRules(value, definition.rules);
            errors.push(...ruleResults.errors);
            warnings.push(...ruleResults.warnings);
          }

          validatedVariables[key] = value;
        } else if (definition.default !== undefined) {
          validatedVariables[key] = definition.default;
          warnings.push(`Using default value for variable '${key}': ${definition.default}`);
        }
      }

      // Check for unexpected variables
      if (schema.strict) {
        for (const key of Object.keys(variables)) {
          if (!schema.variables[key]) {
            warnings.push(`Unexpected variable found: ${key}`);
          }
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        validatedVariables,
        summary: {
          total: Object.keys(schema.variables).length,
          validated: Object.keys(validatedVariables).length,
          errors: errors.length,
          warnings: warnings.length
        }
      };
    } catch (error) {
      throw new ValidationError(
        `Schema validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { originalError: error }
      );
    }
  }

  /**
   * Validates if a value matches the expected type.
   * 
   * @param value - The value to validate
   * @param expectedType - The expected type
   * @returns True if the value matches the expected type
   */
  private validateType(value: any, expectedType: string): boolean {
    switch (expectedType) {
      case 'string':
        return typeof value === 'string';
      case 'number':
        return typeof value === 'number' && !isNaN(value);
      case 'boolean':
        return typeof value === 'boolean' || value === 'true' || value === 'false';
      case 'array':
        return Array.isArray(value);
      case 'object':
        return typeof value === 'object' && value !== null && !Array.isArray(value);
      default:
        return true;
    }
  }

  /**
   * Validates if a value matches the expected format.
   * 
   * @param value - The value to validate
   * @param format - The expected format
   * @returns True if the value matches the expected format
   */
  private validateFormat(value: any, format: string): boolean {
    const formatRegexes: Record<string, RegExp> = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      url: /^https?:\/\/.+/,
      uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      ipv4: /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/,
      port: /^([1-9]\d{0,3}|[1-5]\d{4}|6[0-4]\d{3}|65[0-4]\d{2}|655[0-2]\d|6553[0-5])$/
    };

    const regex = formatRegexes[format];
    return regex ? regex.test(String(value)) : true;
  }
}