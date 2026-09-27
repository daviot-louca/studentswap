export const validate = (schema, location = null) => {
  return (req, res, next) => {
    const result = schema.safeParse(
      location
        ? req[location]
        : {
            body: req.body,
            params: req.params,
            query: req.query,
          },
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: "Données invalides",
        details: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    if (!location && result.data.body !== undefined) {
      req.body = result.data.body;
    }

    if (!location && result.data.params !== undefined) {
      Object.assign(req.params, result.data.params);
    }

    next();
  };
};
