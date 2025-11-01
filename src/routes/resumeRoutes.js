import express from 'express';
import { resumeController } from '../controllers/resumeController.js';
import { upload } from '../middleware/upload.js';
import { validateFileUpload, validateParseText } from '../middleware/validator.js';

const router = express.Router();

/**
 * @route   POST /api/resume/upload
 * @desc    Upload and parse a resume file
 * @access  Public
 */
router.post('/upload', 
  upload.single('resume'),
  validateFileUpload,
  resumeController.uploadAndParse.bind(resumeController)
);

/**
 * @route   POST /api/resume/parse
 * @desc    Parse resume text directly
 * @access  Public
 */
router.post('/parse',
  validateParseText,
  resumeController.parseText.bind(resumeController)
);

export default router;

