import { BaseValidator } from './base-validator';
import { EnvValidator } from './env-validator';
import { YamlValidator } from './yaml-validator';
import { JsonValidator } from './json-validator';
import { TypeValidator } from './type-validator';
import { SchemaValidator } from './schema-validator';
import { RuleEngine } from './rule-engine';
import { ValidationContext } from '../types';
import { ValidationError } from '../errors';

type ValidatorConstructor = new (context: ValidationContext) => BaseValidator;

class ValidatorRegistry {
  private validators = new Map<string, ValidatorConstructor>();

  constructor() {
    this.registerDefaultValidators();
  }

  private registerDefaultValidators(): void {
    this.register('env', EnvValidator);
    this.register('.env', EnvValidator);
    this.register('yaml', YamlValidator);
    this.register('yml', YamlValidator);
    this.register('.yaml', YamlValidator);
    this.register('.yml', YamlValidator);
    this.register('json', JsonValidator);
    this.register('.json', JsonValidator);
  }

  register(format: string, validator: ValidatorConstructor): void {
    this.validators.set(format.toLowerCase(), validator);
  }

  getValidator(format: string, context: ValidationContext): BaseValidator {
    const normalizedFormat = format.toLowerCase().replace(/^\./g, '');
    const ValidatorClass = this.validators.get(normalizedFormat) || this.validators.get(`.${normalizedFormat}`);
    
    if (!ValidatorClass) {
      throw new ValidationError(
        `No validator found for format: ${format}`,
        'UNSUPPORTED_FORMAT',
        { format, supportedFormats: Array.from(this.validators.keys()) }
      );
    }

    return new ValidatorClass(context);
  }

  getSupportedFormats(): string[] {
    return Array.from(this.validators.keys()).sort();
  }
}

const validatorRegistry = new ValidatorRegistry();

export {
  BaseValidator,
  EnvValidator,
  YamlValidator,
  JsonValidator,
  TypeValidator,
  SchemaValidator,
  RuleEngine,
  ValidatorRegistry,
  validatorRegistry
};

export function createValidator(format: string, context: ValidationContext): BaseValidator {
  return validatorRegistry.getValidator(format, context);
}

export function registerValidator(format: string, validator: ValidatorConstructor): void {
  validatorRegistry.register(format, validator);
}

export function getSupportedFormats(): string[] {
  return validatorRegistry.getSupportedFormats();
}