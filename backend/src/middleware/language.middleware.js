const languageMiddleware = (req, res, next) => {
  const lang = req.query.lang ||
    (req.headers['accept-language'] || '').split(',')[0].split('-')[0].toLowerCase();
  req.lang = ['ar', 'en'].includes(lang) ? lang : 'ar';
  next();
};

module.exports = languageMiddleware;
