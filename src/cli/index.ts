import { Command } from 'commander';
import { validateCommand } from '../commands/validate';
import { version } from '../../package.json';

export function createCLI(): Command {
  const program = new Command();

  program
    .name('env-config-validator')
    .description('A CLI tool that validates environment configuration files against defined schemas')
    .version(version);

  program
    .command('validate')
    .description('Validate environment configuration files against schema')
    .argument('<schema>', 'Path to schema file')
    .argument('[config]', 'Path to config file (optional, will auto-discover if not provided)')
    .option('-f, --format <format>', 'Force specific format (env, yaml, json)', '')
    .option('-s, --strict', 'Enable strict mode validation', false)
    .option('-v, --verbose', 'Show detailed validation output', false)
    .option('--no-color', 'Disable colored output', false)
    .action(validateCommand);

  return program;
}

export function runCLI(): void {
  const program = createCLI();
  program.parse();
}