// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = Number(err.status) || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
}
