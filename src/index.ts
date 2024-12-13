#!/usr/bin/env node

import { Command } from 'commander';
import { validateConfig } from './commands/validate';
import { version } from '../package.json';

const program = new Command();

program
  .name('env-config-validator')
  .description('A CLI tool that validates environment configuration files against defined schemas')
  .version(version);

program
  .command('validate')
  .description('Validate environment configuration files')
  .argument('<config-file>', 'Path to the configuration file to validate')
  .option('-s, --schema <schema>', 'Path to the validation schema file')
  .option('-f, --format <format>', 'File format (env, yaml, json)', 'auto')
  .option('--strict', 'Enable strict mode validation', false)
  .action(validateConfig);

program.parse();
