export class ParserError extends Error {
  public readonly code: string;
  public readonly line?: number;
  public readonly column?: number;
  public readonly filename?: string;

  constructor(
    message: string,
    code: string,
    filename?: string,
    line?: number,
    column?: number
  ) {
    super(message);
    this.name = 'ParserError';
    this.code = code;
    this.filename = filename;
    this.line = line;
    this.column = column;

    // Maintains proper stack trace for where our error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ParserError);
    }
  }

  public toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      filename: this.filename,
      line: this.line,
      column: this.column,
      stack: this.stack
    };
  }
}