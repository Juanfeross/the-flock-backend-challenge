import request from 'supertest';
import express from 'express';
import { initDatabase } from '../../src/core/database/database.js';
import productRoutes from '../../src/modules/products/product.routes.js';
import { errorHandler } from '../../src/core/errors/error.middleware.js';

const app = express();
app.use(express.json());
app.use('/products', productRoutes);
app.use(errorHandler);

// Inicializar base de datos antes de los tests
beforeAll(() => {
  initDatabase();
});

describe('Product API - Integration Tests', () => {
  const API_KEY = 'test-key';

  describe('GET /products', () => {
    it('debería obtener todos los productos', async () => {
      const response = await request(app)
        .get('/products')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('sku');
      expect(response.body[0]).toHaveProperty('price');
      expect(response.body[0]).toHaveProperty('stock');
      expect(response.body[0]).toHaveProperty('status');
    });

    it('debería retornar productos con estructura correcta', async () => {
      const response = await request(app)
        .get('/products')
        .expect(200);

      response.body.forEach(product => {
        expect(typeof product.id).toBe('string');
        expect(typeof product.name).toBe('string');
        expect(typeof product.sku).toBe('string');
        expect(typeof product.price).toBe('number');
        expect(typeof product.stock).toBe('number');
        expect(['active', 'inactive']).toContain(product.status);
      });
    });
  });

  describe('POST /products', () => {
    it('debería crear un producto con autenticación válida', async () => {
      const newProduct = {
        name: 'Producto Test Integration',
        sku: `TEST-INT-${Date.now()}`,
        price: 15.99,
        stock: 10
      };

      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send(newProduct)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(newProduct.name);
      expect(response.body.sku).toBe(newProduct.sku);
      expect(response.body.price).toBe(newProduct.price);
      expect(response.body.stock).toBe(newProduct.stock);
      expect(response.body.status).toBe('active');
    });

    it('debería crear producto con valores por defecto cuando price y stock no se proporcionan', async () => {
      const newProduct = {
        name: 'Producto Sin Precio',
        sku: `TEST-DEF-${Date.now()}`
      };

      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send(newProduct)
        .expect(201);

      expect(response.body.price).toBe(0);
      expect(response.body.stock).toBe(0);
    });

    it('debería rechazar creación sin autenticación', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 'Producto Test',
          sku: 'TEST-001',
          price: 10
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Unauthorized');
    });

    it('debería rechazar creación sin name', async () => {
      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send({
          sku: 'TEST-002',
          price: 10
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.messages).toContain('El campo "name" es obligatorio');
    });

    it('debería rechazar creación sin sku', async () => {
      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send({
          name: 'Producto Test',
          price: 10
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.messages).toContain('El campo "sku" es obligatorio');
    });

    it('debería rechazar creación con SKU duplicado', async () => {
      const uniqueSku = `DUP-${Date.now()}`;
      const product = {
        name: 'Producto Duplicado',
        sku: uniqueSku,
        price: 10,
        stock: 5
      };

      // Crear primer producto
      await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send(product)
        .expect(201);

      // Intentar crear otro con el mismo SKU
      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send(product)
        .expect(409);

      expect(response.body).toHaveProperty('error');
      expect(response.body.message).toBe('El SKU ya existe');
    });

    it('debería rechazar creación con price negativo', async () => {
      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send({
          name: 'Producto Test',
          sku: `TEST-${Date.now()}`,
          price: -10
        })
        .expect(400);

      expect(response.body.messages).toContain('El campo "price" debe ser un número mayor o igual a 0');
    });

    it('debería rechazar creación con stock negativo', async () => {
      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send({
          name: 'Producto Test',
          sku: `TEST-${Date.now()}`,
          stock: -5
        })
        .expect(400);

      expect(response.body.messages).toContain('El campo "stock" debe ser un entero mayor o igual a 0');
    });
  });

  describe('PATCH /products/:id/stock', () => {
    let testProductId;

    beforeAll(async () => {
      // Crear un producto de prueba
      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send({
          name: 'Producto Stock Test',
          sku: `STOCK-TEST-${Date.now()}`,
          price: 10,
          stock: 5
        });
      testProductId = response.body.id;
    });

    it('debería actualizar el stock con autenticación válida', async () => {
      const response = await request(app)
        .patch(`/products/${testProductId}/stock`)
        .set('x-api-key', API_KEY)
        .send({ stock: 25 })
        .expect(200);

      expect(response.body).toHaveProperty('id', testProductId);
      expect(response.body).toHaveProperty('stock', 25);
    });

    it('debería rechazar actualización sin autenticación', async () => {
      const response = await request(app)
        .patch(`/products/${testProductId}/stock`)
        .send({ stock: 25 })
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Unauthorized');
    });

    it('debería rechazar actualización de producto inexistente', async () => {
      const response = await request(app)
        .patch('/products/99999999-invalid-id/stock')
        .set('x-api-key', API_KEY)
        .send({ stock: 25 })
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.message).toBe('Producto no encontrado');
    });

    it('debería rechazar actualización sin stock en body', async () => {
      const response = await request(app)
        .patch(`/products/${testProductId}/stock`)
        .set('x-api-key', API_KEY)
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.message).toBe('El campo "stock" es obligatorio');
    });

    it('debería permitir actualizar stock a 0', async () => {
      const response = await request(app)
        .patch(`/products/${testProductId}/stock`)
        .set('x-api-key', API_KEY)
        .send({ stock: 0 })
        .expect(200);

      expect(response.body.stock).toBe(0);
    });
  });

  describe('POST /products/:id/reindex', () => {
    let testProductId;

    beforeAll(async () => {
      // Crear un producto de prueba
      const response = await request(app)
        .post('/products')
        .set('x-api-key', API_KEY)
        .send({
          name: 'Producto Reindex Test',
          sku: `REINDEX-TEST-${Date.now()}`,
          price: 10,
          stock: 5
        });
      testProductId = response.body.id;
    });

    it('debería iniciar reindexación y responder con 202', async () => {
      const response = await request(app)
        .post(`/products/${testProductId}/reindex`)
        .set('x-api-key', API_KEY)
        .expect(202);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('productId', testProductId);
      expect(response.body.message).toBe('Reindexación iniciada');
    });

    it('debería rechazar reindexación sin autenticación', async () => {
      const response = await request(app)
        .post(`/products/${testProductId}/reindex`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Unauthorized');
    });

    it('debería rechazar reindexación de producto inexistente', async () => {
      const response = await request(app)
        .post('/products/99999999-invalid-id/reindex')
        .set('x-api-key', API_KEY)
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.message).toBe('Producto no encontrado');
    });
  });
});

