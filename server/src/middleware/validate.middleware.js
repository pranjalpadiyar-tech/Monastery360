function validate(schema) {
  return (req, res, next) => {
    try {
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Validation failed',
          details: parsed.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      req.body = parsed.data;
      next();
    } catch (err) {
      return res.status(400).json({ error: 'Invalid request body', message: err.message });
    }
  };
}

module.exports = { validate };
