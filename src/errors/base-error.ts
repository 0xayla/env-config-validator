export abstract class BaseError extends Error {
  public readonly code: string;
  public readonly context?: Record<string, unknown>;
  public readonly timestamp: Date;
  public readonly severity: 'error' | 'warning' | 'info';

  constructor(
    message: string,
    code: string,
    context?: Record<string, unknown>,
    severity: 'error' | 'warning' | 'info' = 'error'
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.context = context;
    this.timestamp = new Date();
    this.severity = severity;

    // Ensure the error stack is properly captured
    Error.captureStackTrace?.(this, this.constructor);
  }

  /**
   * Convert error to a structured object for serialization
   */
  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      context: this.context,
      timestamp: this.timestamp.toISOString(),
      severity: this.severity,
      stack: this.stack
    };
  }

  /**
   * Get a user-friendly error message
   */
  getUserMessage(): string {
    return this.message;
  }

  /**
   * Check if this error is recoverable
   */
  isRecoverable(): boolean {
    return this.severity !== 'error';
  }
}