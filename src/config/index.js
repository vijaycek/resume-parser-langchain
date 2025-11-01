import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { ConfigurationError } from '../utils/errors.js';
import { ERROR_MESSAGES } from '../constants/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Application configuration
 * Centralized configuration management
 */
export const config = {
  // Server configuration
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  host: process.env.HOST || '0.0.0.0',
  
  // OpenAI configuration
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: parseFloat(process.env.OPENAI_TEMPERATURE) || 0,
  },
  
  // File upload configuration
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    uploadsDir: path.join(__dirname, '../../uploads'),
    allowedMimeTypes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
      'text/markdown'
    ],
  },
  
  // Paths configuration
  paths: {
    root: path.join(__dirname, '../..'),
    public: path.join(__dirname, '../../public'),
    uploads: path.join(__dirname, '../../uploads'),
  },

  // API configuration
  api: {
    version: '1.0.0',
    basePath: '/api',
  },
};

// Validate required configuration
if (!config.openai.apiKey) {
  throw new ConfigurationError(ERROR_MESSAGES.OPENAI_API_KEY_MISSING);
}

