# Refactoring log

## 1. Split server.ts into layers

**Before:** `server.ts` did everything for products. It read the request, checked the id, ran the SQL, converted the database rows and sent the response.

**After:** products have three layers in `src/modules/catalogue`. The routes handle HTTP requests and responses, the service holds the business rules, and the repository runs the SQL. Pricing moved to `src/modules/ordering`, and `server.ts` now connects the pieces and keeps two small routes.

**Why:** product SQL is in one place, so a column change should only affect the repository. The service receives its repository as a parameter, so it can be tested with a fake one and no database.

**What went wrong:** while adding the service I accidentally deleted the id check, so `/products/abc` returned a 500 instead of a 400. All 20 tests still passed because none of them tested the routes. I restored the check, and the next step is to add integration tests that send real requests.
