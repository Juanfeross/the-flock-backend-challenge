export const apiKeyAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey || apiKey !== 'test-key') {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Se requiere el header x-api-key con valor "test-key"'
    });
  }

  next();
};

