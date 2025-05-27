import { ValidationError } from '../errors';
import { ValidationResult } from '../types';

export interface ValidationReporter {
  report(results: ValidationResult[]): Promise<void>;
  reportError(error: ValidationError): Promise<void>;
  reportSuccess(message: string): Promise<void>;
}

export abstract class BaseValidationReporter implements ValidationReporter {
  abstract report(results: ValidationResult[]): Promise<void>;
  abstract reportError(error: ValidationError): Promise<void>;
  abstract reportSuccess(message: string): Promise<void>;

  protected formatValidationResult(result: ValidationResult): string {
    const { filePath, isValid, errors } = result;
    
    if (isValid) {
      return `✓ ${filePath}: Valid`;
    }

    const errorMessages = errors.map(error => `  - ${error.message}`).join('\n');
    return `✗ ${filePath}: Invalid\n${errorMessages}`;
  }

  protected countErrors(results: ValidationResult[]): number {
    return results.reduce((count, result) => count + result.errors.length, 0);
  }

  protected getFailedFiles(results: ValidationResult[]): ValidationResult[] {
    return results.filter(result => !result.isValid);
  }
}