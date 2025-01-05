import { ValidationSchema, ValidationRule, ValidationResult } from '../types/schema';
import { ParsedConfig } from '../parsers';

export class ConfigValidator {
  validate(config: ParsedConfig, schema: ValidationSchema): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const missing: string[] = [];

    // Check required fields
    for (const [key, rule] of Object.entries(schema.fields)) {
      if (rule.required && !(key in config)) {
        missing.push(key);
        errors.push(`Required field '${key}' is missing`);
        continue;
      }

      if (key in config) {
        const fieldErrors = this.validateField(key, config[key], rule);
        errors.push(...fieldErrors);
      }
    }

    // Check for unknown fields if strict mode is enabled
    if (schema.strict) {
      for (const key of Object.keys(config)) {
        if (!(key in schema.fields)) {
          warnings.push(`Unknown field '${key}' found`);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      missing
    };
  }

  private validateField(key: string, value: any, rule: ValidationRule): string[] {
    const errors: string[] = [];

    // Type validation
    if (rule.type && typeof value !== rule.type) {
      errors.push(`Field '${key}' should be of type '${rule.type}', got '${typeof value}'`);
      return errors; // Skip further validation if type is wrong
    }

    // Pattern validation for strings
    if (rule.pattern && typeof value === 'string') {
      const regex = new RegExp(rule.pattern);
      if (!regex.test(value)) {
        errors.push(`Field '${key}' does not match required pattern: ${rule.pattern}`);
      }
    }

    // Min/max validation for numbers
    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors.push(`Field '${key}' must be at least ${rule.min}, got ${value}`);
      }
      if (rule.max !== undefined && value > rule.max) {
        errors.push(`Field '${key}' must be at most ${rule.max}, got ${value}`);
      }
    }

    // Enum validation
    if (rule.enum && !rule.enum.includes(value)) {
      errors.push(`Field '${key}' must be one of: ${rule.enum.join(', ')}, got '${value}'`);
    }

    return errors;
  }
}