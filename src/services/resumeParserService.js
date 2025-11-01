import { ResumeParser } from '../resumeParser.js';
import { FileExtractor } from '../utils/fileExtractor.js';
import { readFile, unlink } from 'fs/promises';
import { ERROR_MESSAGES } from '../constants/index.js';
import { ResumeParseError, FileProcessingError, ValidationError } from '../utils/errors.js';

/**
 * Service for resume parsing operations
 * Handles business logic for parsing resumes from files or text
 */
class ResumeParserService {
  constructor() {
    this.parser = new ResumeParser();
  }

  /**
   * Parse resume text
   * @param {string} resumeText - The resume text content
   * @returns {Promise<Object>} - Parsed resume data
   * @throws {ResumeParseError} - If parsing fails
   */
  async parseResumeText(resumeText) {
    if (!resumeText || resumeText.trim().length === 0) {
      throw new ValidationError('Resume text cannot be empty');
    }

    try {
      return await this.parser.parseResumeText(resumeText.trim());
    } catch (error) {
      throw new ResumeParseError(
        ERROR_MESSAGES.RESUME_PARSE_FAILED,
        error.message
      );
    }
  }

  /**
   * Extract text from uploaded file and parse it
   * @param {string} filePath - Path to the uploaded file
   * @param {string} fileName - Original filename
   * @returns {Promise<Object>} - Parsed resume data
   * @throws {FileProcessingError|ResumeParseError} - If extraction or parsing fails
   */
  async parseResumeFile(filePath, fileName) {
    try {
      // Read file buffer
      const fileBuffer = await readFile(filePath);
      
      // Extract text from file based on extension
      let resumeText;
      try {
        resumeText = await FileExtractor.extractText(fileName, fileBuffer);
      } catch (error) {
        throw new FileProcessingError(
          ERROR_MESSAGES.TEXT_EXTRACTION_FAILED,
          error.message
        );
      }

      if (!resumeText || resumeText.trim().length === 0) {
        throw new FileProcessingError(ERROR_MESSAGES.TEXT_EXTRACTION_FAILED);
      }

      // Parse the extracted text
      return await this.parseResumeText(resumeText);
    } catch (error) {
      // Re-throw if it's already a known error type
      if (error instanceof FileProcessingError || error instanceof ResumeParseError) {
        throw error;
      }
      throw new FileProcessingError(
        `Failed to process resume file: ${error.message}`
      );
    }
  }

  /**
   * Clean up uploaded file
   * @param {string} filePath - Path to the file to delete
   * @returns {Promise<void>}
   */
  async cleanupFile(filePath) {
    try {
      await unlink(filePath);
    } catch (error) {
      // Log but don't throw - cleanup failures shouldn't break the flow
      console.error(`Failed to delete file ${filePath}:`, error.message);
    }
  }

  /**
   * Get supported file extensions
   * @returns {Array<string>} - Array of supported extensions
   */
  getSupportedFormats() {
    return FileExtractor.getSupportedExtensions();
  }
}

// Export singleton instance
export const resumeParserService = new ResumeParserService();

