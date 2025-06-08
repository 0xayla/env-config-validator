export { ValidationReporter } from './validation-reporter.js';
export { ConsoleReporter } from './console-reporter.js';
export { JsonReporter, type JsonReportFormat } from './json-reporter.js';
export { BaseReporter } from './base-reporter.js';

export type ReporterType = 'console' | 'json';

export function createReporter(type: ReporterType) {
  switch (type) {
    case 'console':
      return new ConsoleReporter();
    case 'json':
      return new JsonReporter();
    default:
      throw new Error(`Unknown reporter type: ${type}`);
  }
}