export interface ProductDto {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CartItemDto {
  id?: string;
  userId?: string;
  productId: string;
  nameSnapshot: string;
  priceSnapshot: number;
  quantity: number;
}

export interface CartDto {
  userId: string;
  items: CartItemDto[];
  totalAmount: number;
}

export interface OrderItemDto {
  id?: string;
  productId: string;
  nameSnapshot: string;
  priceSnapshot: number;
  quantity: number;
}

export interface OrderDto {
  id: string;
  userId: string;
  status: string;
  totalAmount: number;
  createdAt: string | Date;
  items: OrderItemDto[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export function serviceUrl(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}
