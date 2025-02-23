export class ValidationError extends Error {
  public readonly code: string;
  public readonly field?: string;
  public readonly value?: any;

  constructor(
    message: string,
    code: string,
    field?: string,
    value?: any
  ) {
    super(message);
    this.name = 'ValidationError';
    this.code = code;
    this.field = field;
    this.value = value;

    // Maintains proper stack trace for where our error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ValidationError);
    }
  }

  public toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      field: this.field,
      value: this.value,
      stack: this.stack
    };
  }
}