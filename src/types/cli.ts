export interface ValidateOptions {
  format: string;
  strict: boolean;
  verbose: boolean;
  color: boolean;
}

export interface CLIArguments {
  schema: string;
  config?: string;
  options: ValidateOptions;
}

export interface CLIResult {
  success: boolean;
  message?: string;
  errors?: string[];
  warnings?: string[];
}