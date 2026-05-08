const express = require('express');
const multer = require('multer');
const { analyzeProduct } = require('../controllers/analysisController');

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/analyze', upload.single('image'), analyzeProduct);

module.exports = router;
