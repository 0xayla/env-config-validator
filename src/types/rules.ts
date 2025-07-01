export interface ValidationRule {
  name: string;
  description: string;
  validate(value: any, options?: any): boolean | string;
}

export interface RuleOptions {
  [key: string]: any;
}

export interface RuleDefinition {
  rule: string;
  options?: RuleOptions;
  message?: string;
}

export interface CustomRuleSet {
  [ruleName: string]: ValidationRule;
}

export interface RuleValidationResult {
  valid: boolean;
  message?: string;
  ruleName: string;
}

export type RuleValidator = (value: any, options?: RuleOptions) => boolean | string;

export interface BuiltInRule {
  name: string;
  description: string;
  validator: RuleValidator;
  defaultOptions?: RuleOptions;
}