import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { errorHandler } from '../../src/core/errors/error.middleware.js';

describe('errorHandler Middleware', () => {
  let req, res, next;

  let consoleErrorSpy;

  beforeEach(() => {
    req = {
      method: 'POST',
      path: '/products'
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
    
    // Mock console.error para no mostrar logs en tests
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    if (consoleErrorSpy && typeof consoleErrorSpy.mockRestore === 'function') {
      consoleErrorSpy.mockRestore();
    }
  });

  it('debería manejar error de SKU duplicado con 409', () => {
    const error = new Error('SKU ya existe');

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Conflict',
      message: 'El SKU ya existe'
    });
    expect(console.error).toHaveBeenCalledWith('Error:', error);
  });

  it('debería manejar ValidationError con 400', () => {
    const error = new Error('Validation failed');
    error.name = 'ValidationError';

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Validation Error',
      message: 'Validation failed'
    });
  });

  it('debería manejar error de producto no encontrado con 404', () => {
    const error = new Error('Producto no encontrado');

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Not Found',
      message: 'Producto no encontrado'
    });
  });

  it('debería manejar errores genéricos con 500', () => {
    const error = new Error('Error desconocido');

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un error en el servidor'
    });
    expect(console.error).toHaveBeenCalledWith('Error:', error);
  });

  it('debería manejar errores sin mensaje', () => {
    const error = new Error();

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un error en el servidor'
    });
  });
});

