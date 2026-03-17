const i18n = require('../i18n');

const getMessage = (key, lang = 'ar') => {
  const messages = i18n[lang] || i18n['ar'];
  return messages[key] || key;
};

const success = (res, data = null, messageKey = 'success', statusCode = 200, lang = 'ar') => {
  const response = {
    success: true,
    message: getMessage(messageKey, lang),
  };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

const error = (res, messageKey = 'error', statusCode = 400, details = null, lang = 'ar') => {
  const response = {
    success: false,
    message: getMessage(messageKey, lang),
  };
  if (details) response.details = details;
  return res.status(statusCode).json(response);
};

const paginate = (res, data, total, page, limit, lang = 'ar') => {
  return res.status(200).json({
    success: true,
    data,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    },
  });
};

module.exports = { success, error, paginate, getMessage };
