export interface User {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  created_at: string;
}

export type ProductStatus = 'ACTIVE' | 'INACTIVE';

export interface Product {
  id: number;
  name: string;
  sku: string;
  category_id: number;
  cost_price: number;
  sale_price: number;
  quantity: number;
  min_stock: number;
  status: ProductStatus;
  is_low_stock: boolean;
  created_at: string;
  category?: Category | null;
}

export type MovementType = 'INBOUND' | 'OUTBOUND';

export interface StockMovement {
  id: number;
  product_id: number;
  type: MovementType;
  quantity: number;
  reason?: string | null;
  created_at: string;
  product?: { id: number; name: string; sku: string } | null;
}

export interface CategoryStock {
  category_id: number;
  category_name: string;
  total_quantity: number;
  total_value: number;
}

export interface DashboardSummary {
  total_products: number;
  low_stock_count: number;
  total_stock_value: number;
  total_categories: number;
  recent_movements: StockMovement[];
  stock_by_category: CategoryStock[];
}

export interface ProductFilters {
  category_id?: number | null;
  status?: ProductStatus | null;
  low_stock?: boolean | null;
  search?: string | null;
}
