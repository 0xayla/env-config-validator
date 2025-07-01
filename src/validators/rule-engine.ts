import { ValidationRule, RuleDefinition, RuleValidationResult, CustomRuleSet, BuiltInRule } from '../types/rules.js';
import { ValidationError } from '../errors/validation-error.js';

export class RuleEngine {
  private customRules: CustomRuleSet = {};
  private builtInRules: Map<string, BuiltInRule> = new Map();

  constructor() {
    this.registerBuiltInRules();
  }

  private registerBuiltInRules(): void {
    const rules: BuiltInRule[] = [
      {
        name: 'required',
        description: 'Ensures the value is not empty or undefined',
        validator: (value) => {
          if (value === undefined || value === null || value === '') {
            return 'Value is required';
          }
          return true;
        }
      },
      {
        name: 'minLength',
        description: 'Ensures the string value meets minimum length requirement',
        validator: (value, options) => {
          if (typeof value !== 'string') return 'Value must be a string';
          const minLength = options?.length || 0;
          return value.length >= minLength || `Value must be at least ${minLength} characters long`;
        },
        defaultOptions: { length: 1 }
      },
      {
        name: 'maxLength',
        description: 'Ensures the string value does not exceed maximum length',
        validator: (value, options) => {
          if (typeof value !== 'string') return 'Value must be a string';
          const maxLength = options?.length || Infinity;
          return value.length <= maxLength || `Value must be no more than ${maxLength} characters long`;
        },
        defaultOptions: { length: 255 }
      },
      {
        name: 'pattern',
        description: 'Validates value against a regular expression pattern',
        validator: (value, options) => {
          if (typeof value !== 'string') return 'Value must be a string';
          const pattern = new RegExp(options?.regex || '.*');
          return pattern.test(value) || `Value does not match required pattern: ${options?.regex}`;
        }
      },
      {
        name: 'numeric',
        description: 'Ensures the value is a valid number',
        validator: (value) => {
          const num = Number(value);
          return !isNaN(num) || 'Value must be a valid number';
        }
      },
      {
        name: 'url',
        description: 'Validates that the value is a valid URL',
        validator: (value) => {
          try {
            new URL(value);
            return true;
          } catch {
            return 'Value must be a valid URL';
          }
        }
      },
      {
        name: 'email',
        description: 'Validates that the value is a valid email address',
        validator: (value) => {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailRegex.test(value) || 'Value must be a valid email address';
        }
      }
    ];

    rules.forEach(rule => {
      this.builtInRules.set(rule.name, rule);
    });
  }

  registerCustomRule(name: string, rule: ValidationRule): void {
    this.customRules[name] = rule;
  }

  validateValue(value: any, rules: RuleDefinition[]): RuleValidationResult[] {
    const results: RuleValidationResult[] = [];

    for (const ruleDef of rules) {
      const result = this.executeRule(value, ruleDef);
      results.push(result);
    }

    return results;
  }

  private executeRule(value: any, ruleDef: RuleDefinition): RuleValidationResult {
    const { rule, options, message } = ruleDef;
    
    // Check custom rules first
    if (this.customRules[rule]) {
      const customRule = this.customRules[rule];
      const result = customRule.validate(value, options);
      
      return {
        valid: result === true,
        message: result === true ? undefined : (message || (typeof result === 'string' ? result : `Custom rule '${rule}' failed`)),
        ruleName: rule
      };
    }

    // Check built-in rules
    const builtInRule = this.builtInRules.get(rule);
    if (builtInRule) {
      const mergedOptions = { ...builtInRule.defaultOptions, ...options };
      const result = builtInRule.validator(value, mergedOptions);
      
      return {
        valid: result === true,
        message: result === true ? undefined : (message || (typeof result === 'string' ? result : `Rule '${rule}' failed`)),
        ruleName: rule
      };
    }

    throw new ValidationError(`Unknown validation rule: ${rule}`);
  }

  getAvailableRules(): string[] {
    const builtInRuleNames = Array.from(this.builtInRules.keys());
    const customRuleNames = Object.keys(this.customRules);
    return [...builtInRuleNames, ...customRuleNames].sort();
  }

  getRuleDescription(ruleName: string): string | undefined {
    const builtInRule = this.builtInRules.get(ruleName);
    if (builtInRule) {
      return builtInRule.description;
    }

    const customRule = this.customRules[ruleName];
    if (customRule) {
      return customRule.description;
    }

    return undefined;
  }
}