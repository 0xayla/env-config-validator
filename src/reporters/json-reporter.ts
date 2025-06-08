import { ValidationResult, ValidationError } from '../types/index.js';
import { BaseReporter } from './base-reporter.js';

export interface JsonReportFormat {
  success: boolean;
  timestamp: string;
  summary: {
    totalFiles: number;
    validFiles: number;
    invalidFiles: number;
    totalErrors: number;
    totalWarnings: number;
  };
  results: Array<{
    file: string;
    valid: boolean;
    errors: Array<{
      type: string;
      message: string;
      variable?: string;
      line?: number;
      column?: number;
      severity: 'error' | 'warning';
    }>;
  }>;
}

export class JsonReporter extends BaseReporter {
  generateReport(results: ValidationResult[]): string {
    const report: JsonReportFormat = {
      success: results.every(result => result.valid),
      timestamp: new Date().toISOString(),
      summary: this.generateSummary(results),
      results: results.map(result => ({
        file: result.file,
        valid: result.valid,
        errors: result.errors.map(error => ({
          type: error.constructor.name,
          message: error.message,
          variable: this.extractVariableName(error),
          line: this.extractLineNumber(error),
          column: this.extractColumnNumber(error),
          severity: this.determineSeverity(error)
        }))
      }))
    };

    return JSON.stringify(report, null, 2);
  }

  private generateSummary(results: ValidationResult[]) {
    const totalFiles = results.length;
    const validFiles = results.filter(r => r.valid).length;
    const invalidFiles = totalFiles - validFiles;
    const totalErrors = results.reduce((sum, r) => sum + r.errors.filter(e => this.determineSeverity(e) === 'error').length, 0);
    const totalWarnings = results.reduce((sum, r) => sum + r.errors.filter(e => this.determineSeverity(e) === 'warning').length, 0);

    return {
      totalFiles,
      validFiles,
      invalidFiles,
      totalErrors,
      totalWarnings
    };
  }

  private extractVariableName(error: ValidationError): string | undefined {
    const variableMatch = error.message.match(/variable[\s'"]*([\w_]+)/i);
    return variableMatch ? variableMatch[1] : undefined;
  }

  private extractLineNumber(error: ValidationError): number | undefined {
    if ('line' in error && typeof error.line === 'number') {
      return error.line;
    }
    const lineMatch = error.message.match(/line[\s:]*(\d+)/i);
    return lineMatch ? parseInt(lineMatch[1], 10) : undefined;
  }

  private extractColumnNumber(error: ValidationError): number | undefined {
    if ('column' in error && typeof error.column === 'number') {
      return error.column;
    }
    const columnMatch = error.message.match(/column[\s:]*(\d+)/i);
    return columnMatch ? parseInt(columnMatch[1], 10) : undefined;
  }

  private determineSeverity(error: ValidationError): 'error' | 'warning' {
    // Consider missing required variables as errors, others as warnings
    if (error.message.toLowerCase().includes('required') || 
        error.message.toLowerCase().includes('missing')) {
      return 'error';
    }
    return 'warning';
  }
}