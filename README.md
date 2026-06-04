# Distributed Ecommerce Microservices

A minimal, production-inspired ecommerce system built as a TypeScript monorepo. It demonstrates a complete local user journey across a Next.js storefront, a NestJS API gateway, six internal services, PostgreSQL, Prisma, and Docker Compose.

The project deliberately keeps the operational model simple: synchronous REST communication, one PostgreSQL database, no real payments, and no message broker. The code boundaries and container model are designed to translate cleanly to AWS ECS later.

## Architecture

```text
Browser :3007
    |
    v
Next.js web
    |
    v
API Gateway :3000
    |----> Auth Service :3001 ---------|
    |----> Catalog Service :3002 ------|
    |----> Cart Service :3003 ---------|----> PostgreSQL :5432
    |----> Order Service :3004 --------|
                  |                    |
                  |--> Inventory Service :3005
                  |--> Notification Service :3006
```

The browser calls only the API gateway. Internal service URLs use Docker Compose DNS names such as `http://catalog-service:3002`.

## Services

| App | Port | Responsibility |
| --- | ---: | --- |
| `web` | 3007 | Next.js products, cart, and checkout UI |
| `api-gateway` | 3000 | Public API, request logging, errors, and orchestration |
| `auth-service` | 3001 | Registration, bcrypt password hashing, and demo login token |
| `catalog-service` | 3002 | Product catalog reads |
| `cart-service` | 3003 | Product snapshot cart items |
| `order-service` | 3004 | Inventory reservation, order creation, and notification call |
| `inventory-service` | 3005 | Transactional stock checks and reductions |
| `notification-service` | 3006 | Persisted fake order confirmation logs |
| `postgres` | 5432 | Shared local PostgreSQL database |
| `adminer` | 8080 | Local database browser |

Shared DTOs live in `packages/shared`. The Prisma schema, client setup, and seed data live in `packages/database`.

## Quick Start With Docker

Prerequisites: Docker with Docker Compose.

```bash
docker compose up --build
```

Compose waits for PostgreSQL, synchronizes the Prisma schema, seeds five products, starts the internal services, then starts the gateway and web app.

Open:

- Storefront: http://localhost:3007
- API gateway health: http://localhost:3000/health
- Seeded products: http://localhost:3000/products
- Adminer: http://localhost:8080

Adminer connection values are `postgres`, `postgres`, `ecommerce_microservices`, and server `postgres`.

Stop the stack with `docker compose down`. To also remove database data, use `docker compose down -v`.

If port `5432` is already used by a host PostgreSQL instance, start this stack with
`POSTGRES_PORT=55432 docker compose up --build`. Containers still connect to PostgreSQL on
the internal port `5432`.

Every published port can be overridden without changing internal service URLs. For example:

```bash
POSTGRES_PORT=55432 API_GATEWAY_PORT=3100 docker compose up --build
```

## Local pnpm Setup

Prerequisites: Node.js 20+, pnpm 10+, and PostgreSQL. The committed `.env.example` uses the Docker hostname `postgres`; change it to `localhost` when running every process directly on the host.

```bash
pnpm install
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ecommerce_microservices?schema=public"
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Useful workspace commands:

```bash
pnpm lint
pnpm test
pnpm build
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

`db:migrate` uses `prisma db push` for this local-first portfolio version. A deployed environment should use checked-in Prisma migrations and `prisma migrate deploy`.

## Public API

All frontend traffic uses the gateway at `http://localhost:3000`.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Gateway health |
| `POST` | `/auth/register` | Register a user |
| `POST` | `/auth/login` | Return demo token and user |
| `GET` | `/products` | List products |
| `GET` | `/products/:id` | Get product |
| `GET` | `/cart/:userId` | Get cart |
| `POST` | `/cart/:userId/items` | Add `{ "productId", "quantity" }` |
| `DELETE` | `/cart/:userId/items/:productId` | Remove item |
| `POST` | `/orders/checkout` | Checkout `{ "userId" }` |
| `GET` | `/orders/:userId` | List user orders |

Every app and service exposes `GET /health`.

## User Journey

1. The web app requests products from the API gateway.
2. When an item is added, the gateway fetches the current product from catalog-service and sends a price/name snapshot to cart-service.
3. At checkout, the gateway fetches the cart and sends its items to order-service.
4. Order-service asks inventory-service to validate and reduce stock in a transaction.
5. Order-service creates a `CONFIRMED` order and calls notification-service.
6. Notification-service logs and stores: `Order confirmation sent for order {orderId} to user {userId}`.
7. The gateway clears the cart and returns the order to the storefront.

The storefront uses `portfolio-demo-user` so the complete flow is immediately testable. Auth endpoints remain available for API exploration.

## Example API Flow

```bash
curl http://localhost:3000/products

curl -X POST http://localhost:3000/cart/portfolio-demo-user/items \
  -H "Content-Type: application/json" \
  -d '{"productId":"wireless-headphones","quantity":1}'

curl -X POST http://localhost:3000/orders/checkout \
  -H "Content-Type: application/json" \
  -d '{"userId":"portfolio-demo-user"}'
```

## Service Communication

All current communication is synchronous HTTP. The gateway owns public routing and cross-service storefront orchestration. Order-service owns checkout orchestration. Useful NestJS logs show each downstream call. Docker health checks and `depends_on` conditions provide deterministic local startup.

The shared local database is an intentional simplification. Services access only the models relevant to their responsibilities, making later database-per-service extraction possible without changing the public API.

## Future AWS ECS Plan

A practical first AWS deployment would build one image per app and run each as an ECS Fargate service. An internet-facing ALB would route to the web and API gateway; internal services would be private and discoverable through ECS Service Connect. PostgreSQL would move to RDS, images to ECR, environment secrets to Secrets Manager, and logs/metrics to CloudWatch.

Static web assets could be served through CloudFront. Autoscaling policies would be configured independently per service. CI would build, scan, and deploy only changed services.

## Future Improvements

- Redis for cache and cart/session acceleration
- SQS or EventBridge for asynchronous order and notification workflows
- WebSocket chat or live order updates
- ECS Service Connect for internal discovery
- RDS PostgreSQL with service-specific schemas or databases
- CloudFront and ALB ingress
- Secrets Manager and CloudWatch observability
- Terraform for repeatable AWS infrastructure
- Real authentication, payments, idempotency, and compensating checkout workflows
