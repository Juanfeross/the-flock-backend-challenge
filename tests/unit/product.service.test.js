import { describe, it, expect, beforeAll, beforeEach, jest } from '@jest/globals';
import { ProductService } from '../../src/modules/products/product.service.js';
import { ProductModel } from '../../src/modules/products/product.model.js';
import { initDatabase, getDatabase } from '../../src/core/database/database.js';

// Usamos la base de datos real pero aislada para tests unitarios
let db;

beforeAll(() => {
  initDatabase();
  db = getDatabase();
});

describe('ProductService', () => {
  beforeEach(() => {
    // Limpiar y preparar datos de prueba
    db.exec(`DELETE FROM products WHERE id LIKE 'test-svc-%'`);
  });

  describe('getAllProducts', () => {
    it('debería retornar todos los productos', () => {
      // Asegurar que hay al menos un producto
      ProductService.createProduct({
        name: 'Producto Test GetAll',
        sku: `SKU-GETALL-${Date.now()}`,
        price: 10,
        stock: 5
      });

      const result = ProductService.getAllProducts();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      result.forEach(product => {
        expect(product).toHaveProperty('id');
        expect(product).toHaveProperty('name');
        expect(product).toHaveProperty('sku');
      });
    });
  });

  describe('getProductById', () => {
    it('debería retornar un producto cuando existe', () => {
      // Usar un producto que sabemos que existe (de los datos iniciales)
      const products = ProductService.getAllProducts();
      if (products.length > 0) {
        const productId = products[0].id;
        const result = ProductService.getProductById(productId);

        expect(result).not.toBeNull();
        expect(result.id).toBe(productId);
      }
    });

    it('debería lanzar error cuando el producto no existe', () => {
      expect(() => {
        ProductService.getProductById('no-existe-999');
      }).toThrow('Producto no encontrado');
    });
  });

  describe('createProduct', () => {
    it('debería crear un producto con datos válidos', () => {
      const productData = {
        name: 'Nuevo Producto Service',
        sku: `SKU-SVC-${Date.now()}`,
        price: 15.99,
        stock: 10
      };

      const result = ProductService.createProduct(productData);

      expect(result).not.toBeNull();
      expect(result.name).toBe('Nuevo Producto Service');
      expect(result.sku).toBe(productData.sku);
      expect(result.price).toBe(15.99);
      expect(result.stock).toBe(10);
      expect(result.status).toBe('active');
    });

    it('debería usar valores por defecto cuando price y stock no se proporcionan', () => {
      const productData = {
        name: 'Producto Sin Precio',
        sku: `SKU-DEF-${Date.now()}`
      };

      const result = ProductService.createProduct(productData);

      expect(result.price).toBe(0);
      expect(result.stock).toBe(0);
      expect(result.status).toBe('active');
    });

    it('debería lanzar error cuando el SKU ya existe', () => {
      const uniqueSku = `SKU-DUP-${Date.now()}`;
      const productData = {
        name: 'Producto Duplicado',
        sku: uniqueSku,
        price: 10,
        stock: 5
      };

      // Crear primer producto
      ProductService.createProduct(productData);

      // Intentar crear otro con el mismo SKU
      expect(() => {
        ProductService.createProduct(productData);
      }).toThrow('SKU ya existe');
    });

    it('debería trimear name y sku', () => {
      const productData = {
        name: '  Producto con espacios  ',
        sku: `  SKU-SPACES-${Date.now()}  `,
        price: 10,
        stock: 5
      };

      const result = ProductService.createProduct(productData);

      expect(result.name).toBe('Producto con espacios');
      expect(result.sku.trim()).toBe(result.sku); // Verificar que está trimeado
    });
  });

  describe('updateProductStock', () => {
    it('debería actualizar el stock de un producto existente', () => {
      // Crear un producto de prueba
      const product = ProductService.createProduct({
        name: 'Producto Stock Update',
        sku: `SKU-STOCK-${Date.now()}`,
        price: 10,
        stock: 5
      });

      const result = ProductService.updateProductStock(product.id, 25);

      expect(result).not.toBeNull();
      expect(result.id).toBe(product.id);
      expect(result.stock).toBe(25);
      expect(result.name).toBe('Producto Stock Update'); // Otros campos no cambian
    });

    it('debería lanzar error cuando el producto no existe', () => {
      expect(() => {
        ProductService.updateProductStock('no-existe-999', 25);
      }).toThrow('Producto no encontrado');
    });
  });

  describe('reindexProduct', () => {
    it('debería retornar una promesa que se resuelve después de 2-3 segundos', async () => {
      // Crear un producto de prueba
      const product = ProductService.createProduct({
        name: 'Producto Reindex',
        sku: `SKU-REINDEX-${Date.now()}`,
        price: 10,
        stock: 5
      });

      const startTime = Date.now();
      const result = await ProductService.reindexProduct(product.id);
      const endTime = Date.now();
      const duration = endTime - startTime;

      expect(result).toEqual({
        productId: product.id,
        message: 'Reindexación completada'
      });
      // Verificar que tomó al menos 2 segundos (con margen de error)
      expect(duration).toBeGreaterThanOrEqual(1900);
      expect(duration).toBeLessThan(4000);
    }, 5000); // Timeout de 5 segundos para este test

    it('debería lanzar error cuando el producto no existe', async () => {
      await expect(ProductService.reindexProduct('no-existe-999')).rejects.toThrow(
        'Producto no encontrado'
      );
    });
  });
});

