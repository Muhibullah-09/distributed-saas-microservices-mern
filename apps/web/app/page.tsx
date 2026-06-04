import { ProductsView } from "../components/products-view";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Local-first microservices demo</p>
          <h1>Useful tech, delivered through a distributed system.</h1>
          <p className="hero-copy">
            Browse a seeded catalog, build a cart, and complete a checkout across independent
            NestJS services.
          </p>
        </div>
        <div className="architecture-card">
          <span>Browser</span>
          <strong>→ API Gateway → Services</strong>
          <small>The storefront never calls internal services directly.</small>
        </div>
      </section>
      <ProductsView />
    </>
  );
}
