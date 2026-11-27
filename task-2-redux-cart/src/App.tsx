import { useDispatch, useSelector } from "react-redux";
import {
  addItem,
  clearCart,
  removeItem,
  selectCartTotal,
  updateQty,
  type AppDispatch,
  type RootState,
} from "./cart";
import type { Product } from "./types";

const products: Product[] = [
  { id: 1, name: "Mechanical Keyboard", price: 89.99 },
  { id: 2, name: "Wireless Mouse", price: 34.5 },
  { id: 3, name: "USB-C Hub", price: 49.0 },
];

const formatPrice = (price: number) =>
  price.toLocaleString("en-US", { style: "currency", currency: "USD" });

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const items = useSelector((state: RootState) => state.items);
  const total = useSelector(selectCartTotal);

  return (
    <main className="shop">
      <header className="page-header">
        <div>
          <p className="eyebrow">Redux + React-Redux</p>
          <h1>Shopping cart</h1>
        </div>
        <span className="cart-count" aria-live="polite">
          {items.reduce((count, item) => count + item.qty, 0)} items
        </span>
      </header>

      <div className="shop-layout">
        <section className="panel" aria-labelledby="products-heading">
          <h2 id="products-heading">Products</h2>
          <ul className="product-list">
            {products.map((product) => (
              <li className="product-row" key={product.id}>
                <div>
                  <h3>{product.name}</h3>
                  <p>{formatPrice(product.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(addItem(product))}
                >
                  Add to cart
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" aria-labelledby="cart-heading">
          <div className="cart-heading">
            <h2 id="cart-heading">Your cart</h2>
            {items.length > 0 && (
              <button
                className="text-button"
                type="button"
                onClick={() => dispatch(clearCart())}
              >
                Clear cart
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="empty-cart">Your cart is empty.</p>
          ) : (
            <ul className="cart-list">
              {items.map((item) => (
                <li className="cart-row" key={item.id}>
                  <div className="cart-item-name">
                    <h3>{item.name}</h3>
                    <p>{formatPrice(item.price)} each</p>
                  </div>
                  <label className="quantity-control">
                    <span>Qty</span>
                    <input
                      type="number"
                      min="1"
                      value={item.qty}
                      aria-label={`Quantity of ${item.name}`}
                      onChange={(event) => {
                        const qty = Number(event.target.value);
                        if (Number.isInteger(qty) && qty > 0) {
                          dispatch(updateQty(item.id, qty));
                        }
                      }}
                    />
                  </label>
                  <strong>{formatPrice(item.price * item.qty)}</strong>
                  <button
                    className="remove-button"
                    type="button"
                    onClick={() => dispatch(removeItem(item.id))}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="cart-total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
