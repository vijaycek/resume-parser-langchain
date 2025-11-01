import express from 'express';
import resumeRoutes from './resumeRoutes.js';
import healthRoutes from './healthRoutes.js';
import { healthController } from '../controllers/healthController.js';
import { resumeController } from '../controllers/resumeController.js';
import { upload } from '../middleware/upload.js';
import { validateFileUpload, validateParseText } from '../middleware/validator.js';

const router = express.Router();

// API routes
router.use('/resume', resumeRoutes);
router.use('/health', healthRoutes);

// Backward compatibility routes (legacy endpoints)
router.post('/upload', 
  upload.single('resume'),
  validateFileUpload,
  resumeController.uploadAndParse.bind(resumeController)
);

router.post('/parse',
  validateParseText,
  resumeController.parseText.bind(resumeController)
);

// Root endpoint
router.get('/', healthController.getApiInfo.bind(healthController));

export default router;

