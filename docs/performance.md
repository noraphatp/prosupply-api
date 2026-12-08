# Performance

Load tests for `GET /products`, run with [k6](https://k6.io) against a database seeded with 50,000 products.

## How to reproduce

```powershell
docker compose up -d
docker compose exec db createdb -U prosupply prosupply_perf
foreach ($f in "db/migrations/001_init.sql","db/migrations/002_orders.sql","db/migrations/003_products_category_index.sql","db/seed.sql","db/seed_customers.sql","db/seed_perf.sql") { Get-Content $f -Raw | docker compose exec -T db psql -q -U prosupply -d prosupply_perf -v ON_ERROR_STOP=1 }

# terminal 1: the production build, pointed at the perf database
# (add $env:REDIS_URL = "redis://localhost:6379" before npm start to turn the cache on)
npm run build; $env:DATABASE_URL = "postgres://prosupply:prosupply@localhost:5432/prosupply_perf"; npm start

# terminal 2: 10 virtual users for 30 seconds
docker run --rm -v "${PWD}/load:/scripts" grafana/k6 run /scripts/products.js
```

**Setup:** local Windows PC, API on Node 24 (esbuild bundle), Postgres 17 in Docker, k6 in Docker. These are relative numbers for before/after comparison on one machine, not production capacity.

## Results

| Version | Change | Requests/s | Avg latency | p95 latency | Response size | Failed |
|---|---|---|---|---|---|---|
| Baseline | Returns all products, no pagination | 9.1 | 1.08 s | 1.54 s | ~5.9 MB | 0% |
| Pagination | Cursor pagination, default page of 10 (max 100) | 5,698 | 1.69 ms | 2.05 ms | ~1.4 KB | 0% |
| Cache | Pages cached in Redis for 30 s | 7,133 | 1.34 ms | 1.78 ms | ~1.4 KB | 0% |

### Cache: what it shows

Each page is stored in Redis under a key such as `products:all:0:10` for 30 seconds (cache-aside). Repeat requests are answered from Redis without querying Postgres. Throughput rose about 25%, from 5,698 to 7,133 requests per second, and p95 fell from 2.05 ms to 1.78 ms.

The gain is modest because a 10-row query on the primary key was already cheap. Caching pays off more as queries get more expensive. Trade-offs: product data (such as stock) can be up to 30 seconds stale, and if Redis is down the service treats it as a cache miss and reads from Postgres, so requests still succeed.

### Pagination: what it shows

`GET /products` now returns one page (`{ items, nextCursor }`) using `WHERE id > $cursor ORDER BY id LIMIT 11`, which reads 11 rows through the primary key index instead of 50,006. With the same 10 users for 30 seconds, throughput went from 9 to about 5,700 requests per second, and p95 latency from 1.54 s to 2.05 ms. Total data downloaded fell from 1.7 GB to 241 MB while serving about 600 times as many requests.

### Baseline: what it shows

`GET /products` runs `SELECT * FROM products ORDER BY id` with no limit, so every request reads, serialises and sends all 50,006 products (about 5.9 MB of JSON). With 10 concurrent users the API managed about 9 requests per second, and 1 in 20 requests took longer than 1.5 s. In 30 seconds k6 downloaded 1.7 GB.

The bottleneck is the amount of data per request, not how fast Postgres finds the rows. Next: cursor pagination so each request returns one page.

## Category filter index

`GET /products?category=frozen` runs:

```sql
SELECT * FROM products WHERE category_slug = 'frozen' AND id > 0 ORDER BY id LIMIT 21
```

The perf seed makes categories uneven, like a real catalogue: about 12,500 products in each of four categories and 50 in `frozen`. That makes the filter selective.

| | Plan | Rows removed by filter | Execution time |
|---|---|---|---|
| Before | Index Scan on `products_pkey`, filtering by category | 19,985 | 1.27 ms |
| After `003_products_category_index.sql` | Index Scan on `products_category_id_idx (category_slug, id)` | 0 | 0.08 ms |

Without the index, Postgres walked the primary key in id order and threw away almost 20,000 rows to find 21 frozen products. With the composite index it jumps to the `frozen` entries, which are already sorted by id, and reads only 21 rows: about **17× faster**.

When categories were spread evenly (20% each), the filter was already fast without the index, because a match turned up every few rows. An index helps when a query matches a small share of the table.
