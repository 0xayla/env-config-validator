import * as yaml from 'js-yaml';
import { ParserError } from '../errors/parser-error';
import { EnvVariable } from '../types';

export class YamlParser {
  static parse(content: string, filePath: string): EnvVariable[] {
    if (!content || content.trim().length === 0) {
      throw new ParserError(`YAML file is empty: ${filePath}`);
    }

    let parsed: any;
    try {
      parsed = yaml.load(content);
    } catch (error) {
      const yamlError = error as yaml.YAMLException;
      const errorMessage = yamlError.message || 'Invalid YAML syntax';
      const lineInfo = yamlError.mark ? ` at line ${yamlError.mark.line + 1}` : '';
      
      throw new ParserError(
        `YAML parsing error: ${errorMessage}${lineInfo}`,
        filePath,
        yamlError.mark?.line ? yamlError.mark.line + 1 : undefined
      );
    }

    if (parsed === null || parsed === undefined) {
      throw new ParserError(
        'YAML file is empty or contains no valid data',
        filePath
      );
    }

    if (typeof parsed !== 'object') {
      throw new ParserError(
        'YAML file must contain an object at root level',
        filePath
      );
    }

    if (Array.isArray(parsed)) {
      throw new ParserError(
        'YAML file cannot have an array at root level',
        filePath
      );
    }

    const variables: EnvVariable[] = [];
    this.extractVariables(parsed, '', variables, filePath);
    
    if (variables.length === 0) {
      throw new ParserError(
        'YAML file contains no valid environment variables',
        filePath
      );
    }

    return variables;
  }

  private static extractVariables(
    obj: any,
    prefix: string,
    variables: EnvVariable[],
    filePath: string
  ): void {
    for (const [key, value] of Object.entries(obj)) {
      // Validate key format
      if (typeof key !== 'string' || !/^[A-Z_][A-Z0-9_]*$/i.test(key)) {
        throw new ParserError(
          `Invalid variable name '${key}': must contain only letters, numbers, and underscores`,
          filePath
        );
      }

      const fullKey = prefix ? `${prefix}_${key}` : key;

      if (value === null || value === undefined) {
        variables.push({
          key: fullKey.toUpperCase(),
          value: '',
          source: filePath
        });
      } else if (typeof value === 'object' && !Array.isArray(value)) {
        // Nested object - recurse
        this.extractVariables(value, fullKey.toUpperCase(), variables, filePath);
      } else if (Array.isArray(value)) {
        throw new ParserError(
          `Array values not supported for key '${fullKey}'`,
          filePath
        );
      } else {
        // Convert to string
        variables.push({
          key: fullKey.toUpperCase(),
          value: String(value),
          source: filePath
        });
      }
    }
  }
}