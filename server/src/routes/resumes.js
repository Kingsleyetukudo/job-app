const express = require('express');
const {
  getResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const {
  validateResumeCreatePayload,
  validateResumeUpdatePayload
} = require('../middleware/validation');

const router = express.Router();

router.use(protect);
router.route('/').get(getResumes).post(validateResumeCreatePayload, createResume);
router.route('/:id').get(getResumeById).put(validateResumeUpdatePayload, updateResume).delete(deleteResume);

module.exports = router;
