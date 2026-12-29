function formatValidationErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message,
  }));
}

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: formatValidationErrors(result.error),
      });
    }

    req.body = result.data;
    return next();
  };
}

export function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: formatValidationErrors(result.error),
      });
    }

    req.validatedQuery = result.data;
    return next();
  };
}
