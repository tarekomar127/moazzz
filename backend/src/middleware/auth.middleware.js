const { verifyToken } = require('../config/jwt');
const { error } = require('../utils/response.util');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'token_required', 401, null, req.lang);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    return error(res, 'invalid_token', 401, null, req.lang);
  }
};

module.exports = authenticate;
