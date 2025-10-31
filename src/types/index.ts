// Define la estructura de tu Perfume
export interface Product {
  id: number;
  sku: string;
  nombre: string;
  descripcion: string;
  precio: number; 
  stock: number;
  categoria_id: number;
  is_active: boolean; // Para RLS: solo TRUE es visible al público
  imagen_url: string;
  volumen_ml: number;
  categoria_nombre?: string; 
}

// Define la estructura para una Categoría
export interface Category {
  id: number;
  nombre: string;
}

// Define la estructura para un Item en el Carrito
export interface CartItem {
  cart_id: number;
  producto_id: number;
  cantidad: number;
  product_name?: string;
  product_price?: number;
  product_image?: string;
}

// Define la estructura de la paginación
export interface PaginationData {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

// Define el tipo para la dirección de envío
export interface ShippingAddress {
  line1: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

// Define el estado de la Orden/Pedido
export type OrderStatus = 'pendiente' | 'procesando' | 'enviado' | 'entregado' | 'cancelado';