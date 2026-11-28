INSERT INTO categories (slug, name) VALUES
  ('beverages', 'Beverages'),
  ('dry-goods', 'Dry Goods'),
  ('cleaning', 'Cleaning'),
  ('packaging', 'Packaging'),
  ('frozen', 'Frozen');

INSERT INTO products (name, category_slug, unit, price, min_order_qty, stock) VALUES
  ('Drinking Water 600ml',    'beverages', 'case of 24', 89,  5,  200),
  ('Jasmine Rice 15kg',       'dry-goods', 'bag',        520, 2,  80),
  ('Cooking Oil 18L',         'dry-goods', 'tin',        890, 1,  40),
  ('Dishwashing Liquid 3.6L', 'cleaning',  'bottle',     145, 4,  120),
  ('Takeaway Boxes 750ml',    'packaging', 'pack of 50', 120, 10, 300),
  ('Frozen French Fries 2kg', 'frozen',    'bag',        185, 6,  90);