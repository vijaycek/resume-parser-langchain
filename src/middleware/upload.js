import multer from 'multer';
import path from 'path';
import { FileExtractor } from '../utils/fileExtractor.js';
import { config } from '../config/index.js';
import { ERROR_MESSAGES } from '../constants/index.js';

/**
 * Multer disk storage configuration
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.upload.uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const sanitizedFilename = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${uniqueSuffix}-${sanitizedFilename}`);
  }
});

/**
 * Multer file upload middleware configuration
 * Handles file uploads with validation and size limits
 */
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.upload.maxFileSize,
    files: 1, // Only allow single file upload
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (!ext) {
      return cb(new Error('File must have an extension'), false);
    }
    
    if (FileExtractor.isSupported(ext)) {
      cb(null, true);
    } else {
      cb(new Error(
        `${ERROR_MESSAGES.FILE_TYPE_UNSUPPORTED} Supported formats: ${FileExtractor.getSupportedExtensions().join(', ')}`
      ), false);
    }
  }
});

