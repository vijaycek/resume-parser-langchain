import { FileExtractor } from '../utils/fileExtractor.js';

/**
 * Service for file operations
 */
class FileService {
  /**
   * Validate file extension
   * @param {string} fileName - File name to validate
   * @returns {boolean} - True if file extension is supported
   */
  isFileSupported(fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase();
    return ext ? FileExtractor.isSupported(`.${ext}`) : false;
  }

  /**
   * Get supported file extensions
   * @returns {Array<string>} - Array of supported extensions
   */
  getSupportedExtensions() {
    return FileExtractor.getSupportedExtensions();
  }

  /**
   * Extract file extension from filename
   * @param {string} fileName - File name
   * @returns {string} - File extension (with dot)
   */
  getFileExtension(fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase();
    return ext ? `.${ext}` : '';
  }
}

export const fileService = new FileService();

