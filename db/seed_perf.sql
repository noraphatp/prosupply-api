-- Adds 50,000 fake products for load testing.
-- Run it on top of seed.sql (the categories must exist first).
-- Categories are uneven on purpose, like a real catalogue:
-- four big ones (~12,500 each) and "frozen" with only 50.
INSERT INTO products (name, category_slug, unit, price, min_order_qty, stock)
SELECT
  'Test Product ' || n,
  CASE WHEN n % 1000 = 0 THEN 'frozen'
       ELSE (ARRAY['beverages', 'dry-goods', 'cleaning', 'packaging'])[1 + n % 4]
  END,
  'box',
  round((random() * 1000 + 1)::numeric, 2),
  1 + n % 10,
  100 + n % 900
FROM generate_series(1, 50000) AS n;