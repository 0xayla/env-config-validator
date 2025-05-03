import { ValidationSchema, VariableDefinition, SchemaRule } from '../types/schema';
import { ValidationError } from '../errors/validation-error';
import { SchemaError } from '../errors/schema-error';

export class SchemaValidator {
  private schema: ValidationSchema;

  constructor(schema: ValidationSchema) {
    this.schema = schema;
    this.validateSchemaStructure();
  }

  /**
   * Validates the schema structure itself
   */
  private validateSchemaStructure(): void {
    if (!this.schema.variables || typeof this.schema.variables !== 'object') {
      throw new SchemaError('Schema must have a variables object');
    }

    Object.entries(this.schema.variables).forEach(([key, definition]) => {
      this.validateVariableDefinition(key, definition);
    });

    if (this.schema.rules) {
      this.validateSchemaRules();
    }
  }

  /**
   * Validates a single variable definition
   */
  private validateVariableDefinition(key: string, definition: VariableDefinition): void {
    if (!definition.type) {
      throw new SchemaError(`Variable '${key}' must have a type`);
    }

    const validTypes = ['string', 'number', 'boolean', 'array', 'object', 'url', 'email', 'port'];
    if (!validTypes.includes(definition.type)) {
      throw new SchemaError(`Variable '${key}' has invalid type '${definition.type}'`);
    }

    if (definition.enum && !Array.isArray(definition.enum)) {
      throw new SchemaError(`Variable '${key}' enum must be an array`);
    }

    if (definition.pattern && typeof definition.pattern !== 'string') {
      throw new SchemaError(`Variable '${key}' pattern must be a string`);
    }

    if (definition.min !== undefined && typeof definition.min !== 'number') {
      throw new SchemaError(`Variable '${key}' min must be a number`);
    }

    if (definition.max !== undefined && typeof definition.max !== 'number') {
      throw new SchemaError(`Variable '${key}' max must be a number`);
    }
  }

  /**
   * Validates schema-level rules
   */
  private validateSchemaRules(): void {
    if (!Array.isArray(this.schema.rules)) {
      throw new SchemaError('Schema rules must be an array');
    }

    this.schema.rules.forEach((rule, index) => {
      if (!rule.type || !rule.variables) {
        throw new SchemaError(`Schema rule ${index} must have type and variables`);
      }

      const validRuleTypes = ['mutually_exclusive', 'conditional', 'dependency', 'custom'];
      if (!validRuleTypes.includes(rule.type)) {
        throw new SchemaError(`Schema rule ${index} has invalid type '${rule.type}'`);
      }

      if (!Array.isArray(rule.variables)) {
        throw new SchemaError(`Schema rule ${index} variables must be an array`);
      }
    });
  }

  /**
   * Validates environment data against the schema
   */
  public validateEnvironment(envData: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];

    // Check required variables
    Object.entries(this.schema.variables).forEach(([key, definition]) => {
      if (definition.required && !(key in envData)) {
        errors.push(new ValidationError(
          `Required variable '${key}' is missing`,
          key
        ));
      }
    });

    // Validate existing variables
    Object.entries(envData).forEach(([key, value]) => {
      const definition = this.schema.variables[key];
      if (!definition) {
        if (this.schema.strict !== false) {
          errors.push(new ValidationError(
            `Unknown variable '${key}' not defined in schema`,
            key
          ));
        }
        return;
      }

      const variableErrors = this.validateVariable(key, value, definition);
      errors.push(...variableErrors);
    });

    // Validate schema rules
    if (this.schema.rules) {
      const ruleErrors = this.validateSchemaRules(envData);
      errors.push(...ruleErrors);
    }

