import { BaseError } from './base-error';

export interface ValidationContext {
  file?: string;
  line?: number;
  column?: number;
  variable?: string;
  expectedType?: string;
  actualValue?: any;
  rule?: string;
  schema?: string;
}

export class ValidationError extends BaseError {
  public readonly severity: 'error' | 'warning';

  constructor(
    message: string,
    context?: ValidationContext,
    severity: 'error' | 'warning' = 'error'
  ) {
    super(
      message,
      'VALIDATION_ERROR',
      context
    );
    this.severity = severity;
  }

  public static missingVariable(
    variable: string,
    file?: string
  ): ValidationError {
    return new ValidationError(
      `Missing required variable: ${variable}`,
      { variable, file },
      'error'
    );
  }

  public static invalidType(
    variable: string,
    expectedType: string,
    actualValue: any,
    file?: string
  ): ValidationError {
    return new ValidationError(
      `Invalid type for variable '${variable}': expected ${expectedType}, got ${typeof actualValue}`,
      {
        variable,
        expectedType,
        actualValue,
        file
      },
      'error'
    );
  }

  public static ruleViolation(
    variable: string,
    rule: string,
    message: string,
    file?: string
  ): ValidationError {
    return new ValidationError(
      `Rule violation for '${variable}': ${message}`,
      {
        variable,
        rule,
        file
      },
      'warning'
    );
  }

  public getLocationString(): string {
    const context = this.context as ValidationContext;
    if (!context) return '';
    
    let location = '';
    if (context.file) {
      location += context.file;
      if (context.line !== undefined) {
        location += `:${context.line}`;
        if (context.column !== undefined) {
          location += `:${context.column}`;
        }
      }
    }
    return location;
  }
}