import { ProductModel } from './product.model.js';
import { randomUUID } from 'crypto';

export class ProductService {
  static getAllProducts() {
    return ProductModel.getAll();
  }

  static getProductById(id) {
    const product = ProductModel.getById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }
    return product;
  }

  static createProduct(productData) {
    const { 
      name, 
      sku, 
      price = productData.price !== undefined ? productData.price : 0, 
      stock = productData.stock !== undefined ? productData.stock : 0, 
      status = 'active' 
    } = productData;

    const existingProduct = ProductModel.getBySku(sku);
    if (existingProduct) {
      throw new Error('SKU ya existe');
    }

    const id = randomUUID();
    return ProductModel.create({
      id,
      name: name.trim(),
      sku: sku.trim(),
      price,
      stock,
      status
    });
  }

  static updateProductStock(id, stock) {
    const product = ProductModel.getById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    const updatedProduct = ProductModel.updateStock(id, stock);
    if (!updatedProduct) {
      throw new Error('Producto no encontrado');
    }

    return updatedProduct;
  }

  static async reindexProduct(id) {
    const product = ProductModel.getById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Product ${id} reindexed successfully`);
        resolve({ productId: id, message: 'Reindexación completada' });
      }, Math.random() * 1000 + 2000);
    });
  }
}

