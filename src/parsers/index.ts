export { EnvParser } from './env-parser';
export { YamlParser } from './yaml-parser';
export { JsonParser } from './json-parser';
export { FileParser } from './file-parser';

export interface ParsedConfig {
  [key: string]: string | number | boolean;
}

export interface Parser {
  parse(content: string): ParsedConfig;
  canHandle(filePath: string): boolean;
}

export function getParserForFile(filePath: string): Parser | null {
  const parsers = [new EnvParser(), new YamlParser(), new JsonParser()];
  
  for (const parser of parsers) {
    if (parser.canHandle(filePath)) {
      return parser;
    }
  }
  
  return null;
}