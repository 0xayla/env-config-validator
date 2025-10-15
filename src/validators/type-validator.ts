import { VariableType, ValidationRule } from '../types';
import { ValidationError } from '../errors';

export class TypeValidator {
  static validateType(value: string, type: VariableType, variableName: string): void {
    switch (type) {
      case 'string':
        this.validateString(value, variableName);
        break;
      case 'number':
        this.validateNumber(value, variableName);
        break;
      case 'boolean':
        this.validateBoolean(value, variableName);
        break;
      case 'url':
        this.validateUrl(value, variableName);
        break;
      case 'email':
        this.validateEmail(value, variableName);
        break;
      case 'port':
        this.validatePort(value, variableName);
        break;
      case 'path':
        this.validatePath(value, variableName);
        break;
      default:
        throw new ValidationError(`Unknown type '${type}' for variable '${variableName}'`);
    }
  }

  private static validateString(value: string, variableName: string): void {
    if (typeof value !== 'string') {
      throw new ValidationError(`Variable '${variableName}' must be a string`);
    }
    
    // Handle empty strings explicitly
    if (value.length === 0) {
      throw new ValidationError(`Variable '${variableName}' cannot be an empty string`);
    }
  }

  private static validateNumber(value: string, variableName: string): void {
    // Handle edge cases like leading/trailing whitespace
    const trimmedValue = value.trim();
    
    if (trimmedValue === '') {
      throw new ValidationError(`Variable '${variableName}' cannot be empty when expecting a number`);
    }

    const numValue = Number(trimmedValue);
    
    if (isNaN(numValue)) {
      throw new ValidationError(`Variable '${variableName}' must be a valid number, got '${value}'`);
    }

    // Check for infinity
    if (!isFinite(numValue)) {
      throw new ValidationError(`Variable '${variableName}' must be a finite number, got '${value}'`);
    }
  }

  private static validateBoolean(value: string, variableName: string): void {
    const normalizedValue = value.toLowerCase().trim();
    const validBooleans = ['true', 'false', '1', '0', 'yes', 'no', 'on', 'off'];
    
    if (!validBooleans.includes(normalizedValue)) {
      throw new ValidationError(
        `Variable '${variableName}' must be a boolean value (true/false, 1/0, yes/no, on/off), got '${value}'`
      );
    }
  }

  private static validateUrl(value: string, variableName: string): void {
    try {
      const url = new URL(value.trim());
      
      // Ensure protocol is present
      if (!url.protocol) {
        throw new ValidationError(`Variable '${variableName}' must be a valid URL with protocol, got '${value}'`);
      }
      
      // Check for common protocols
      const validProtocols = ['http:', 'https:', 'ftp:', 'ftps:'];
      if (!validProtocols.includes(url.protocol)) {
        throw new ValidationError(
          `Variable '${variableName}' must use a valid protocol (http, https, ftp, ftps), got '${url.protocol}'`
        );
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new ValidationError(`Variable '${variableName}' must be a valid URL, got '${value}'`);
    }
  }

  private static validateEmail(value: string, variableName: string): void {
    const trimmedValue = value.trim();
    
    // Basic email regex - more robust than before
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(trimmedValue)) {
      throw new ValidationError(`Variable '${variableName}' must be a valid email address, got '${value}'`);
    }

    // Additional checks for edge cases
    if (trimmedValue.length > 320) { // RFC 5321 limit
      throw new ValidationError(`Variable '${variableName}' email address is too long (max 320 characters)`);
    }

    if (trimmedValue.includes('..')) {
      throw new ValidationError(`Variable '${variableName}' email address cannot contain consecutive dots`);
    }
  }

  private static validatePort(value: string, variableName: string): void {
    const trimmedValue = value.trim();
    const portNum = parseInt(trimmedValue, 10);
    
    if (isNaN(portNum)) {
      throw new ValidationError(`Variable '${variableName}' must be a valid port number, got '${value}'`);
    }
    
    if (portNum < 1 || portNum > 65535) {
      throw new ValidationError(
        `Variable '${variableName}' must be a port number between 1 and 65535, got ${portNum}`
      );
    }

    // Check if the string representation matches (no leading zeros, etc.)
    if (trimmedValue !== portNum.toString()) {
      throw new ValidationError(
        `Variable '${variableName}' port number format is invalid, got '${value}'`
      );
    }
  }

  private static validatePath(value: string, variableName: string): void {
    const trimmedValue = value.trim();
    
    if (trimmedValue === '') {
      throw new ValidationError(`Variable '${variableName}' path cannot be empty`);
    }

    // Check for invalid characters in paths
    const invalidChars = /[<>:"|?*]/;
    if (invalidChars.test(trimmedValue)) {
      throw new ValidationError(
        `Variable '${variableName}' contains invalid path characters, got '${value}'`
      );
    }

    // Check for relative path traversal attempts
    if (trimmedValue.includes('../') || trimmedValue.includes('..\\')) {
      throw new ValidationError(
        `Variable '${variableName}' contains potentially unsafe path traversal, got '${value}'`
      );
    }
  }
}