CREATE TABLE categories (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE products (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          TEXT NOT NULL,
  category_slug TEXT NOT NULL REFERENCES categories(slug),
  unit          TEXT NOT NULL,
  price         NUMERIC(10,2) NOT NULL CHECK (price > 0),
  min_order_qty INTEGER NOT NULL DEFAULT 1 CHECK (min_order_qty >= 1),
  stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);