import { ValidationResult, Schema, VariableDefinition } from '../types';
import { ValidationError } from '../errors/validation-error';
import { validateVariable, ValidationErrorHandler } from '../utils/validation';

/**
 * Schema-based validator for environment variables
 */
export class SchemaValidator {
  private schema: Schema;
  private errorHandler: ValidationErrorHandler;

  constructor(schema: Schema) {
    this.schema = schema;
    this.errorHandler = new ValidationErrorHandler();
  }

  /**
   * Validate environment data against the schema
   */
  validate(data: Record<string, any>): ValidationResult {
    this.errorHandler.clear();
    const validatedVariables: string[] = [];

    // Validate each variable defined in the schema
    for (const [variableName, definition] of Object.entries(this.schema.variables)) {
      const value = data[variableName];
      const isValid = validateVariable(variableName, value, definition, this.errorHandler);
      
      if (isValid) {
        validatedVariables.push(variableName);
      }
    }

    // Check for undefined variables if strict mode is enabled
    if (this.schema.strict) {
      this.checkUndefinedVariables(data, validatedVariables);
    }

    // Generate warnings for deprecated variables
    this.checkDeprecatedVariables(data);

    const result = this.errorHandler.toValidationResult(!this.errorHandler.hasErrors());
    result.validatedVariables = validatedVariables;
    
    return result;
  }

  /**
   * Check for variables not defined in schema (strict mode)
   */
  private checkUndefinedVariables(data: Record<string, any>, validatedVariables: string[]): void {
    const undefinedVariables = Object.keys(data).filter(
      key => !this.schema.variables.hasOwnProperty(key)
    );

    undefinedVariables.forEach(variable => {
      this.errorHandler.addError(new ValidationError(
        `Variable '${variable}' is not defined in schema`,
        'UNDEFINED_VARIABLE',
        variable,
        data[variable]
      ));
    });
  }

  /**
   * Check for deprecated variables and add warnings
   */
  private checkDeprecatedVariables(data: Record<string, any>): void {
    for (const [variableName, definition] of Object.entries(this.schema.variables)) {
      if (definition.deprecated && data.hasOwnProperty(variableName)) {
        const deprecationMessage = definition.deprecationMessage || 
          `Variable '${variableName}' is deprecated`;
        this.errorHandler.addWarning(deprecationMessage);
      }
    }
  }

  /**
   * Get the schema being used for validation
   */
  getSchema(): Schema {
    return { ...this.schema };
  }
}