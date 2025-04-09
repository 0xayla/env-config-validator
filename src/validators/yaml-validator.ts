import { BaseValidator } from './base-validator';
import { ValidationResult, SchemaDefinition, ConfigValue } from '../types';
import { ValidationError } from '../errors/validation-error';

export class YamlValidator extends BaseValidator {
  validateFormat(data: Record<string, ConfigValue>): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: string[] = [];

    // Check for YAML-specific issues
    this.validateYamlStructure(data, errors, warnings);
    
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

  private validateYamlStructure(
    data: Record<string, ConfigValue>,
    errors: ValidationError[],
    warnings: string[]
  ): void {
    // Check for null values that might be YAML parsing artifacts
    for (const [key, value] of Object.entries(data)) {
      if (value === null && this.schema.properties[key]?.required) {
        errors.push(new ValidationError(
          `Required property '${key}' is null - check YAML formatting`,
          key
        ));
      }

      // Warn about potential boolean string confusion
      if (typeof value === 'string' && ['true', 'false', 'yes', 'no', 'on', 'off'].includes(value.toLowerCase())) {
        const schemaType = this.schema.properties[key]?.type;
        if (schemaType === 'boolean') {
          warnings.push(`Property '${key}' appears to be a string representation of a boolean. Consider using unquoted boolean values in YAML.`);
        }
      }

      // Check for multiline strings without proper YAML formatting
      if (typeof value === 'string' && value.includes('\n')) {
        warnings.push(`Property '${key}' contains newlines. Consider using YAML multiline syntax (|, >, |-, >-) for better readability.`);
      }
    }
  }

  protected validateTypeSpecific(value: ConfigValue, key: string, expectedType: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (expectedType === 'array' && typeof value === 'string') {
      // YAML might parse comma-separated values as strings
      if (value.includes(',')) {
        errors.push(new ValidationError(
          `Property '${key}' expected array but got comma-separated string. Use YAML array syntax: [item1, item2] or\n- item1\n- item2`,
          key
        ));
      }
    }

    if (expectedType === 'number' && typeof value === 'string' && !isNaN(Number(value))) {
      errors.push(new ValidationError(
        `Property '${key}' expected number but got quoted string. Remove quotes around numeric values in YAML.`,
        key
      ));
    }

    return errors;
  }
}