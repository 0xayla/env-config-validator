import { BaseError } from './base-error';

export class ValidationError extends BaseError {
  public readonly variableName?: string;
  public readonly suggestions?: string[];

  constructor(message: string, variableName?: string, suggestions?: string[]) {
    super(message);
    this.name = 'ValidationError';
    this.variableName = variableName;
    this.suggestions = suggestions;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      variableName: this.variableName,
      suggestions: this.suggestions,
      stack: this.stack
    };
  }

  toString(): string {
    let result = this.message;
    if (this.suggestions && this.suggestions.length > 0) {
      result += '\n  Suggestions:';
      for (const suggestion of this.suggestions) {
        result += `\n    - ${suggestion}`;
      }
    }
    return result;
  }
}