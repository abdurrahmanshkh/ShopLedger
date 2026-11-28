# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express POS app. `server.js` wires the app and routes; `config.js` holds shop settings, GST slabs, and coupons. HTTP handlers live in `routes/`, business logic in `lib/`, and browser assets in `public/` (`index.html`, `js/app.js`, `css/style.css`). `data/db.json` is the runtime JSON store. `docs/` contains project documentation. There is no test directory in the current repository.

## Build, Test, and Development Commands

- `npm start` starts the local server on port 3000 by default; set `PORT` to override it.
- `npm test` is currently a placeholder that exits with an error; no automated test suite is configured.
- There is no separate build, lint, or format command. For changes, manually exercise the affected POS, order, Khata, report, or invoice flow in a local environment and inspect JSON changes carefully.

## Coding Style & Naming Conventions

Follow the existing CommonJS JavaScript style: `require(...)`, `var`, single-quoted strings, semicolons, and two-space indentation. Use descriptive camelCase for functions and variables, and lowercase filenames such as `pricing.js` or `orders.js`. Keep HTTP request handling in `routes/` and reusable domain behavior in `lib/`; use the existing `config.js` for shared shop, tax, and coupon settings. No formatter or linter is configured.

## Testing Guidelines

No framework, test naming convention, or coverage target is present. When adding tests, first establish a test runner and document its command; until then, verify behavior manually and include the exact scenarios checked in the pull request. Pay particular attention to checkout totals, GST slabs, invoice reconciliation, stock changes, and Khata balances when touching those flows.

## Commit & Pull Request Guidelines

Recent Git history uses short, lowercase summaries (for example, `invoice page for accountant` and `support hsn gst slabs and coupon maxDiscount caps`). Follow that concise style and describe the change directly. Pull requests should explain the user-visible behavior, list verification performed, link related work when available, and include screenshots for UI changes. Call out any change to persisted data shape or tax/discount calculations.

## Data & Configuration Care

`data/db.json` contains live application state in this repository. Avoid unrelated edits, preserve valid JSON, and explain intentional data changes. Review configuration changes carefully because `config.js` controls GST rates, coupons, and the admin export key.
