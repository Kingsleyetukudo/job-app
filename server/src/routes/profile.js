const express = require('express');
const { protect } = require('../middleware/auth');
const { validateProfilePayload } = require('../middleware/validation');
const { uploadResume } = require('../middleware/upload');
const { getProfile, upsertProfile, uploadResume: uploadResumeHandler, downloadResume } = require('../controllers/profileController');

const router = express.Router();

router.use(protect);
router.get('/', getProfile);
router.put('/', validateProfilePayload, upsertProfile);
router.post('/resume', uploadResume.single('resume'), uploadResumeHandler);
router.get('/resume', downloadResume);

module.exports = router;
