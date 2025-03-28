import { ValidationError } from '../errors/validation-error';
import { ParserError } from '../errors/parser-error';
import { SchemaError } from '../errors/schema-error';
import { Schema } from '../types/schema';
import { EnvValidator } from '../validators/env-validator';
import { BaseValidator } from '../validators/base-validator';

export interface ValidationOptions {
  strict?: boolean;
  allowExtraFields?: boolean;
  coerceTypes?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings?: string[];
}

export class ValidationService {
  private validator: BaseValidator;

  constructor(schema: Schema, fileType: string) {
    this.validator = this.createValidator(schema, fileType);
  }

  private createValidator(schema: Schema, fileType: string): BaseValidator {
    switch (fileType) {
      case 'env':
        return new EnvValidator(schema);
      default:
        // For now, use EnvValidator as default, will add others later
        return new EnvValidator(schema);
    }
  }

  validate(data: Record<string, any>, options: ValidationOptions = {}): ValidationResult {
    try {
      const errors = this.validator.validate(data);
      const warnings: string[] = [];

      // Check for extra fields if not allowed
      if (!options.allowExtraFields) {
        const schemaFields = new Set(Object.keys(this.validator['schema'].rules || {}));
        const dataFields = new Set(Object.keys(data));
        
        for (const field of dataFields) {
          if (!schemaFields.has(field)) {
            if (options.strict) {
              errors.push(new ValidationError(
                `Unexpected field: ${field}`,
                field
              ));
            } else {
              warnings.push(`Warning: Unexpected field '${field}' found`);
            }
          }
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings: warnings.length > 0 ? warnings : undefined
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [new ValidationError(
          `Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          'validation'
        )]
      };
    }
  }
}

// Legacy function for backward compatibility
export function validateEnvironmentData(
  data: Record<string, any>,
  schema: Schema
): ValidationResult {
  const service = new ValidationService(schema, 'env');
  return service.validate(data);
}

export function createValidationError(message: string, field?: string): ValidationError {
  return new ValidationError(message, field);
}

export function isValidationError(error: Error): error is ValidationError {
  return error instanceof ValidationError;
}

export function isParserError(error: Error): error is ParserError {
  return error instanceof ParserError;
}

export function isSchemaError(error: Error): error is SchemaError {
  return error instanceof SchemaError;
}