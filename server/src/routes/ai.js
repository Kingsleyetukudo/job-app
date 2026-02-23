const express = require('express');
const { tailorResume } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { validateTailorPayload } = require('../middleware/validation');

const router = express.Router();

router.post('/tailor', protect, validateTailorPayload, tailorResume);

module.exports = router;
