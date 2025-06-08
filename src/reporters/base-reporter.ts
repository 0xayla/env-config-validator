import { ValidationResult } from '../types/index.js';

export abstract class BaseReporter {
  abstract generateReport(results: ValidationResult[]): string;

  protected formatFileCount(count: number, label: string): string {
    return `${count} ${label}${count !== 1 ? 's' : ''}`;
  }

  protected calculateTotalErrors(results: ValidationResult[]): number {
    return results.reduce((total, result) => total + result.errors.length, 0);
  }

  protected getOverallStatus(results: ValidationResult[]): 'passed' | 'failed' {
    return results.every(result => result.valid) ? 'passed' : 'failed';
  }
}