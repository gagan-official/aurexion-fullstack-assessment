import { createStore } from "redux";
import type { CartItem, CartState, Product } from "./types";

const ADD_ITEM = "cart/addItem";
const REMOVE_ITEM = "cart/removeItem";
const UPDATE_QTY = "cart/updateQty";
const CLEAR_CART = "cart/clearCart";

interface AddItemAction {
  type: typeof ADD_ITEM;
  payload: Product;
}

interface RemoveItemAction {
  type: typeof REMOVE_ITEM;
  payload: number;
}

interface UpdateQtyAction {
  type: typeof UPDATE_QTY;
  payload: { id: number; qty: number };
}

interface ClearCartAction {
  type: typeof CLEAR_CART;
}

type CartAction =
  | AddItemAction
  | RemoveItemAction
  | UpdateQtyAction
  | ClearCartAction;

const initialState: CartState = { items: [] };

export function cartReducer(
  state: CartState = initialState,
  action: CartAction,
): CartState {
  switch (action.type) {
    case ADD_ITEM: {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id,
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id ? { ...item, qty: item.qty + 1 } : item,
          ),
        };
      }

      const newItem: CartItem = { ...action.payload, qty: 1 };
      return { ...state, items: [...state.items, newItem] };
    }
    case REMOVE_ITEM:
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };
    case UPDATE_QTY:
      if (action.payload.qty <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.id !== action.payload.id),
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? { ...item, qty: action.payload.qty }
            : item,
        ),
      };
    case CLEAR_CART:
      return initialState;
    default:
      return state;
  }
}

export const addItem = (product: Product): AddItemAction => ({
  type: ADD_ITEM,
  payload: product,
});

export const removeItem = (id: number): RemoveItemAction => ({
  type: REMOVE_ITEM,
  payload: id,
});

export const updateQty = (id: number, qty: number): UpdateQtyAction => ({
  type: UPDATE_QTY,
  payload: { id, qty },
});

export const clearCart = (): ClearCartAction => ({ type: CLEAR_CART });

export const selectCartTotal = (state: CartState) =>
  state.items.reduce((total, item) => total + item.price * item.qty, 0);

export const store = createStore(cartReducer);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
