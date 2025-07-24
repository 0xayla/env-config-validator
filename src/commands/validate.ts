import { Command } from 'commander';
import { ValidationContext, ValidationOptions, ValidationResult } from '../types';
import { createValidator, getSupportedFormats } from '../validators';
import { loadSchema } from '../utils/schema-loader';
import { discoverFiles } from '../utils/file-discovery';
import { createReporter } from '../reporters';
import { ValidationError, SchemaError } from '../errors';
import path from 'path';

export const validateCommand = new Command('validate')
  .description('Validate environment configuration files against schema')
  .option('-s, --schema <path>', 'Path to schema file')
  .option('-f, --files <paths...>', 'Environment files to validate')
  .option('-d, --dir <path>', 'Directory to search for environment files', '.')
  .option('-r, --reporter <type>', 'Output format (console, json)', 'console')
  .option('--strict', 'Enable strict validation mode', false)
  .option('--fail-fast', 'Stop on first validation error', false)
  .option('--format <type>', `Force file format (${getSupportedFormats().join(', ')})`)
  .action(async (options) => {
    try {
      await executeValidation(options);
    } catch (error) {
      if (error instanceof ValidationError || error instanceof SchemaError) {
        console.error(`Error: ${error.message}`);
        if (error.details) {
          console.error('Details:', JSON.stringify(error.details, null, 2));
        }
        process.exit(1);
      }
      throw error;
    }
  });

async function executeValidation(options: any): Promise<void> {
  const validationOptions: ValidationOptions = {
    strict: options.strict,
    failFast: options.failFast,
    format: options.format
  };

  // Load schema
  const schema = await loadSchema(options.schema);
  if (!schema) {
    throw new SchemaError('Schema is required for validation', 'MISSING_SCHEMA');
  }

  // Discover files to validate
  const files = options.files || await discoverFiles(options.dir);
  if (!files || files.length === 0) {
    throw new ValidationError('No environment files found to validate', 'NO_FILES_FOUND');
  }

  const reporter = createReporter(options.reporter);
  const results: ValidationResult[] = [];
  let hasErrors = false;

  // Process each file
  for (const filePath of files) {
    try {
      const result = await validateFile(filePath, schema, validationOptions);
      results.push(result);

      if (!result.isValid) {
        hasErrors = true;
        if (validationOptions.failFast) {
          break;
        }
      }
    } catch (error) {
      const errorResult: ValidationResult = {
        filePath,
        isValid: false,
        errors: [{
          type: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error occurred',
          field: undefined,
          value: undefined
        }],
        warnings: [],
        metadata: {
          fileFormat: path.extname(filePath),
          validatedAt: new Date().toISOString(),
          schemaVersion: schema.version
        }
      };
      
      results.push(errorResult);
      hasErrors = true;

      if (validationOptions.failFast) {
        break;
      }
    }
  }

  // Generate report
  await reporter.generate(results);

  // Exit with appropriate code
  if (hasErrors) {
    process.exit(1);
  }
}

async function validateFile(
  filePath: string,
  schema: any,
  options: ValidationOptions
): Promise<ValidationResult> {
  const format = options.format || path.extname(filePath);
  
  const context: ValidationContext = {
    filePath,
    schema,
    options
  };

  const validator = createValidator(format, context);
  return await validator.validate();
}