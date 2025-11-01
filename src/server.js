import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdir } from 'fs/promises';
import { config } from './config/index.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = config.port;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (test page)
app.use(express.static(config.paths.public));

// API routes
app.use('/api', routes);

// Error handling middleware (must be last)
app.use(errorHandler);

/**
 * Initialize and start the server
 */
async function startServer() {
  try {
    // Create uploads directory if it doesn't exist
    await mkdir(config.upload.uploadsDir, { recursive: true });
    console.log(`📁 Upload directory ready: ${config.upload.uploadsDir}`);

    // Start server
    app.listen(PORT, () => {
      console.log(`\n🚀 Resume Parser API Server running on port ${PORT}`);
      console.log(`🌍 Environment: ${config.nodeEnv}`);
      console.log(`📝 Supported formats: ${config.upload.allowedMimeTypes.length} types`);
      console.log(`\n📍 Endpoints:`);
      console.log(`  POST http://localhost:${PORT}/api/resume/upload - Upload and parse resume file`);
      console.log(`  POST http://localhost:${PORT}/api/resume/parse - Parse resume text`);
      console.log(`  GET  http://localhost:${PORT}/api/health - Health check`);
      console.log(`  GET  http://localhost:${PORT}/ - API information\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
