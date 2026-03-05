export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Invalid request body',
        details: result.error.issues
      });
    }

    req.validatedBody = result.data;
    return next();
  };
}
