import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Distributed Commerce",
  description: "A minimal ecommerce microservices portfolio project",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            <span className="brand-mark">DC</span>
            <span>Distributed Commerce</span>
          </Link>
          <nav>
            <Link href="/">Products</Link>
            <Link className="cart-link" href="/cart">
              Cart
            </Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <span>Next.js storefront</span>
          <span>NestJS microservices</span>
          <span>PostgreSQL + Prisma</span>
        </footer>
      </body>
    </html>
  );
}
