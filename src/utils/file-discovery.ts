import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

export interface FileDiscoveryOptions {
  patterns?: string[];
  ignore?: string[];
  cwd?: string;
  maxDepth?: number;
}

export class FileDiscovery {
  private static readonly DEFAULT_PATTERNS = {
    env: ['.env', '.env.*', '*.env'],
    yaml: ['*.yaml', '*.yml', 'config/*.yaml', 'config/*.yml'],
    json: ['*.json', 'config/*.json', '!package*.json', '!tsconfig*.json']
  };

  private static readonly DEFAULT_IGNORE = [
    'node_modules/**',
    '.git/**',
    'dist/**',
    'build/**',
    '**/*.test.*',
    '**/*.spec.*'
  ];

  constructor(private options: FileDiscoveryOptions = {}) {}

  async discoverEnvironmentFiles(): Promise<{
    env: string[];
    yaml: string[];
    json: string[];
  }> {
    const results = {
      env: await this.findFilesByType('env'),
      yaml: await this.findFilesByType('yaml'),
      json: await this.findFilesByType('json')
    };

    return results;
  }

  async findFilesByType(type: keyof typeof FileDiscovery.DEFAULT_PATTERNS): Promise<string[]> {
    const patterns = this.options.patterns || FileDiscovery.DEFAULT_PATTERNS[type];
    const ignore = this.options.ignore || FileDiscovery.DEFAULT_IGNORE;
    const cwd = this.options.cwd || process.cwd();

    const files: string[] = [];

    for (const pattern of patterns) {
      try {
        const matches = await glob(pattern, {
          cwd,
          ignore,
          absolute: true,
          nodir: true
        });
        files.push(...matches);
      } catch (error) {
        console.warn(`Failed to search pattern ${pattern}: ${error.message}`);
      }
    }

    // Remove duplicates and filter out non-existent files
    const uniqueFiles = Array.from(new Set(files));
    const existingFiles = uniqueFiles.filter(file => {
      try {
        return fs.existsSync(file) && fs.statSync(file).isFile();
      } catch {
        return false;
      }
    });

    return existingFiles.sort();
  }

  async findSpecificFiles(filePaths: string[]): Promise<{
    found: string[];
    missing: string[];
  }> {
    const found: string[] = [];
    const missing: string[] = [];

    for (const filePath of filePaths) {
      const resolvedPath = path.resolve(filePath);
      if (fs.existsSync(resolvedPath)) {
        found.push(resolvedPath);
      } else {
        missing.push(filePath);
      }
    }

    return { found, missing };
  }

  static getFileType(filePath: string): 'env' | 'yaml' | 'json' | 'unknown' {
    const ext = path.extname(filePath).toLowerCase();
    const basename = path.basename(filePath);

    if (basename.startsWith('.env') || ext === '.env') {
      return 'env';
    }

    if (ext === '.yaml' || ext === '.yml') {
      return 'yaml';
    }

    if (ext === '.json') {
      return 'json';
    }

    return 'unknown';
  }
}