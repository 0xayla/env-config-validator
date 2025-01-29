import { ConfigParser } from '../types/index.js';
import { ValidationError } from '../utils/validation.js';

/**
 * Parser for JSON configuration files
 */
export class JsonParser implements ConfigParser {
  private readonly supportedExtensions = ['.json'];

  /**
   * Check if the file extension is supported by this parser
   */
  canParse(filePath: string): boolean {
    return this.supportedExtensions.some(ext => filePath.toLowerCase().endsWith(ext));
  }

  /**
   * Parse JSON file content into key-value pairs
   */
  async parse(content: string, filePath: string): Promise<Record<string, any>> {
    try {
      const parsed = JSON.parse(content);
      
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new ValidationError(
          `Invalid JSON structure in ${filePath}. Expected an object with key-value pairs.`
        );
      }

      // Flatten nested objects with dot notation
      return this.flattenObject(parsed);
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      
      throw new ValidationError(
        `Failed to parse JSON file ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Flatten nested objects using dot notation
   */
  private flattenObject(obj: Record<string, any>, prefix = ''): Record<string, any> {
    const flattened: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;

      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        Object.assign(flattened, this.flattenObject(value, fullKey));
      } else {
        flattened[fullKey] = value;
      }
    }

    return flattened;
  }

  /**
   * Get the format name for this parser
   */
  getFormat(): string {
    return 'JSON';
  }
}