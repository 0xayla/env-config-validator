export class ValidationError extends Error {
  public readonly field: string;
  public readonly code: string;
  public readonly severity: 'error' | 'warning';

  constructor(
    message: string,
    field: string,
    code: string,
    severity: 'error' | 'warning' = 'error'
  ) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
    this.code = code;
    this.severity = severity;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ValidationError);
    }
  }

  toJSON(): Record<string, any> {
    return {
      name: this.name,
      message: this.message,
      field: this.field,
      code: this.code,
      severity: this.severity,
      stack: this.stack
    };
  }

  toString(): string {
    return `${this.severity.toUpperCase()}: ${this.message} (field: ${this.field}, code: ${this.code})`;
  }
}