    return errors;
  }

  /**
   * Validates a single variable against its definition
   */
  private validateVariable(key: string, value: any, definition: VariableDefinition): ValidationError[] {
    const errors: ValidationError[] = [];

    // Type validation
    if (!this.validateType(value, definition.type)) {
      errors.push(new ValidationError(
        `Variable '${key}' should be of type '${definition.type}' but got '${typeof value}'`,
        key
      ));
      return errors; // Skip further validation if type is wrong
    }

    // Enum validation
    if (definition.enum && !definition.enum.includes(value)) {
      errors.push(new ValidationError(
        `Variable '${key}' must be one of: ${definition.enum.join(', ')}`,
        key
      ));
    }

    // Pattern validation
    if (definition.pattern && typeof value === 'string') {
      const regex = new RegExp(definition.pattern);
      if (!regex.test(value)) {
        errors.push(new ValidationError(
          `Variable '${key}' does not match required pattern: ${definition.pattern}`,
          key
        ));
      }
    }

    // Min/Max validation
    if (definition.min !== undefined) {
      const numValue = typeof value === 'string' ? value.length : Number(value);
      if (numValue < definition.min) {
        errors.push(new ValidationError(
          `Variable '${key}' minimum value/length is ${definition.min}`,
          key
        ));
      }
    }

    if (definition.max !== undefined) {
      const numValue = typeof value === 'string' ? value.length : Number(value);
      if (numValue > definition.max) {
        errors.push(new ValidationError(
          `Variable '${key}' maximum value/length is ${definition.max}`,
          key
        ));
      }
    }

    return errors;
  }

  /**
   * Validates schema-level rules against environment data
   */
  private validateSchemaRules(envData: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];

    this.schema.rules?.forEach((rule) => {
      switch (rule.type) {
        case 'mutually_exclusive':
          errors.push(...this.validateMutuallyExclusive(rule, envData));
          break;
        case 'conditional':
          errors.push(...this.validateConditional(rule, envData));
          break;
        case 'dependency':
          errors.push(...this.validateDependency(rule, envData));
          break;
        case 'custom':
          if (rule.validator) {
            const customErrors = rule.validator(envData, rule.variables);
            if (customErrors) {
              errors.push(...customErrors);
            }
          }
          break;
      }
    });

    return errors;
  }

  /**
   * Validates mutually exclusive variables
   */
  private validateMutuallyExclusive(rule: SchemaRule, envData: Record<string, any>): ValidationError[] {
    const presentVariables = rule.variables.filter(variable => variable in envData);
    
    if (presentVariables.length > 1) {
      return [new ValidationError(
        `Variables [${presentVariables.join(', ')}] are mutually exclusive, only one can be set`,
        presentVariables[0]
      )];
    }

    return [];
  }

  /**
   * Validates conditional requirements
   */
  private validateConditional(rule: SchemaRule, envData: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];
    
    if (rule.condition && rule.then) {
      const conditionMet = this.evaluateCondition(rule.condition, envData);
      
      if (conditionMet) {
        rule.then.forEach(requiredVar => {
          if (!(requiredVar in envData)) {
            errors.push(new ValidationError(
              `Variable '${requiredVar}' is required when condition is met`,
              requiredVar
            ));
          }
        });
      }
    }

    return errors;
  }

  /**
   * Validates variable dependencies
   */
  private validateDependency(rule: SchemaRule, envData: Record<string, any>): ValidationError[] {
    const errors: ValidationError[] = [];
    
    rule.variables.forEach(variable => {
      if (variable in envData && rule.requires) {
        rule.requires.forEach(dependency => {
          if (!(dependency in envData)) {
            errors.push(new ValidationError(
              `Variable '${variable}' requires '${dependency}' to be set`,
              variable
            ));
          }
        });
      }
    });

    return errors;
  }

  /**
   * Evaluates a condition expression
   */
  private evaluateCondition(condition: string, envData: Record<string, any>): boolean {
    // Simple condition evaluation - can be extended for complex expressions
    // Format: "VARIABLE=value" or "VARIABLE!=value" or "VARIABLE"
    if (condition.includes('=')) {
      const [variable, expectedValue] = condition.split('=');
      const isNegation = variable.endsWith('!');
      const cleanVariable = isNegation ? variable.slice(0, -1) : variable;
      
      const actualValue = envData[cleanVariable];
      return isNegation ? actualValue !== expectedValue : actualValue === expectedValue;
    }
    
    // Simple existence check
    return condition in envData;
  }

  /**
   * Validates basic type compatibility
   */
  private validateType(value: any, expectedType: string): boolean {
    switch (expectedType) {
      case 'string':
        return typeof value === 'string';
      case 'number':
        return !isNaN(Number(value));
      case 'boolean':
        return typeof value === 'boolean' || ['true', 'false', '1', '0'].includes(String(value).toLowerCase());
      case 'array':
        return Array.isArray(value) || (typeof value === 'string' && value.includes(','));
      case 'object':
        return typeof value === 'object' && value !== null;
      case 'url':
        try {
          new URL(String(value));
          return true;
        } catch {
          return false;
        }
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(String(value));
      case 'port':
        const port = Number(value);
        return Number.isInteger(port) && port >= 1 && port <= 65535;
      default:
        return true;
    }
  }
}