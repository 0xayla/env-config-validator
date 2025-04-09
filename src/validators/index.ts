export { BaseValidator } from './base-validator';
export { EnvValidator } from './env-validator';
export { YamlValidator } from './yaml-validator';
export { JsonValidator } from './json-validator';

import { BaseValidator } from './base-validator';
import { EnvValidator } from './env-validator';
import { YamlValidator } from './yaml-validator';
import { JsonValidator } from './json-validator';
import { SchemaDefinition } from '../types';

export type ValidatorType = 'env' | 'yaml' | 'json';

export function createValidator(type: ValidatorType, schema: SchemaDefinition): BaseValidator {
  switch (type) {
    case 'env':
      return new EnvValidator(schema);
    case 'yaml':
      return new YamlValidator(schema);
    case 'json':
      return new JsonValidator(schema);
    default:
      throw new Error(`Unsupported validator type: ${type}`);
  }
}

export function getValidatorForFile(filePath: string, schema: SchemaDefinition): BaseValidator {
  const extension = filePath.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'env':
      return createValidator('env', schema);
    case 'yml':
    case 'yaml':
      return createValidator('yaml', schema);
    case 'json':
      return createValidator('json', schema);
    default:
      throw new Error(`No validator available for file extension: ${extension}`);
  }
}