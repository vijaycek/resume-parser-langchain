import { HTTP_STATUS } from '../constants/index.js';

/**
 * Utility functions for creating consistent API responses
 */
export class ResponseUtil {
  /**
   * Send success response
   * @param {Object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {Object} data - Response data
   * @param {string} message - Optional success message
   */
  static success(res, statusCode = HTTP_STATUS.OK, data = null, message = null) {
    const response = {
      success: true,
    };

    if (message) {
      response.message = message;
    }

    if (data) {
      response.data = data;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Send error response
   * @param {Object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} error - Error message
   * @param {string|Object} details - Optional error details
   */
  static error(res, statusCode, error, details = null) {
    const response = {
      success: false,
      error,
    };

    if (details) {
      response.details = details;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Send bad request error
   * @param {Object} res - Express response object
   * @param {string} error - Error message
   * @param {string|Object} details - Optional error details
   */
  static badRequest(res, error, details = null) {
    return this.error(res, HTTP_STATUS.BAD_REQUEST, error, details);
  }

  /**
   * Send internal server error
   * @param {Object} res - Express response object
   * @param {string} error - Error message
   * @param {string|Object} details - Optional error details
   */
  static serverError(res, error = 'Internal server error', details = null) {
    return this.error(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, error, details);
  }

  /**
   * Send not found error
   * @param {Object} res - Express response object
   * @param {string} error - Error message
   */
  static notFound(res, error = 'Resource not found') {
    return this.error(res, HTTP_STATUS.NOT_FOUND, error);
  }
}

