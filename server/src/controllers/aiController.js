const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/response');

exports.tailorResume = async (req, res, next) => {
  try {
    const { resumeText = '', jobDescription = '' } = req.body;
    const tailoredResume = [
      'Tailored Resume Draft',
      '',
      'Summary',
      `Optimized for role keywords from: ${jobDescription.slice(0, 140)}`,
      '',
      'Experience Highlights',
      resumeText.slice(0, 600)
    ].join('\n');

    return sendSuccess(res, {
      message: 'Tailored resume generated',
      data: {
        tailoredResume,
        suggestions: [
          'Prioritize quantified impact in each experience bullet.',
          'Mirror the top 5 keywords from the job description.',
          'Keep summary under 4 lines with role alignment.'
        ]
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to tailor resume', [error.message]));
  }
};
