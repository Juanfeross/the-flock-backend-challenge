import { getDatabase } from '../../core/database/database.js';

export class ProductModel {
  static getAll() {
    const db = getDatabase();
    return db.prepare('SELECT * FROM products').all();
  }

  static getById(id) {
    const db = getDatabase();
    return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  }

  static getBySku(sku) {
    const db = getDatabase();
    return db.prepare('SELECT * FROM products WHERE sku = ?').get(sku);
  }

  static create(product) {
    const db = getDatabase();
    const { id, name, sku, price, stock, status = 'active' } = product;
    
    try {
      const result = db
        .prepare('INSERT INTO products (id, name, sku, price, stock, status) VALUES (?, ?, ?, ?, ?, ?)')
        .run(id, name, sku, price, stock, status);
      
      return this.getById(id);
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        throw new Error('SKU ya existe');
      }
      throw error;
    }
  }

  static updateStock(id, stock) {
    const db = getDatabase();
    const result = db
      .prepare('UPDATE products SET stock = ? WHERE id = ?')
      .run(stock, id);
    
    if (result.changes === 0) {
      return null;
    }
    
    return this.getById(id);
  }
}

