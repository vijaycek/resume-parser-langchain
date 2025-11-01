/**
 * Application constants
 */

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

export const ERROR_MESSAGES = {
  FILE_NOT_UPLOADED: 'No file uploaded. Please upload a file using the "resume" field.',
  FILE_TOO_LARGE: 'File too large. Maximum size is 10MB.',
  FILE_TYPE_UNSUPPORTED: 'Unsupported file type. Please upload a supported format.',
  TEXT_MISSING: 'Missing "text" field in request body',
  TEXT_INVALID: '"text" field must be a non-empty string',
  TEXT_EXTRACTION_FAILED: 'Could not extract text from the file. Please ensure the file contains readable content.',
  RESUME_PARSE_FAILED: 'Failed to parse resume',
  OPENAI_API_KEY_MISSING: 'OPENAI_API_KEY environment variable is required',
};

export const SUCCESS_MESSAGES = {
  FILE_PARSED: 'Resume file parsed successfully',
  TEXT_PARSED: 'Resume text parsed successfully',
};

export const FILE_EXTENSIONS = {
  PDF: '.pdf',
  DOCX: '.docx',
  DOC: '.doc',
  TXT: '.txt',
  MD: '.md',
};

