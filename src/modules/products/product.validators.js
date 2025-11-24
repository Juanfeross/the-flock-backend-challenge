export const validateProduct = (req, res, next) => {
  const { name, sku, price, stock } = req.body;
  const errors = [];

  if (!name || (typeof name === 'string' && name.trim() === '')) {
    errors.push('El campo "name" es obligatorio');
  }

  if (!sku || (typeof sku === 'string' && sku.trim() === '')) {
    errors.push('El campo "sku" es obligatorio');
  }

  if (price !== undefined && price !== null) {
    if (typeof price !== 'number' || isNaN(price) || price < 0) {
      errors.push('El campo "price" debe ser un número mayor o igual a 0');
    }
  }

  if (stock !== undefined && stock !== null) {
    if (typeof stock !== 'number' || isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
      errors.push('El campo "stock" debe ser un entero mayor o igual a 0');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation Error',
      messages: errors
    });
  }

  next();
};

export const validateStockUpdate = (req, res, next) => {
  const { stock } = req.body;

  if (stock === undefined) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'El campo "stock" es obligatorio'
    });
  }

  if (typeof stock !== 'number' || stock < 0 || !Number.isInteger(stock)) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'El campo "stock" debe ser un entero mayor o igual a 0'
    });
  }

  next();
};

