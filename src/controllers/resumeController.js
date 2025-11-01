import { resumeParserService } from '../services/resumeParserService.js';
import { fileService } from '../services/fileService.js';
import { ResponseUtil } from '../utils/response.js';
import { SUCCESS_MESSAGES } from '../constants/index.js';

/**
 * Controller for resume parsing operations
 * Handles HTTP requests and responses for resume parsing endpoints
 */
export class ResumeController {
  /**
   * Upload and parse a resume file
   * @route POST /api/resume/upload
   * @route POST /api/upload (legacy)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async uploadAndParse(req, res, next) {
    const fileName = req.file?.originalname || 'unknown';
    const fileExtension = fileService.getFileExtension(fileName);
    
    console.log(`\n📤 [API] File upload request received`);
    console.log(`   File: ${fileName} (${fileExtension})`);
    console.log(`   Size: ${(req.file?.size / 1024).toFixed(2)} KB`);
    
    try {
      const filePath = req.file.path;

      // Parse the resume file
      const parsedData = await resumeParserService.parseResumeFile(filePath, fileName);

      // Clean up uploaded file (always attempt cleanup, even if parsing fails)
      await resumeParserService.cleanupFile(filePath);

      // Log success
      const errorCount = parsedData.errors?.length || 0;
      if (errorCount > 0) {
        console.warn(`⚠️  [API] File parsed with ${errorCount} error(s): ${fileName}`);
      } else {
        console.log(`✅ [API] File parsed successfully: ${fileName}`);
      }

      // Return success response
      return ResponseUtil.success(res, 200, {
        fileName,
        fileType: fileExtension,
        ...parsedData,
      }, SUCCESS_MESSAGES.FILE_PARSED);

    } catch (error) {
      console.error(`❌ [API] File parsing failed: ${fileName}`);
      console.error(`   Error: ${error.message}`);
      
      // Clean up file on error
      if (req.file?.path) {
        await resumeParserService.cleanupFile(req.file.path).catch(err => {
          console.error('   Cleanup failed after error:', err);
        });
      }
      next(error);
    }
  }

  /**
   * Parse resume text directly
   * @route POST /api/resume/parse
   * @route POST /api/parse (legacy)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
  async parseText(req, res, next) {
    const textLength = req.body?.text?.length || 0;
    
    console.log(`\n📝 [API] Text parse request received`);
    console.log(`   Text length: ${textLength} characters`);
    
    try {
      const { text } = req.body;

      // Parse the resume text
      const parsedData = await resumeParserService.parseResumeText(text);

      // Log success
      const errorCount = parsedData.errors?.length || 0;
      if (errorCount > 0) {
        console.warn(`⚠️  [API] Text parsed with ${errorCount} error(s)`);
      } else {
        console.log(`✅ [API] Text parsed successfully`);
      }

      // Return success response
      return ResponseUtil.success(res, 200, parsedData, SUCCESS_MESSAGES.TEXT_PARSED);

    } catch (error) {
      console.error(`❌ [API] Text parsing failed`);
      console.error(`   Error: ${error.message}`);
      next(error);
    }
  }
}

export const resumeController = new ResumeController();

