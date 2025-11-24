import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { validateProduct, validateStockUpdate } from '../../src/modules/products/product.validators.js';

describe('Validators', () => {
  describe('validateProduct', () => {
    let req, res, next;

    beforeEach(() => {
      req = {
        body: {}
      };
      res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      next = jest.fn();
    });

    it('debería pasar validación con datos válidos', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001',
        price: 10.99,
        stock: 5
      };

      validateProduct(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });

    it('debería rechazar cuando name está ausente', () => {
      req.body = {
        sku: 'TEST-001',
        price: 10
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "name" es obligatorio']
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('debería rechazar cuando name está vacío', () => {
      req.body = {
        name: '   ',
        sku: 'TEST-001',
        price: 10
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "name" es obligatorio']
      });
    });

    it('debería rechazar cuando sku está ausente', () => {
      req.body = {
        name: 'Producto Test',
        price: 10
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "sku" es obligatorio']
      });
    });

    it('debería rechazar cuando sku está vacío', () => {
      req.body = {
        name: 'Producto Test',
        sku: '',
        price: 10
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "sku" es obligatorio']
      });
    });

    it('debería rechazar cuando price es negativo', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001',
        price: -10
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "price" debe ser un número mayor o igual a 0']
      });
    });

    it('debería rechazar cuando price no es un número', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001',
        price: 'not-a-number'
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "price" debe ser un número mayor o igual a 0']
      });
    });

    it('debería permitir price igual a 0', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001',
        price: 0
      };

      validateProduct(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('debería rechazar cuando stock es negativo', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001',
        stock: -5
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "stock" debe ser un entero mayor o igual a 0']
      });
    });

    it('debería rechazar cuando stock no es un entero', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001',
        stock: 5.5
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: ['El campo "stock" debe ser un entero mayor o igual a 0']
      });
    });

    it('debería permitir stock igual a 0', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001',
        stock: 0
      };

      validateProduct(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('debería acumular múltiples errores', () => {
      req.body = {
        name: '',
        sku: '',
        price: -10,
        stock: -5
      };

      validateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        messages: expect.arrayContaining([
          'El campo "name" es obligatorio',
          'El campo "sku" es obligatorio',
          'El campo "price" debe ser un número mayor o igual a 0',
          'El campo "stock" debe ser un entero mayor o igual a 0'
        ])
      });
    });

    it('debería permitir price y stock como undefined (valores opcionales)', () => {
      req.body = {
        name: 'Producto Test',
        sku: 'TEST-001'
      };

      validateProduct(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });
  });

  describe('validateStockUpdate', () => {
    let req, res, next;

    beforeEach(() => {
      req = {
        body: {}
      };
      res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      next = jest.fn();
    });

    it('debería pasar validación con stock válido', () => {
      req.body = {
        stock: 25
      };

      validateStockUpdate(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });

    it('debería rechazar cuando stock está ausente', () => {
      req.body = {};

      validateStockUpdate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        message: 'El campo "stock" es obligatorio'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('debería rechazar cuando stock es negativo', () => {
      req.body = {
        stock: -10
      };

      validateStockUpdate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        message: 'El campo "stock" debe ser un entero mayor o igual a 0'
      });
    });

    it('debería rechazar cuando stock no es un entero', () => {
      req.body = {
        stock: 10.5
      };

      validateStockUpdate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        message: 'El campo "stock" debe ser un entero mayor o igual a 0'
      });
    });

    it('debería permitir stock igual a 0', () => {
      req.body = {
        stock: 0
      };

      validateStockUpdate(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('debería rechazar cuando stock no es un número', () => {
      req.body = {
        stock: 'not-a-number'
      };

      validateStockUpdate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        message: 'El campo "stock" debe ser un entero mayor o igual a 0'
      });
    });
  });
});

