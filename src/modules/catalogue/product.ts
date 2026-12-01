export type Product = {
  id: number;
  name: string;
  category: string;
  unit: string;
  price: number;
  minOrderQty: number;
  stock: number;
};

export type ProductRepository = {
  findAll(): Promise<Product[]>;
  findById(id: number): Promise<Product | null>;
};