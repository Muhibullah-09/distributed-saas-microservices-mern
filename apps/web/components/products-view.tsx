"use client";

import type { ProductDto } from "@ecommerce/shared";
import { useEffect, useState } from "react";
import { api, DEMO_USER_ID } from "../lib/api";

export function ProductsView() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Loading catalog...");
  const [adding, setAdding] = useState<string | null>(null);

  useEffect(() => {
    api<ProductDto[]>("/products")
      .then((data) => {
        setProducts(data);
        setMessage("");
      })
      .catch((error: Error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  async function addToCart(productId: string) {
    setAdding(productId);
    setMessage("");
    try {
      await api(`/cart/${DEMO_USER_ID}/items`, {
        method: "POST",
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      setMessage("Added to cart.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add item");
    } finally {
      setAdding(null);
    }
  }

  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Seeded catalog</p>
          <h2>Featured products</h2>
        </div>
        {message && <p className={loading ? "status" : "status active"}>{message}</p>}
      </div>
      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <div className="product-image-wrap">
              <img src={product.imageUrl} alt={product.name} />
              <span>{product.stock} in stock</span>
            </div>
            <div className="product-body">
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <div className="product-actions">
                <strong>${product.price.toFixed(2)}</strong>
                <button
                  disabled={adding === product.id || product.stock < 1}
                  onClick={() => addToCart(product.id)}
                  type="button"
                >
                  {adding === product.id ? "Adding..." : "Add to cart"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
