// Central error handler. Keep messages generic for security.
export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  return res.status(err.status || 500).json({ error: err.message || 'Server error' });
};
