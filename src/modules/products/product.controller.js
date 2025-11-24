import { ProductService } from './product.service.js';

export const getAllProducts = (req, res, next) => {
  try {
    const products = ProductService.getAllProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const createProduct = (req, res, next) => {
  try {
    const product = ProductService.createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const updateStock = (req, res, next) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;
    const updatedProduct = ProductService.updateProductStock(id, stock);
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

export const reindexProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    ProductService.getProductById(id);
    
    ProductService.reindexProduct(id).catch((error) => {
      console.error(`Reindex error for product ${id}:`, error);
    });

    res.status(202).json({
      message: 'Reindexación iniciada',
      productId: id
    });
  } catch (error) {
    next(error);
  }
};

