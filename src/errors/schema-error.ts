export class SchemaError extends Error {
  public readonly code: string;
  public readonly schemaPath?: string;

  constructor(
    message: string,
    code: string,
    schemaPath?: string
  ) {
    super(message);
    this.name = 'SchemaError';
    this.code = code;
    this.schemaPath = schemaPath;

    // Maintains proper stack trace for where our error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, SchemaError);
    }
  }

  public toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      schemaPath: this.schemaPath,
      stack: this.stack
    };
  }
}