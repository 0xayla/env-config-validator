import { ValidationResult, ValidationError } from '../types';
import { BaseError } from '../errors/base-error';

export interface ReporterOptions {
  verbose?: boolean;
  includeContext?: boolean;
  showTimestamp?: boolean;
  colorize?: boolean;
}

export interface ReportData {
  result: ValidationResult;
  errors: ValidationError[];
  warnings: BaseError[];
  metadata: {
    startTime: Date;
    endTime: Date;
    duration: number;
    filesProcessed: number;
    totalVariables: number;
  };
}

export abstract class BaseReporter {
  protected options: ReporterOptions;

  constructor(options: ReporterOptions = {}) {
    this.options = {
      verbose: false,
      includeContext: true,
      showTimestamp: false,
      colorize: true,
      ...options
    };
  }

  /**
   * Generate the main report
   */
  abstract report(data: ReportData): Promise<string | void>;

  /**
   * Format errors for display
   */
  protected formatErrors(errors: ValidationError[]): string[] {
    return errors.map(error => this.formatError(error));
  }

  /**
   * Format a single error
   */
  protected formatError(error: ValidationError): string {
    const parts = [];
    
    if (this.options.showTimestamp && error.timestamp) {
      parts.push(`[${error.timestamp.toISOString()}]`);
    }

    parts.push(`${error.severity?.toUpperCase() || 'ERROR'}:`);
    parts.push(error.message);

    if (this.options.includeContext && error.context) {
      const contextStr = Object.entries(error.context)
        .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
        .join(', ');
      if (contextStr) {
        parts.push(`(${contextStr})`);
      }
    }

    return parts.join(' ');
  }

  /**
   * Calculate success rate
   */
  protected calculateSuccessRate(data: ReportData): number {
    const { totalVariables } = data.metadata;
    const errorCount = data.errors.length;
    
    if (totalVariables === 0) return 100;
    return Math.round(((totalVariables - errorCount) / totalVariables) * 100);
  }

  /**
   * Format duration for display
   */
  protected formatDuration(duration: number): string {
    if (duration < 1000) {
      return `${duration}ms`;
    }
    return `${(duration / 1000).toFixed(2)}s`;
  }
}