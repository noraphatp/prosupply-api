export type Product = {
  id: number;
  name: string;
  category: string;
  unit: string;
  price: number;
  minOrderQty: number;
  stock: number;
};

export type ProductPageQuery = {
  limit: number;
  afterId: number;
  category?: string;
};

export type ProductPage = {
  items: Product[];
  nextCursor: number | null;
};

export type ProductRepository = {
  findPage(query: ProductPageQuery): Promise<Product[]>;
  findById(id: number): Promise<Product | null>;
};