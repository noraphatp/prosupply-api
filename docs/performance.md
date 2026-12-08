# Performance

Load tests for `GET /products`, run with [k6](https://k6.io) against a database seeded with 50,000 products.

## How to reproduce

```powershell
docker compose up -d
docker compose exec db createdb -U prosupply prosupply_perf
foreach ($f in "db/migrations/001_init.sql","db/migrations/002_orders.sql","db/seed.sql","db/seed_customers.sql","db/seed_perf.sql") { Get-Content $f -Raw | docker compose exec -T db psql -q -U prosupply -d prosupply_perf -v ON_ERROR_STOP=1 }

# terminal 1: the production build, pointed at the perf database
npm run build; $env:DATABASE_URL = "postgres://prosupply:prosupply@localhost:5432/prosupply_perf"; npm start

# terminal 2: 10 virtual users for 30 seconds
docker run --rm -v "${PWD}/load:/scripts" grafana/k6 run /scripts/products.js
```

**Setup:** local Windows PC, API on Node 24 (esbuild bundle), Postgres 17 in Docker, k6 in Docker. These are relative numbers for before/after comparison on one machine, not production capacity.

## Results

| Version | Change | Requests/s | Avg latency | p95 latency | Response size | Failed |
|---|---|---|---|---|---|---|
| Baseline | Returns all products, no pagination | 9.1 | 1.08 s | 1.54 s | ~5.9 MB | 0% |

### Baseline: what it shows

`GET /products` runs `SELECT * FROM products ORDER BY id` with no limit, so every request reads, serialises and sends all 50,006 products (about 5.9 MB of JSON). With 10 concurrent users the API managed about 9 requests per second, and 1 in 20 requests took longer than 1.5 s. In 30 seconds k6 downloaded 1.7 GB.

The bottleneck is the amount of data per request, not how fast Postgres finds the rows. Next: cursor pagination so each request returns one page.
