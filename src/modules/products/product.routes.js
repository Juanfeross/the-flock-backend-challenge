import express from 'express';
import {
  getAllProducts,
  createProduct,
  updateStock,
  reindexProduct
} from './product.controller.js';
import { apiKeyAuth } from '../../core/middleware/auth.middleware.js';
import { validateProduct, validateStockUpdate } from './product.validators.js';

const router = express.Router();

router.get('/', getAllProducts);
router.post('/', apiKeyAuth, validateProduct, createProduct);
router.patch('/:id/stock', apiKeyAuth, validateStockUpdate, updateStock);
router.post('/:id/reindex', apiKeyAuth, reindexProduct);

export default router;

