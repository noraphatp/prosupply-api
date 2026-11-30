import express from 'express';
import { pool } from './db';

const app = express();
app.use(express.json());

type ProductRow = {
  id: number;
  name: string;
  category_slug: string;
  unit: string;
  price: string;
  min_order_qty: number;
  stock: number;
};

function toProduct(row: ProductRow) {
  return {
    id: row.id,
    name: row.name,
    category: row.category_slug,
    unit: row.unit,
    price: Number(row.price),
    minOrderQty: row.min_order_qty,
    stock: row.stock,
  };
}

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
})

app.get('/hello/:name', (req, res) => {
    res.json({ message: `Hi ${req.params.name}` });
});

app.get('/products', async (req, res) => {
  const result = await pool.query<ProductRow>('SELECT * FROM products ORDER BY id');
  res.json(result.rows.map(toProduct));
});

app.get('/products/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    res.status(400).json({ error: 'id must be a positive whole number' });
    return;
  }

  const result = await pool.query<ProductRow>('SELECT * FROM products WHERE id = $1', [id]);
  const row = result.rows[0];

  if (!row) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  res.json(toProduct(row));
});

const PORT = 4000;
app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
});