-- Speeds up "products in one category, in id order" (GET /products?category=...).
-- Postgres can jump straight to the category, already sorted by id.
CREATE INDEX products_category_id_idx ON products (category_slug, id);