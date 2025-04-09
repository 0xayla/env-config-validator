import { BaseValidator } from './base-validator';
import { ValidationResult, SchemaDefinition, ConfigValue } from '../types';
import { ValidationError } from '../errors/validation-error';

export class JsonValidator extends BaseValidator {
  validateFormat(data: Record<string, ConfigValue>): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: string[] = [];

    // Check for JSON-specific issues
    this.validateJsonStructure(data, errors, warnings);
    
    // Perform base validation
    const baseResult = super.validate(data, this.schema);
    errors.push(...baseResult.errors);
    warnings.push(...baseResult.warnings);

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  private validateJsonStructure(
    data: Record<string, ConfigValue>,
    errors: ValidationError[],
    warnings: string[] 
  ): void {
    // Check for potential precision issues with large numbers
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'number' && !Number.isSafeInteger(value) && Number.isInteger(value)) {
        warnings.push(`Property '${key}' contains a large integer that may lose precision in JSON. Consider using a string representation.`);
      }

      // Warn about potential date string issues
      if (typeof value === 'string' && this.isDateLikeString(value)) {
        const schemaType = this.schema.properties[key]?.type;
        if (schemaType === 'date' || schemaType === 'datetime') {
          warnings.push(`Property '${key}' appears to be a date string. Ensure it follows ISO 8601 format for consistency.`);
        }
      }

      // Check for undefined values (which become null in JSON)
      if (value === null && this.schema.properties[key]) {
        const isRequired = this.schema.properties[key].required;
        if (isRequired) {
          errors.push(new ValidationError(
            `Required property '${key}' is null. JSON doesn't support undefined values.`,
            key
          ));
        } else {
          warnings.push(`Property '${key}' is null. Consider omitting optional null properties to reduce JSON size.`);
        }
      }
    }
  }

  private isDateLikeString(value: string): boolean {
    // Simple check for ISO date patterns
    const datePatterns = [
      /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, // ISO datetime
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/ // Common datetime format
    ];

    return datePatterns.some(pattern => pattern.test(value));
  }

  protected validateTypeSpecific(value: ConfigValue, key: string, expectedType: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (expectedType === 'integer' && typeof value === 'number' && !Number.isInteger(value)) {
      errors.push(new ValidationError(
        `Property '${key}' expected integer but got floating point number`,
        key
      ));
    }

    if (expectedType === 'string' && typeof value === 'number') {
      errors.push(new ValidationError(
        `Property '${key}' expected string but got number. JSON numbers cannot be automatically converted to strings.`,
        key
      ));
    }

    return errors;
  }
}