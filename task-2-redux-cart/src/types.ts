export interface Product {
  id: number;
  name: string;
  price: number;
}

export interface CartItem extends Product {
  qty: number;
}

export interface CartState {
  items: CartItem[];
}
