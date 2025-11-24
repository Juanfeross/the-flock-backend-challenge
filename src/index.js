import express from 'express';
import { initDatabase } from './core/database/database.js';
import productRoutes from './modules/products/product.routes.js';
import { errorHandler } from './core/errors/error.middleware.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

initDatabase();

app.use('/products', productRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
