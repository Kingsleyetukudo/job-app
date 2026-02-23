const express = require('express');
const { protect } = require('../middleware/auth');
const { validateJobPayload, validateJobUpdatePayload, validateJobIngestPayload } = require('../middleware/validation');
const {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  generatePackage,
  downloadPackage,
  ingestJobs,
  submitJobApplication
} = require('../controllers/jobsController');

const router = express.Router();

router.use(protect);
router.route('/').get(getJobs).post(validateJobPayload, createJob);
router.post('/ingest', validateJobIngestPayload, ingestJobs);
router.route('/:id').put(validateJobUpdatePayload, updateJob).delete(deleteJob);
router.post('/:id/generate-package', generatePackage);
router.get('/:id/download', downloadPackage);
router.post('/:id/submit', submitJobApplication);

module.exports = router;
