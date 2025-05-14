#!/usr/bin/env node

import { runCLI } from './cli';
import { handleError } from './errors';

// Handle uncaught exceptions and rejections
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

try {
  runCLI();
} catch (error) {
  handleError(error as Error);
  process.exit(1);
}

export * from './types';
export * from './parsers';
export * from './validators';
export * from './utils';
export * from './errors';