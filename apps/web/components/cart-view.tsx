"use client";

import type { CartDto, OrderDto } from "@ecommerce/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, DEMO_USER_ID } from "../lib/api";

export function CartView() {
  const router = useRouter();
  const [cart, setCart] = useState<CartDto | null>(null);
  const [message, setMessage] = useState("Loading cart...");
  const [busy, setBusy] = useState(false);

  const loadCart = useCallback(async () => {
    try {
      setCart(await api<CartDto>(`/cart/${DEMO_USER_ID}`));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load cart");
    }
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  async function remove(productId: string) {
    setBusy(true);
    try {
      setCart(await api<CartDto>(`/cart/${DEMO_USER_ID}/items/${productId}`, { method: "DELETE" }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove item");
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    setBusy(true);
    setMessage("Reserving inventory and creating order...");
    try {
      const order = await api<OrderDto>("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ userId: DEMO_USER_ID }),
      });
      router.push(`/checkout/success?orderId=${order.id}&total=${order.totalAmount.toFixed(2)}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout failed");
      setBusy(false);
    }
  }

  if (!cart) {
    return <section className="page-shell"><p className="status">{message}</p></section>;
  }

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Demo user: {DEMO_USER_ID}</p>
          <h1>Your cart</h1>
        </div>
        {message && <p className="status active">{message}</p>}
      </div>
      {!cart.items.length ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Add a product to exercise the catalog and cart services.</p>
          <Link className="button-link" href="/">Browse products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.productId}>
                <div>
                  <h3>{item.nameSnapshot}</h3>
                  <p>Quantity: {item.quantity}</p>
                </div>
                <div className="cart-item-actions">
                  <strong>${(item.priceSnapshot * item.quantity).toFixed(2)}</strong>
                  <button disabled={busy} onClick={() => remove(item.productId)} type="button">
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
          <aside className="order-summary">
            <p className="eyebrow">Order summary</p>
            <div><span>Items</span><strong>{cart.items.length}</strong></div>
            <div className="summary-total"><span>Total</span><strong>${cart.totalAmount.toFixed(2)}</strong></div>
            <button disabled={busy} onClick={checkout} type="button">
              {busy ? "Processing..." : "Checkout"}
            </button>
            <small>Checkout reserves inventory, creates an order, and logs a notification.</small>
          </aside>
        </div>
      )}
    </section>
  );
}
