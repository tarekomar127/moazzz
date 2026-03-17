const { validationResult } = require('express-validator');
const { error } = require('../utils/response.util');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return error(res, 'validation_error', 400, errors.array().map(e => e.msg), req.lang);
  }
  next();
};

module.exports = validate;
