import { HTTP_STATUS } from '../constants/index.js';

/**
 * Custom error classes for application errors
 */

/**
 * Base application error class
 */
export class AppError extends Error {
  constructor(message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation error
 */
export class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, details);
    this.name = 'ValidationError';
  }
}

/**
 * File processing error
 */
export class FileProcessingError extends AppError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, details);
    this.name = 'FileProcessingError';
  }
}

/**
 * Resume parsing error
 */
export class ResumeParseError extends AppError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, details);
    this.name = 'ResumeParseError';
  }
}

/**
 * Configuration error
 */
export class ConfigurationError extends AppError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.INTERNAL_SERVER_ERROR, details);
    this.name = 'ConfigurationError';
  }
}

