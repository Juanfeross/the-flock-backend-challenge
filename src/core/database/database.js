import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let db = null;

export const initDatabase = () => {
  if (db) {
    return db;
  }

  db = new Database(join(__dirname, '../../../products.db'));

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      price REAL NOT NULL CHECK(price >= 0),
      stock INTEGER NOT NULL CHECK(stock >= 0),
      status TEXT NOT NULL DEFAULT 'active'
    )
  `);

  const count = db.prepare('SELECT COUNT(*) as count FROM products').get();
  if (count.count === 0) {
    const insert = db.prepare(`
      INSERT INTO products (id, name, sku, price, stock, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const products = [
      ['1', 'Taza Cerámica', 'TAZ-001', 9.99, 50, 'active'],
      ['2', 'Camisa Negra', 'CAM-NEG-002', 19.99, 15, 'active'],
      ['3', 'Cuaderno A5', 'CUE-A5-003', 4.5, 0, 'inactive']
    ];

    const insertMany = db.transaction((products) => {
      for (const product of products) {
        insert.run(...product);
      }
    });

    insertMany(products);
  }

  return db;
};

export const getDatabase = () => {
  if (!db) {
    return initDatabase();
  }
  return db;
};

