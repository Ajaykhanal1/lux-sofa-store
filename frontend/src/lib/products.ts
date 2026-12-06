import { getApiUrl } from "@/lib/env";

export interface Product {
  id: number;
  category_id?: number;
  name: string;
  slug?: string;
  description: string;
  short_description?: string;
  long_description?: string;
  price: number;
  sale_price?: number | null;
  image: string;
  stock: number;
  sku: string;
  status?: 'active' | 'inactive';
  featured?: boolean;
  category?: Category;
  variants?: ProductVariant[];
  gallery?: { id?: number; image: string }[];
  attributes?: ProductAttribute[];
  average_rating?: number;
  reviews_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProductAttribute {
  id: number;
  attribute_id: number;
  attribute_value_id?: number;
  value?: string;
  color?: string | null;
  attribute?: Attribute;
  attribute_value?: AttributeValue;
}

export interface Attribute {
  id: number;
  name: string;
  values?: AttributeValue[];
}

export interface AttributeValue {
  id: number;
  attribute_id: number;
  value: string;
}

export interface Category {
  id: number;
  name: string;
  slug?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryNode {
  id: number;
  name: string;
  slug?: string;
  parent_id?: number | null;
  position?: number;
  image?: string | null;
  products_count?: number;
  subcategories?: CategoryNode[];
}

export interface ProductVariant {
  id: number;
  product_id: number;
  size?: string;
  color?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductsPageParams {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  low_stock?: boolean;
  color?: string[];
  size?: string[];
  sort?: 'featured' | 'created_at_desc' | 'created_at_asc' | 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc' | 'oldest';
}

export interface ProductsPageResult {
  data: Product[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export async function getProductsPage(params: ProductsPageParams = {}): Promise<ProductsPageResult> {
  const qs = new URLSearchParams();
  qs.set('page', String(params.page ?? 1));
  qs.set('per_page', String(params.per_page ?? 20));
  qs.set('sort', params.sort ?? 'created_at_desc');
  if (params.search) qs.set('search', params.search);
  if (params.category) qs.set('category', params.category);
  if (params.min_price != null) qs.set('min_price', String(params.min_price));
  if (params.max_price != null) qs.set('max_price', String(params.max_price));
  if (params.in_stock) qs.set('in_stock', '1');
  if (params.low_stock) qs.set('low_stock', '1');
  if (params.color && params.color.length) params.color.forEach((c) => qs.append('color[]', c));
  if (params.size && params.size.length) params.size.forEach((s) => qs.append('size[]', s));

  const API_URL = getApiUrl();
  const url = `${API_URL}/api/products?${qs.toString()}`;

  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error('Failed to fetch products page');
  const json = await res.json();
  return {
    data: json.data ?? [],
    current_page: json.current_page ?? 1,
    last_page: json.last_page ?? 1,
    total: json.total ?? 0,
    per_page: json.per_page ?? 20,
  };
}
