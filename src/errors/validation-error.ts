import { BaseError } from './base-error';

/**
 * Error thrown during environment variable validation.
 * Provides detailed context and helpful suggestions for resolving validation issues.
 */
export class ValidationError extends BaseError {
  public readonly variable?: string;
  public readonly value?: any;
  public readonly expected?: any;
  public readonly actual?: any;
  public readonly suggestions: string[];
  public readonly severity: 'error' | 'warning';
  public readonly context?: Record<string, any>;

  constructor(
    message: string,
    context?: Record<string, any>,
    suggestions: string[] = [],
    severity: 'error' | 'warning' = 'error'
  ) {
    super(message, 'ValidationError');
    
    this.context = context;
    this.suggestions = suggestions;
    this.severity = severity;
    
    // Extract common properties from context for easier access
    if (context) {
      this.variable = context.variable;
      this.value = context.value;
      this.expected = context.expected;
      this.actual = context.actual;
    }

    // Auto-generate helpful suggestions based on error context
    if (suggestions.length === 0) {
      this.suggestions = this.generateSuggestions();
    }
  }

  /**
   * Generates helpful suggestions based on the error context.
   * 
   * @returns Array of suggestion strings
   */
  private generateSuggestions(): string[] {
    const suggestions: string[] = [];

    if (this.variable && this.expected && this.actual) {
      // Type mismatch suggestions
      if (this.expected === 'number' && this.actual === 'string') {
        suggestions.push(`Convert '${this.variable}' to a number (remove quotes if present)`);
      }
      
      if (this.expected === 'boolean' && this.actual === 'string') {
        suggestions.push(`Use 'true' or 'false' for boolean variable '${this.variable}'`);
      }
      
      if (this.expected === 'array' && this.actual === 'string') {
        suggestions.push(`Convert '${this.variable}' to JSON array format: ["item1", "item2"]`);
      }
    }

    // Missing variable suggestions
    if (this.message.includes('Missing required variable')) {
      suggestions.push(`Add '${this.variable}' to your environment configuration`);
      if (this.expected) {
        suggestions.push(`Expected type: ${this.expected}`);
      }
    }

    // Format validation suggestions
    if (this.message.includes('Invalid format')) {
      const format = this.context?.format;
      switch (format) {
        case 'email':
          suggestions.push('Use a valid email format: user@example.com');
          break;
        case 'url':
          suggestions.push('Use a valid URL format: https://example.com');
          break;
        case 'uuid':
          suggestions.push('Use a valid UUID format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx');
          break;
        case 'ipv4':
          suggestions.push('Use a valid IPv4 address: 192.168.1.1');
          break;
        case 'port':
          suggestions.push('Use a valid port number (1-65535)');
          break;
      }
    }

    // Generic fallback suggestions
    if (suggestions.length === 0) {
      suggestions.push('Check your environment configuration file');
      suggestions.push('Refer to the schema documentation for valid values');
    }

    return suggestions;
  }

  /**
   * Returns a formatted error message with context and suggestions.
   * 
   * @returns Formatted error message
   */
  public getDetailedMessage(): string {
    let message = this.message;

    if (this.context && Object.keys(this.context).length > 0) {
      message += '\n\nContext:';
      Object.entries(this.context).forEach(([key, value]) => {
        message += `\n  ${key}: ${JSON.stringify(value)}`;
      });
    }

    if (this.suggestions.length > 0) {
      message += '\n\nSuggestions:';
      this.suggestions.forEach((suggestion, index) => {
        message += `\n  ${index + 1}. ${suggestion}`;
      });
    }

    return message;
  }

  /**
   * Converts the error to a JSON representation for structured logging.
   * 
   * @returns JSON representation of the error
   */
  public toJSON(): Record<string, any> {
    return {
      name: this.name,
      message: this.message,
      severity: this.severity,
      variable: this.variable,
      value: this.value,
      expected: this.expected,
      actual: this.actual,
      suggestions: this.suggestions,
      context: this.context,
      stack: this.stack
    };
  }
}