const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  explain,
  translate,
  generateAnswer,
  askDoubt,
  processImage,
  processPDF,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { aiRateLimiter } = require('../middleware/rateLimiter');
const { validateAIRequest } = require('../middleware/validator');
const { FILE_UPLOAD_CONFIG } = require('../config/security');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (FILE_UPLOAD_CONFIG.allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: FILE_UPLOAD_CONFIG.maxFileSize },
  fileFilter,
});

// All routes are protected and rate-limited
router.use(protect);
router.use(aiRateLimiter);

// Text-based AI routes
router.post('/explain', validateAIRequest, explain);
router.post('/translate', validateAIRequest, translate);
router.post('/generate-answer', validateAIRequest, generateAnswer);
router.post('/ask-doubt', validateAIRequest, askDoubt);

// File processing routes
router.post('/process-image', upload.single('image'), processImage);
router.post('/process-pdf', upload.single('pdf'), processPDF);

module.exports = router;
