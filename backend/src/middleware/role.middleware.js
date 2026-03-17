const { error } = require('../utils/response.util');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 'token_required', 401, null, req.lang);
    }
    if (!roles.includes(req.user.role)) {
      return error(res, 'forbidden', 403, null, req.lang);
    }
    next();
  };
};

module.exports = authorize;
