"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function OrderSuccess() {
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "unknown";
  const total = params.get("total") ?? "0.00";

  return (
    <section className="page-shell">
      <div className="success-card">
        <span className="success-check">✓</span>
        <p className="eyebrow">Order confirmed</p>
        <h1>Checkout complete.</h1>
        <p>
          Inventory was reserved, order <strong>{orderId}</strong> was persisted, and a fake
          confirmation was sent.
        </p>
        <div className="success-total"><span>Total</span><strong>${total}</strong></div>
        <Link className="button-link" href="/">Continue shopping</Link>
      </div>
    </section>
  );
}
