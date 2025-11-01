import { ERROR_MESSAGES } from '../constants/index.js';
import { ResponseUtil } from '../utils/response.js';
import { ValidationError } from '../utils/errors.js';

/**
 * Validation middleware for request data
 */

/**
 * Validate text input for parse endpoint
 */
export const validateParseText = (req, res, next) => {
  const { text } = req.body;

  if (!text) {
    return ResponseUtil.badRequest(res, ERROR_MESSAGES.TEXT_MISSING);
  }

  if (typeof text !== 'string') {
    return ResponseUtil.badRequest(res, ERROR_MESSAGES.TEXT_INVALID);
  }

  if (text.trim().length === 0) {
    return ResponseUtil.badRequest(res, ERROR_MESSAGES.TEXT_INVALID);
  }

  next();
};

/**
 * Validate file upload
 */
export const validateFileUpload = (req, res, next) => {
  if (!req.file) {
    return ResponseUtil.badRequest(res, ERROR_MESSAGES.FILE_NOT_UPLOADED);
  }

  next();
};

