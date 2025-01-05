import { Parser, ParsedConfig } from './index';

export class EnvParser implements Parser {
  canHandle(filePath: string): boolean {
    return filePath.endsWith('.env') || filePath.includes('.env.');
  }

  parse(content: string): ParsedConfig {
    const config: ParsedConfig = {};
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Skip empty lines and comments
      if (!line || line.startsWith('#')) {
        continue;
      }

      const equalIndex = line.indexOf('=');
      if (equalIndex === -1) {
        throw new Error(`Invalid .env format at line ${i + 1}: ${line}`);
      }

      const key = line.substring(0, equalIndex).trim();
      let value = line.substring(equalIndex + 1).trim();

      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      // Parse boolean and numeric values
      if (value === 'true' || value === 'false') {
        config[key] = value === 'true';
      } else if (/^\d+$/.test(value)) {
        config[key] = parseInt(value, 10);
      } else if (/^\d+\.\d+$/.test(value)) {
        config[key] = parseFloat(value);
      } else {
        config[key] = value;
      }
    }

    return config;
  }
}