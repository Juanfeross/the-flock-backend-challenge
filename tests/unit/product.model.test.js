import { describe, it, expect, beforeAll, beforeEach, afterAll } from '@jest/globals';
import { ProductModel } from '../../src/modules/products/product.model.js';
import { initDatabase, getDatabase } from '../../src/core/database/database.js';

describe('ProductModel', () => {
  let db;

  beforeAll(() => {
    initDatabase();
    db = getDatabase();
  });

  beforeEach(() => {
    // Limpiar y recrear datos de prueba
    db.exec('DELETE FROM products');
    db.exec(`
      INSERT INTO products (id, name, sku, price, stock, status)
      VALUES 
        ('test-1', 'Producto Test 1', 'TEST-001', 10.99, 5, 'active'),
        ('test-2', 'Producto Test 2', 'TEST-002', 20.50, 10, 'active'),
        ('test-3', 'Producto Test 3', 'TEST-003', 5.00, 0, 'inactive')
    `);
  });

  afterAll(() => {
    // Limpiar después de todos los tests
    db.exec('DELETE FROM products');
  });

  describe('getAll', () => {
    it('debería retornar todos los productos', () => {
      const products = ProductModel.getAll();

      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBe(3);
      expect(products[0]).toHaveProperty('id');
      expect(products[0]).toHaveProperty('name');
      expect(products[0]).toHaveProperty('sku');
      expect(products[0]).toHaveProperty('price');
      expect(products[0]).toHaveProperty('stock');
      expect(products[0]).toHaveProperty('status');
    });
  });

  describe('getById', () => {
    it('debería retornar un producto cuando existe', () => {
      const product = ProductModel.getById('test-1');

      expect(product).not.toBeNull();
      expect(product.id).toBe('test-1');
      expect(product.name).toBe('Producto Test 1');
      expect(product.sku).toBe('TEST-001');
    });

    it('debería retornar undefined cuando no existe', () => {
      const product = ProductModel.getById('no-existe');

      expect(product).toBeUndefined();
    });
  });

  describe('getBySku', () => {
    it('debería retornar un producto por SKU cuando existe', () => {
      const product = ProductModel.getBySku('TEST-001');

      expect(product).not.toBeNull();
      expect(product.sku).toBe('TEST-001');
      expect(product.name).toBe('Producto Test 1');
    });

    it('debería retornar undefined cuando el SKU no existe', () => {
      const product = ProductModel.getBySku('NO-EXISTE');

      expect(product).toBeUndefined();
    });
  });

  describe('create', () => {
    it('debería crear un nuevo producto', () => {
      const newProduct = {
        id: 'test-new',
        name: 'Nuevo Producto',
        sku: 'TEST-NEW',
        price: 15.99,
        stock: 20,
        status: 'active'
      };

      const created = ProductModel.create(newProduct);

      expect(created).not.toBeNull();
      expect(created.id).toBe('test-new');
      expect(created.name).toBe('Nuevo Producto');
      expect(created.sku).toBe('TEST-NEW');
      expect(created.price).toBe(15.99);
      expect(created.stock).toBe(20);
    });

    it('debería usar status "active" por defecto', () => {
      const newProduct = {
        id: 'test-default',
        name: 'Producto Default',
        sku: 'TEST-DEFAULT',
        price: 10,
        stock: 5
      };

      const created = ProductModel.create(newProduct);

      expect(created.status).toBe('active');
    });

    it('debería lanzar error cuando el SKU ya existe', () => {
      const duplicateProduct = {
        id: 'test-dup',
        name: 'Producto Duplicado',
        sku: 'TEST-001', // SKU ya existe
        price: 10,
        stock: 5
      };

      expect(() => {
        ProductModel.create(duplicateProduct);
      }).toThrow('SKU ya existe');
    });
  });

  describe('updateStock', () => {
    it('debería actualizar el stock de un producto existente', () => {
      const updated = ProductModel.updateStock('test-1', 100);

      expect(updated).not.toBeNull();
      expect(updated.id).toBe('test-1');
      expect(updated.stock).toBe(100);
      expect(updated.name).toBe('Producto Test 1'); // Otros campos no cambian
    });

    it('debería retornar null cuando el producto no existe', () => {
      const updated = ProductModel.updateStock('no-existe', 50);

      expect(updated).toBeNull();
    });

    it('debería permitir actualizar stock a 0', () => {
      const updated = ProductModel.updateStock('test-1', 0);

      expect(updated).not.toBeNull();
      expect(updated.stock).toBe(0);
    });
  });
});

