import { fileService } from '../services/fileService.js';
import { ResponseUtil } from '../utils/response.js';
import { config } from '../config/index.js';

/**
 * Controller for health and info endpoints
 * Handles system health checks and API information
 */
export class HealthController {
  /**
   * Health check endpoint
   * @route GET /api/health
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  healthCheck(req, res) {
    return ResponseUtil.success(res, 200, {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.nodeEnv,
      supportedFormats: fileService.getSupportedExtensions(),
    });
  }

  /**
   * API information endpoint
   * @route GET /api
   * @route GET / (root)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getApiInfo(req, res) {
    return ResponseUtil.success(res, 200, {
      message: 'Resume Parser API',
      version: '1.0.0',
      environment: config.nodeEnv,
      endpoints: {
        'POST /api/resume/upload': 'Upload and parse a resume file (PDF, DOCX, TXT, MD)',
        'POST /api/resume/parse': 'Parse resume text directly',
        'GET /api/health': 'Health check and API information',
        'GET /api': 'API information (this endpoint)',
        // Legacy endpoints
        'POST /api/upload': 'Upload and parse (legacy - use /api/resume/upload)',
        'POST /api/parse': 'Parse text (legacy - use /api/resume/parse)',
      },
      supportedFormats: fileService.getSupportedExtensions(),
    });
  }
}

export const healthController = new HealthController();

