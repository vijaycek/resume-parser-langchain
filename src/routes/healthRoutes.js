import express from 'express';
import { healthController } from '../controllers/healthController.js';

const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/', healthController.healthCheck.bind(healthController));

export default router;

