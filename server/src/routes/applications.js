const express = require('express');
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const {
  validateApplicationPayload,
  validateApplicationUpdatePayload
} = require('../middleware/validation');

const router = express.Router();

router.use(protect);
router.route('/').get(getApplications).post(validateApplicationPayload, createApplication);
router
  .route('/:id')
  .get(getApplicationById)
  .put(validateApplicationUpdatePayload, updateApplication)
  .delete(deleteApplication);

module.exports = router;
