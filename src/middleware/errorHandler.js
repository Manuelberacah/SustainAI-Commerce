export function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const isOperational = status >= 400 && status < 500;

  if (!isOperational) {
    console.error('Unhandled server error', err);
  }

  return res.status(status).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'Something went wrong'
  });
}
