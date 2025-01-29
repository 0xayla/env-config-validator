export { EnvParser } from './env-parser.js';
export { YamlParser } from './yaml-parser.js';
export { JsonParser } from './json-parser.js';

import { ConfigParser } from '../types/index.js';
import { EnvParser } from './env-parser.js';
import { YamlParser } from './yaml-parser.js';
import { JsonParser } from './json-parser.js';

/**
 * Registry of all available parsers
 */
const PARSERS: ConfigParser[] = [
  new EnvParser(),
  new YamlParser(),
  new JsonParser()
];

/**
 * Get the appropriate parser for a given file path
 * @param filePath - Path to the configuration file
 * @returns Parser instance or null if no suitable parser found
 */
export function getParser(filePath: string): ConfigParser | null {
  return PARSERS.find(parser => parser.canParse(filePath)) || null;
}

/**
 * Get all supported file extensions
 * @returns Array of supported file extensions
 */
export function getSupportedExtensions(): string[] {
  const extensions = new Set<string>();
  
  PARSERS.forEach(parser => {
    if (parser.canParse('.env')) extensions.add('.env');
    if (parser.canParse('.yaml')) extensions.add('.yaml');
    if (parser.canParse('.yml')) extensions.add('.yml');
    if (parser.canParse('.json')) extensions.add('.json');
  });
  
  return Array.from(extensions).sort();
}

/**
 * Get parser format names
 * @returns Array of format names
 */
export function getSupportedFormats(): string[] {
  return PARSERS.map(parser => parser.getFormat());
}