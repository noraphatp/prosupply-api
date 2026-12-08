# ProSupply API

A backend for a B2B wholesale ordering system: restaurants order supplies (water, rice, cooking oil…) and pay different prices depending on their customer tier.

**Live:** https://prosupply-api.onrender.com/products (free tier, so the first request can take ~30 s to wake up)

**Stack:** Node.js 24 · Express 5 · TypeScript · PostgreSQL 17 · Redis · BullMQ · Vitest · Supertest · k6 · Docker · GitHub Actions · Render · Neon

> I built this to learn backend development properly. My background is React and React Native. I used AI as a tutor: it planned the steps and explained the concepts, and I wrote, ran, tested, debugged and deployed the code.

---

## Highlights

- **Safe ordering:** orders run in a Postgres transaction with an atomic stock check (`UPDATE … WHERE stock >= qty`). A test fires 10 simultaneous orders for the last 5 units, and exactly 5 succeed.
- **Pricing rules built with TDD:** minimum order quantities, bulk discounts, and tier discounts using the Strategy pattern. Money is handled in integer cents.
- **Layered, testable design:** routes → service → repository, with dependency injection so services are unit tested against fakes.
- **Notification microservice:** after an order commits, the API publishes an `order.created` job to a Redis queue. A separate worker consumes it, with 3 retries and exponential backoff.
- **Measured performance:** load-tested with k6 against 50,000 products. Cursor pagination, a composite index and a Redis cache took `GET /products` from **9 to ~7,100 requests/s**.
- **CI/CD:** every push runs the type check, migrations and all tests against a real Postgres in GitHub Actions. `main` is protected, and Render deploys automatically once checks pass.

## Architecture

```
                    ┌──────────────────────────────────────────┐
  HTTP request ───▶ │  API (Express)                           │
                    │   routes → service → repository ─────────┼──▶ PostgreSQL
                    │                        cache ────────────┼──▶ Redis (cache)
                    │   POST /orders ── after COMMIT ──────────┼──▶ Redis queue
                    └──────────────────────────────────────────┘        │
                                                                         ▼
                                                        notifications-service (worker)
                                                        sends the order confirmation,
                                                        retries 3× with backoff
```

| Folder | What's in it |
|---|---|
| `src/modules/catalogue` | Products: routes, service (pagination, caching), repository (SQL) |
| `src/modules/ordering` | Orders: validation, pricing rules, the `placeOrder` transaction, order events |
| `notifications-service/` | The separate worker that consumes `order.created` jobs |
| `db/` | SQL migrations and seed data |
| `test/` | Integration, concurrency and acceptance tests |
| `load/` | k6 load test script |
| `docs/` | User stories and performance results |

## API

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/products?limit=10&cursor=0&category=frozen` | One page of products: `{ items, nextCursor }`. `limit` is 1–100 (default 10). |
| GET | `/products/:id` | One product (404 if missing, 400 if the id isn't a whole number) |
| POST | `/orders` | Place an order (201 created, 400 invalid, 409 out of stock) |

Example order:

```json
POST /orders
{ "customerId": 1, "items": [{ "productId": 1, "quantity": 10 }] }
```

```json
201 Created
{ "orderId": 1, "totalCents": 84550, "items": [{ "productId": 1, "quantity": 10, "lineTotalCents": 84550 }] }
```

## Testing

```bash
npx vitest run
```

- **Unit tests:** pricing rules (written test-first, including boundary cases), and services tested with fake repositories and caches.
- **Integration tests:** real HTTP requests (Supertest) against a separate `prosupply_test` database, reset before every test.
- **Concurrency test:** 10 orders at once for the last 5 units, so exactly 5 succeed and stock never goes negative.
- **Acceptance tests:** each user story in [`docs/stories.md`](docs/stories.md) (Given / When / Then) is an automated test with the same wording.

## Performance

Load tested with k6: 10 virtual users for 30 seconds on `GET /products`, with 50,000 seeded products, on a local machine.

| Version | Requests/s | p95 latency |
|---|---|---|
| Baseline (returned every product, ~6 MB) | 9 | 1.54 s |
| Cursor pagination | 5,698 | 2.05 ms |
| + Redis cache (30 s TTL) | 7,133 | 1.78 ms |

A composite index on `(category_slug, id)` made filtering by a small category ~17× faster (1.27 ms → 0.08 ms in `EXPLAIN ANALYZE`). Full details and how to reproduce: [`docs/performance.md`](docs/performance.md).

## Running locally

Requires Node 24 and Docker.

```bash
# 1. Start Postgres and Redis
docker compose up -d

# 2. Install packages
npm install

# 3. Create the tables and sample data
#    (run each file in db/migrations in order, then db/seed.sql and db/seed_customers.sql)
docker compose exec -T db psql -U prosupply -d prosupply < db/migrations/001_init.sql
docker compose exec -T db psql -U prosupply -d prosupply < db/migrations/002_orders.sql
docker compose exec -T db psql -U prosupply -d prosupply < db/migrations/003_products_category_index.sql
docker compose exec -T db psql -U prosupply -d prosupply < db/seed.sql
docker compose exec -T db psql -U prosupply -d prosupply < db/seed_customers.sql

# 4. Create a .env file
#    DATABASE_URL=postgres://prosupply:prosupply@localhost:5432/prosupply
#    REDIS_URL=redis://localhost:6379

# 5. Start the API on http://localhost:4000
npm run dev

# 6. (optional) Start the notifications worker in another terminal
cd notifications-service && npm install && npm run dev
```

Without `REDIS_URL`, the API still runs, with caching and notifications switched off.

## What I'd improve next

- **Outbox pattern:** save the "order created" event in the same transaction as the order, so a crash between saving and publishing can't lose it.
- **Idempotent worker:** the queue delivers *at least once*, so the worker should remember which orders it has already emailed.
- **Deploy the worker** alongside the API, and send real emails.
- Split the ordering module into service and repository layers like the catalogue.

## Docs

- [`docs/stories.md`](docs/stories.md): user stories with acceptance criteria
- [`docs/performance.md`](docs/performance.md): load test method and results
- [`REFACTORING.md`](REFACTORING.md): how the code was split into modules, including a mistake the tests caught
