import chalk from 'chalk';
import { ValidationError } from '../errors';
import { ValidationResult } from '../types';
import { BaseValidationReporter } from './validation-reporter';

export class ConsoleReporter extends BaseValidationReporter {
  async report(results: ValidationResult[]): Promise<void> {
    console.log();
    console.log(chalk.bold('Environment Configuration Validation Results'));
    console.log(chalk.gray('='.repeat(50)));
    console.log();

    for (const result of results) {
      if (result.isValid) {
        console.log(chalk.green(`✓ ${result.filePath}`));
      } else {
        console.log(chalk.red(`✗ ${result.filePath}`));
        for (const error of result.errors) {
          console.log(chalk.red(`  ${error.message}`));
          if (error.details?.variable) {
            console.log(chalk.gray(`    Variable: ${error.details.variable}`));
          }
          if (error.details?.expected) {
            console.log(chalk.gray(`    Expected: ${error.details.expected}`));
          }
          if (error.details?.received) {
            console.log(chalk.gray(`    Received: ${error.details.received}`));
          }
        }
        console.log();
      }
    }

    this.printSummary(results);
  }

  async reportError(error: ValidationError): Promise<void> {
    console.error(chalk.red('Error:'), error.message);
    if (error.details) {
      console.error(chalk.gray('Details:'), JSON.stringify(error.details, null, 2));
    }
  }

  async reportSuccess(message: string): Promise<void> {
    console.log(chalk.green(message));
  }

  private printSummary(results: ValidationResult[]): void {
    const totalFiles = results.length;
    const failedFiles = this.getFailedFiles(results);
    const totalErrors = this.countErrors(results);

    console.log(chalk.gray('='.repeat(50)));
    
    if (failedFiles.length === 0) {
      console.log(chalk.green(`All ${totalFiles} file(s) passed validation`));
    } else {
      console.log(chalk.red(`${failedFiles.length} of ${totalFiles} file(s) failed validation`));
      console.log(chalk.red(`Total errors: ${totalErrors}`));
    }
    
    console.log();
  }
}