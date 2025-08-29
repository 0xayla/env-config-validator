import { BaseError } from './base-error';

export interface ParserContext {
  file: string;
  line?: number;
  column?: number;
  parser: string;
  rawContent?: string;
  cause?: Error;
}

export class ParserError extends BaseError {
  public readonly parser: string;

  constructor(
    message: string,
    context: ParserContext
  ) {
    super(
      message,
      'PARSER_ERROR',
      context
    );
    this.parser = context.parser;
  }

  public static fileNotFound(file: string, parser: string): ParserError {
    return new ParserError(
      `File not found: ${file}`,
      { file, parser }
    );
  }

  public static syntaxError(
    file: string,
    parser: string,
    line?: number,
    column?: number,
    cause?: Error
  ): ParserError {
    return new ParserError(
      `Syntax error in ${file}${line ? ` at line ${line}` : ''}`,
      {
        file,
        parser,
        line,
        column,
        cause
      }
    );
  }

  public static unsupportedFormat(
    file: string,
    parser: string
  ): ParserError {
    return new ParserError(
      `Unsupported file format: ${file}`,
      { file, parser }
    );
  }

  public static readError(
    file: string,
    parser: string,
    cause: Error
  ): ParserError {
    return new ParserError(
      `Failed to read file: ${file}`,
      {
        file,
        parser,
        cause
      }
    );
  }
}