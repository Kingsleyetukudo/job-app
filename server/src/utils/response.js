const sendSuccess = (
  res,
  {
    statusCode = 200,
    message = 'Success',
    data = null,
    meta = null
  } = {}
) =>
  res.status(statusCode).json({
    message,
    data,
    meta
  });

const sendMessage = (res, message, statusCode = 200, meta = null) =>
  sendSuccess(res, { statusCode, message, data: null, meta });

module.exports = { sendSuccess, sendMessage };
