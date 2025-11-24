import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { apiKeyAuth } from '../../src/core/middleware/auth.middleware.js';

describe('apiKeyAuth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  it('debería permitir acceso con API key válida', () => {
    req.headers['x-api-key'] = 'test-key';

    apiKeyAuth(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('debería rechazar acceso sin API key', () => {
    req.headers = {};

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unauthorized',
      message: 'Se requiere el header x-api-key con valor "test-key"'
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('debería rechazar acceso con API key incorrecta', () => {
    req.headers['x-api-key'] = 'wrong-key';

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unauthorized',
      message: 'Se requiere el header x-api-key con valor "test-key"'
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('debería rechazar acceso con API key vacía', () => {
    req.headers['x-api-key'] = '';

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unauthorized',
      message: 'Se requiere el header x-api-key con valor "test-key"'
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('debería ser case-sensitive para la API key', () => {
    req.headers['x-api-key'] = 'TEST-KEY';

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

