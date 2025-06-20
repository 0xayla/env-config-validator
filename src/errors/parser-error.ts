import { BaseError } from './base-error';

export class ParserError extends BaseError {
  public readonly filePath?: string;
  public readonly line?: number;
  public readonly column?: number;
  public readonly parseContext?: string;

  constructor(
    message: string,
    filePath?: string,
    line?: number,
    column?: number,
    parseContext?: string
  ) {
    const details = {
      ...(filePath && { filePath }),
      ...(line !== undefined && { line }),
      ...(column !== undefined && { column }),
      ...(parseContext && { parseContext })
    };

    super(message, 'PARSER_ERROR', Object.keys(details).length > 0 ? details : undefined);
    this.filePath = filePath;
    this.line = line;
    this.column = column;
    this.parseContext = parseContext;
  }

  public static fileNotFound(filePath: string): ParserError {
    return new ParserError(
      `Configuration file not found: ${filePath}`,
      filePath
    );
  }

  public static invalidFormat(
    filePath: string,
    formatType: string,
    parseError?: string
  ): ParserError {
    const message = `Invalid ${formatType} format in file: ${filePath}`;
    const fullMessage = parseError ? `${message}. ${parseError}` : message;
    
    return new ParserError(
      fullMessage,
      filePath,
      undefined,
      undefined,
      formatType
    );
  }

  public static readError(filePath: string, error: Error): ParserError {
    return new ParserError(
      `Failed to read file: ${filePath}. ${error.message}`,
      filePath
    );
  }
}