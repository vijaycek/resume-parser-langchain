import multer from 'multer';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants/index.js';
import { ResponseUtil } from '../utils/response.js';
import { AppError } from '../utils/errors.js';
import { config } from '../config/index.js';

/**
 * Global error handling middleware
 * Handles all errors and returns consistent error responses
 */
export const errorHandler = (error, req, res, next) => {
  // Multer errors
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return ResponseUtil.badRequest(res, ERROR_MESSAGES.FILE_TOO_LARGE);
    }
    return ResponseUtil.badRequest(res, 'File upload error', error.message);
  }

  // Custom application errors (AppError and subclasses)
  if (error instanceof AppError) {
    return ResponseUtil.error(res, error.statusCode, error.message, error.details);
  }

  // Validation errors
  if (error.name === 'ValidationError') {
    return ResponseUtil.badRequest(res, 'Validation error', error.message);
  }

  // Log error for debugging
  console.error('Server error:', {
    message: error.message,
    stack: config.nodeEnv === 'development' ? error.stack : undefined,
    url: req.originalUrl,
    method: req.method,
  });

  // Default server error
  const message = config.nodeEnv === 'development' 
    ? error.message 
    : 'An unexpected error occurred';

  return ResponseUtil.serverError(res, 'Internal server error', message);
};

