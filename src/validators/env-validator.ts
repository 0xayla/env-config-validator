import { BaseValidator } from './base-validator';
import { ValidationError } from '../errors/validation-error';
import { Schema } from '../types/schema';

export class EnvValidator extends BaseValidator {
  constructor(schema: Schema) {
    super(schema);
  }

  validate(data: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];

    // Validate required fields
    errors.push(...this.validateRequired(data));

    // Validate rules
    errors.push(...this.validateRules(data));

    // ENV-specific validations
    errors.push(...this.validateEnvSpecificRules(data));

    return errors;
  }

  private validateEnvSpecificRules(data: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];

    // Check for empty string values (common in .env files)
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string' && value.trim() === '') {
        const rule = this.schema.rules?.[key];
        if (rule && rule.required !== false) {
          errors.push(new ValidationError(
            `Environment variable '${key}' cannot be empty`,
            key
          ));
        }
      }
    }

    // Validate boolean conversion for env strings
    for (const [key, rule] of Object.entries(this.schema.rules || {})) {
      if (rule.type === 'boolean' && key in data) {
        const value = data[key];
        if (typeof value === 'string') {
          const normalizedValue = value.toLowerCase();
          if (!['true', 'false', '1', '0', 'yes', 'no'].includes(normalizedValue)) {
            errors.push(new ValidationError(
              `Environment variable '${key}' must be a valid boolean value (true/false, 1/0, yes/no), got '${value}'`,
              key
            ));
          }
        }
      }
    }

    return errors;
  }
}