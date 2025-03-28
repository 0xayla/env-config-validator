import { ValidationError } from '../errors/validation-error';
import { Schema, ValidationRule } from '../types/schema';

export abstract class BaseValidator {
  protected schema: Schema;

  constructor(schema: Schema) {
    this.schema = schema;
  }

  protected validateRequired(data: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];
    const requiredFields = this.schema.required || [];

    for (const field of requiredFields) {
      if (!(field in data) || data[field] === undefined || data[field] === null) {
        errors.push(new ValidationError(
          `Missing required field: ${field}`,
          field
        ));
      }
    }

    return errors;
  }

  protected validateRules(data: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];
    const rules = this.schema.rules || {};

    for (const [field, rule] of Object.entries(rules)) {
      const value = data[field];
      const fieldErrors = this.validateField(field, value, rule);
      errors.push(...fieldErrors);
    }

    return errors;
  }

  protected validateField(field: string, value: any, rule: ValidationRule): ValidationError[] {
    const errors: ValidationError[] = [];

    // Type validation
    if (rule.type && value !== undefined) {
      if (!this.isValidType(value, rule.type)) {
        errors.push(new ValidationError(
          `Field '${field}' must be of type ${rule.type}, got ${typeof value}`,
          field
        ));
      }
    }

    // Pattern validation for strings
    if (rule.pattern && typeof value === 'string') {
      const regex = new RegExp(rule.pattern);
      if (!regex.test(value)) {
        errors.push(new ValidationError(
          `Field '${field}' does not match required pattern: ${rule.pattern}`,
          field
        ));
      }
    }

    // Min/Max validation for numbers
    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors.push(new ValidationError(
          `Field '${field}' must be at least ${rule.min}, got ${value}`,
          field
        ));
      }
      if (rule.max !== undefined && value > rule.max) {
        errors.push(new ValidationError(
          `Field '${field}' must be at most ${rule.max}, got ${value}`,
          field
        ));
      }
    }

    // Enum validation
    if (rule.enum && value !== undefined) {
      if (!rule.enum.includes(value)) {
        errors.push(new ValidationError(
          `Field '${field}' must be one of: ${rule.enum.join(', ')}, got ${value}`,
          field
        ));
      }
    }

    return errors;
  }

  private isValidType(value: any, expectedType: string): boolean {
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

  abstract validate(data: Record<string, any>): ValidationError[];
}