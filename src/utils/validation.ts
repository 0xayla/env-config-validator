import { Schema, ValidationResult, FieldSchema } from '../types/schema';
import { ValidationError } from '../errors/validation-error';
import { SchemaError } from '../errors/schema-error';

export class Validator {
  private schema: Schema;

  constructor(schema: Schema) {
    this.validateSchema(schema);
    this.schema = schema;
  }

  private validateSchema(schema: Schema): void {
    if (!schema.fields || typeof schema.fields !== 'object') {
      throw new SchemaError('Schema must contain a fields object');
    }

    for (const [fieldName, fieldSchema] of Object.entries(schema.fields)) {
      this.validateFieldSchema(fieldName, fieldSchema);
    }
  }

  private validateFieldSchema(fieldName: string, fieldSchema: FieldSchema): void {
    if (!fieldSchema.type) {
      throw new SchemaError(`Field '${fieldName}' must specify a type`);
    }

    const validTypes = ['string', 'number', 'boolean', 'array'];
    if (!validTypes.includes(fieldSchema.type)) {
      throw new SchemaError(
        `Field '${fieldName}' has invalid type '${fieldSchema.type}'. Valid types: ${validTypes.join(', ')}`
      );
    }
  }

  validate(data: Record<string, any>): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: string[] = [];

    // Check for missing required fields
    this.validateRequiredFields(data, errors);

    // Validate existing fields
    this.validateExistingFields(data, errors, warnings);

    // Check for unknown fields
    this.checkUnknownFields(data, warnings);

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  private validateRequiredFields(data: Record<string, any>, errors: ValidationError[]): void {
    for (const [fieldName, fieldSchema] of Object.entries(this.schema.fields)) {
      if (fieldSchema.required && !(fieldName in data)) {
        errors.push(new ValidationError(
          `Missing required field: ${fieldName}`,
          fieldName,
          'MISSING_REQUIRED'
        ));
      }
    }
  }

  private validateExistingFields(
    data: Record<string, any>,
    errors: ValidationError[],
    warnings: string[]
  ): void {
    for (const [fieldName, value] of Object.entries(data)) {
      const fieldSchema = this.schema.fields[fieldName];
      
      if (!fieldSchema) {
        continue; // Will be handled in checkUnknownFields
      }

      try {
        this.validateFieldValue(fieldName, value, fieldSchema, errors);
      } catch (error) {
        errors.push(new ValidationError(
          `Validation error for field '${fieldName}': ${error.message}`,
          fieldName,
          'VALIDATION_ERROR'
        ));
      }
    }
  }

  private validateFieldValue(
    fieldName: string,
    value: any,
    fieldSchema: FieldSchema,
    errors: ValidationError[]
  ): void {
    // Type validation
    if (!this.isValidType(value, fieldSchema.type)) {
      errors.push(new ValidationError(
        `Field '${fieldName}' expected type '${fieldSchema.type}' but got '${typeof value}'`,
        fieldName,
        'TYPE_MISMATCH'
      ));
      return;
    }

    // Pattern validation for strings
    if (fieldSchema.type === 'string' && fieldSchema.pattern) {
      const regex = new RegExp(fieldSchema.pattern);
      if (!regex.test(value as string)) {
        errors.push(new ValidationError(
          `Field '${fieldName}' does not match required pattern: ${fieldSchema.pattern}`,
          fieldName,
          'PATTERN_MISMATCH'
        ));
      }
    }

    // Range validation for numbers
    if (fieldSchema.type === 'number') {
      this.validateNumberRange(fieldName, value as number, fieldSchema, errors);
    }

    // Array validation
    if (fieldSchema.type === 'array' && fieldSchema.items) {
      this.validateArrayItems(fieldName, value as any[], fieldSchema, errors);
    }
  }

  private validateNumberRange(
    fieldName: string,
    value: number,
    fieldSchema: FieldSchema,
    errors: ValidationError[]
  ): void {
    if (fieldSchema.min !== undefined && value < fieldSchema.min) {
      errors.push(new ValidationError(
        `Field '${fieldName}' value ${value} is below minimum ${fieldSchema.min}`,
        fieldName,
        'BELOW_MINIMUM'
      ));
    }

    if (fieldSchema.max !== undefined && value > fieldSchema.max) {
      errors.push(new ValidationError(
        `Field '${fieldName}' value ${value} is above maximum ${fieldSchema.max}`,
        fieldName,
        'ABOVE_MAXIMUM'
      ));
    }
  }

  private validateArrayItems(
    fieldName: string,
    value: any[],
    fieldSchema: FieldSchema,
    errors: ValidationError[]
  ): void {
    if (!fieldSchema.items) return;

    value.forEach((item, index) => {
      if (!this.isValidType(item, fieldSchema.items!.type)) {
        errors.push(new ValidationError(
          `Field '${fieldName}[${index}]' expected type '${fieldSchema.items!.type}' but got '${typeof item}'`,
          `${fieldName}[${index}]`,
          'TYPE_MISMATCH'
        ));
      }
    });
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
      default:
        return false;
    }
  }

  private checkUnknownFields(data: Record<string, any>, warnings: string[]): void {
    for (const fieldName of Object.keys(data)) {
      if (!this.schema.fields[fieldName]) {
        warnings.push(`Unknown field '${fieldName}' found in configuration`);
      }
    }
  }
}