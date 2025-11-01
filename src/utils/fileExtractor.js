import mammoth from 'mammoth';
import { readFile } from 'fs/promises';
import path from 'path';

/**
 * Extract text from various file formats
 */
export class FileExtractor {
  /**
   * Extract text from a file based on its extension
   * @param {string} filePath - Path to the file
   * @param {Buffer} fileBuffer - File buffer (optional, for uploaded files)
   * @returns {Promise<string>} - Extracted text content
   */
  static async extractText(filePath, fileBuffer = null) {
    const extension = path.extname(filePath).toLowerCase();
    
    try {
      switch (extension) {
        case '.pdf':
          return await this.extractFromPDF(filePath, fileBuffer);
        
        case '.docx':
        case '.doc':
          return await this.extractFromDOCX(filePath, fileBuffer);
        
        case '.txt':
        case '.md':
          return await this.extractFromText(filePath, fileBuffer);
        
        default:
          throw new Error(`Unsupported file format: ${extension}. Supported formats: .pdf, .docx, .doc, .txt, .md`);
      }
    } catch (error) {
      throw new Error(`Failed to extract text from ${extension} file: ${error.message}`);
    }
  }

  /**
   * Extract text from PDF file
   * Uses dynamic import to avoid pdf-parse initialization issues
   */
  static async extractFromPDF(filePath, fileBuffer = null) {
    try {
      // Use dynamic import to avoid pdf-parse initialization issues
      const pdfParse = (await import('pdf-parse')).default;
      const pdfBuffer = fileBuffer || await readFile(filePath);
      const data = await pdfParse(pdfBuffer);
      return data.text;
    } catch (error) {
      throw new Error(`PDF extraction failed: ${error.message}`);
    }
  }

  /**
   * Extract text from DOCX file
   */
  static async extractFromDOCX(filePath, fileBuffer = null) {
    try {
      const docxBuffer = fileBuffer || await readFile(filePath);
      const result = await mammoth.extractRawText({ buffer: docxBuffer });
      return result.value;
    } catch (error) {
      throw new Error(`DOCX extraction failed: ${error.message}`);
    }
  }

  /**
   * Extract text from plain text file
   */
  static async extractFromText(filePath, fileBuffer = null) {
    try {
      if (fileBuffer) {
        return fileBuffer.toString('utf-8');
      }
      return await readFile(filePath, 'utf-8');
    } catch (error) {
      throw new Error(`Text extraction failed: ${error.message}`);
    }
  }

  /**
   * Get supported file extensions
   */
  static getSupportedExtensions() {
    return ['.pdf', '.docx', '.doc', '.txt', '.md'];
  }

  /**
   * Check if file extension is supported
   */
  static isSupported(extension) {
    return this.getSupportedExtensions().includes(extension.toLowerCase());
  }
}

