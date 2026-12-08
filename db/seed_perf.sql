-- Adds 50,000 fake products for load testing.
-- Run it on top of seed.sql (the categories must exist first).
INSERT INTO products (name, category_slug, unit, price, min_order_qty, stock)
SELECT
  'Test Product ' || n,
  (ARRAY['beverages', 'dry-goods', 'cleaning', 'packaging', 'frozen'])[1 + n % 5],
  'box',
  round((random() * 1000 + 1)::numeric, 2),
  1 + n % 10,
  100 + n % 900
FROM generate_series(1, 50000) AS n;