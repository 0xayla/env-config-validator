import { ParserError } from '../errors/parser-error';
import { EnvVariable } from '../types';

export class EnvParser {
  static parse(content: string, filePath: string): EnvVariable[] {
    if (!content || content.trim().length === 0) {
      throw new ParserError(`Environment file is empty: ${filePath}`);
    }

    const variables: EnvVariable[] = [];
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const lineNumber = i + 1;

      // Skip empty lines and comments
      if (!line || line.startsWith('#')) {
        continue;
      }

      // Check for valid key=value format
      const equalIndex = line.indexOf('=');
      if (equalIndex === -1) {
        throw new ParserError(
          `Invalid format on line ${lineNumber}: expected KEY=VALUE format`,
          filePath,
          lineNumber
        );
      }

      if (equalIndex === 0) {
        throw new ParserError(
          `Missing variable name on line ${lineNumber}`,
          filePath,
          lineNumber
        );
      }

      const key = line.substring(0, equalIndex).trim();
      const value = line.substring(equalIndex + 1).trim();

      // Validate key format
      if (!/^[A-Z_][A-Z0-9_]*$/i.test(key)) {
        throw new ParserError(
          `Invalid variable name '${key}' on line ${lineNumber}: must contain only letters, numbers, and underscores`,
          filePath,
          lineNumber
        );
      }

      // Remove quotes if present
      let finalValue = value;
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        finalValue = value.slice(1, -1);
      }

      variables.push({
        key,
        value: finalValue,
        source: filePath,
        lineNumber
      });
    }

    return variables;
  }
}