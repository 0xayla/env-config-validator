import { BaseError } from './base-error';
import { ValidationResult } from '../types';

export class ValidationError extends BaseError {
  public readonly field?: string;
  public readonly expectedType?: string;
  public readonly actualValue?: any;

  constructor(
    message: string,
    field?: string,
    expectedType?: string,
    actualValue?: any
  ) {
    const details = {
      ...(field && { field }),
      ...(expectedType && { expectedType }),
      ...(actualValue !== undefined && { actualValue })
    };

    super(message, 'VALIDATION_ERROR', Object.keys(details).length > 0 ? details : undefined);
    this.field = field;
    this.expectedType = expectedType;
    this.actualValue = actualValue;
  }

  public static fromValidationResult(result: ValidationResult): ValidationError[] {
    return result.errors.map(error => 
      new ValidationError(
        error.message,
        error.field,
        error.expectedType,
        error.actualValue
      )
    );
  }

  public static missingVariable(variableName: string, filePath: string): ValidationError {
    return new ValidationError(
      `Missing required environment variable: ${variableName}`,
      variableName,
      undefined,
      undefined
    );
  }

  public static invalidType(
    variableName: string,
    expectedType: string,
    actualValue: any
  ): ValidationError {
    return new ValidationError(
      `Invalid type for variable '${variableName}'. Expected ${expectedType}, got ${typeof actualValue}`,
      variableName,
      expectedType,
      actualValue
    );
  }
}