export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.message === 'SKU ya existe') {
    return res.status(409).json({
      error: 'Conflict',
      message: 'El SKU ya existe'
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      message: err.message
    });
  }

  if (err.message === 'Producto no encontrado') {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Producto no encontrado'
    });
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Ha ocurrido un error en el servidor'
  });
};

