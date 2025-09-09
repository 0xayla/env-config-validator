import chalk from 'chalk';
import { BaseReporter } from './base-reporter';
import { ValidationResult } from '../types';

/**
 * Console reporter that outputs validation results to the terminal
 * with colored formatting and detailed error information.
 */
export class ConsoleReporter extends BaseReporter {
  /**
   * Reports validation results to the console with colored output.
   * 
   * @param result - The validation result to report
   * @param options - Optional reporting configuration
   */
  async report(
    result: ValidationResult,
    options: { verbose?: boolean; showWarnings?: boolean } = {}
  ): Promise<void> {
    const { verbose = false, showWarnings = true } = options;

    console.log('\n' + chalk.bold('🔍 Environment Validation Report'));
    console.log(chalk.gray('='.repeat(50)));

    // Summary section
    this.printSummary(result);

    // Errors section
    if (result.errors.length > 0) {
      console.log('\n' + chalk.red.bold('❌ Errors:'));
      result.errors.forEach((error, index) => {
        console.log(chalk.red(`  ${index + 1}. ${error.message}`));
        
        if (verbose && error.context) {
          console.log(chalk.gray('     Context:'), JSON.stringify(error.context, null, 6));
        }
        
        if (error.suggestions && error.suggestions.length > 0) {
          console.log(chalk.yellow('     Suggestions:'));
          error.suggestions.forEach(suggestion => {
            console.log(chalk.yellow(`       • ${suggestion}`));
          });
        }
      });
    }

    // Warnings section
    if (showWarnings && result.warnings.length > 0) {
      console.log('\n' + chalk.yellow.bold('⚠️  Warnings:'));
      result.warnings.forEach((warning, index) => {
        console.log(chalk.yellow(`  ${index + 1}. ${warning}`));
      });
    }

    // Success message
    if (result.isValid) {
      console.log('\n' + chalk.green.bold('✅ All validations passed!'));
    }

    // Detailed variable information in verbose mode
    if (verbose && result.validatedVariables) {
      console.log('\n' + chalk.blue.bold('📋 Validated Variables:'));
      Object.entries(result.validatedVariables).forEach(([key, value]) => {
        const displayValue = this.formatValue(value);
        console.log(chalk.blue(`  ${key}: ${displayValue}`));
      });
    }

    console.log('\n' + chalk.gray('='.repeat(50)));
  }

  /**
   * Prints a formatted summary of the validation results.
   * 
   * @param result - The validation result
   */
  private printSummary(result: ValidationResult): void {
    console.log('\n' + chalk.bold('📊 Summary:'));
    
    if (result.summary) {
      console.log(`  ${chalk.cyan('Total variables:')} ${result.summary.total}`);
      console.log(`  ${chalk.green('Validated:')} ${result.summary.validated}`);
      console.log(`  ${chalk.red('Errors:')} ${result.summary.errors}`);
      console.log(`  ${chalk.yellow('Warnings:')} ${result.summary.warnings}`);
    }

    const statusIcon = result.isValid ? '✅' : '❌';
    const statusColor = result.isValid ? chalk.green : chalk.red;
    const statusText = result.isValid ? 'PASSED' : 'FAILED';
    
    console.log(`\n  ${statusIcon} ${statusColor.bold(`Validation ${statusText}`)}`);
  }

  /**
   * Formats a value for display, handling different types appropriately.
   * 
   * @param value - The value to format
   * @returns Formatted string representation of the value
   */
  private formatValue(value: any): string {
    if (value === null) return chalk.gray('null');
    if (value === undefined) return chalk.gray('undefined');
    if (typeof value === 'string') return chalk.green(`"${value}"`);
    if (typeof value === 'number') return chalk.blue(value.toString());
    if (typeof value === 'boolean') return chalk.magenta(value.toString());
    if (Array.isArray(value)) return chalk.cyan(`[${value.length} items]`);
    if (typeof value === 'object') return chalk.cyan(`{${Object.keys(value).length} properties}`);
    return String(value);
  }

  /**
   * Prints validation results in a compact table format.
   * 
   * @param result - The validation result
   */
  printTable(result: ValidationResult): void {
    if (!result.validatedVariables) return;

    console.log('\n' + chalk.bold('📋 Variable Status:'));
    console.log(chalk.gray('┌─' + '─'.repeat(30) + '┬─' + '─'.repeat(20) + '┬─' + '─'.repeat(10) + '┐'));
    console.log(
      chalk.gray('│ ') + 
      chalk.bold('Variable'.padEnd(30)) + 
      chalk.gray('│ ') + 
      chalk.bold('Value'.padEnd(20)) + 
      chalk.gray('│ ') + 
      chalk.bold('Status'.padEnd(10)) + 
      chalk.gray('│')
    );
    console.log(chalk.gray('├─' + '─'.repeat(30) + '┼─' + '─'.repeat(20) + '┼─' + '─'.repeat(10) + '┤'));

    Object.entries(result.validatedVariables).forEach(([key, value]) => {
      const truncatedKey = key.length > 28 ? key.substring(0, 25) + '...' : key;
      const displayValue = this.formatValue(value);
      const truncatedValue = displayValue.length > 18 ? displayValue.substring(0, 15) + '...' : displayValue;
      const status = chalk.green('✓ Valid');

      console.log(
        chalk.gray('│ ') + 
        truncatedKey.padEnd(30) + 
        chalk.gray('│ ') + 
        truncatedValue.padEnd(20) + 
        chalk.gray('│ ') + 
        status.padEnd(10) + 
        chalk.gray('│')
      );
    });

    console.log(chalk.gray('└─' + '─'.repeat(30) + '┴─' + '─'.repeat(20) + '┴─' + '─'.repeat(10) + '┘'));
  }
}