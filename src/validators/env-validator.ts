import { BaseValidator } from './base-validator.js';
import { ValidationResult, EnvironmentSchema } from '../types/index.js';
import { CommonValidationUtils } from '../utils/common-validation.js';
import { RuleEngine } from './rule-engine.js';

export class EnvValidator extends BaseValidator {
  async validate(variables: Record<string, string>, schema: EnvironmentSchema): Promise<ValidationResult> {
    const results: ValidationResult[] = [];

    // Validate required variables
    const requiredVars = Object.entries(schema.variables)
      .filter(([_, config]) => config.required)
      .map(([name, _]) => name);
    
    const requiredResult = CommonValidationUtils.createResult(
      CommonValidationUtils.validateRequired(variables, requiredVars)
    );
    results.push(requiredResult);

    // Validate types and constraints for each variable
    for (const [varName, config] of Object.entries(schema.variables)) {
      const value = variables[varName];
      
      if (value === undefined) {
        continue; // Already handled by required validation
      }

      // Type validation
      if (config.type) {
        const typeErrors = CommonValidationUtils.validateType(value, config.type, varName);
        results.push(CommonValidationUtils.createResult(typeErrors));
      }

      // Pattern validation
      if (config.pattern) {
        const pattern = new RegExp(config.pattern);
        const patternErrors = CommonValidationUtils.validatePattern(value, pattern, varName);
        results.push(CommonValidationUtils.createResult(patternErrors));
      }

      // Enum validation
      if (config.allowedValues) {
        const enumErrors = CommonValidationUtils.validateEnum(value, config.allowedValues, varName);
        results.push(CommonValidationUtils.createResult(enumErrors));
      }

      // Custom rules validation
      if (config.rules) {
        const ruleEngine = new RuleEngine();
        const ruleResult = await ruleEngine.validateVariable(varName, value, config.rules);
        results.push(ruleResult);
      }
    }

    // Check for unexpected variables if strict mode is enabled
    if (schema.strict) {
      const allowedVars = new Set(Object.keys(schema.variables));
      const unexpectedVars = Object.keys(variables).filter(name => !allowedVars.has(name));
      
      if (unexpectedVars.length > 0) {
        const unexpectedErrors = unexpectedVars.map(varName => ({
          variable: varName,
          message: `Unexpected variable "${varName}" found in strict mode`,
          value: variables[varName],
          expectedType: undefined
        }));
        results.push(CommonValidationUtils.createResult(unexpectedErrors));
      }
    }

    return CommonValidationUtils.combineResults(...results);
  }

  protected getFileExtensions(): string[] {
    return ['.env'];
  }
}