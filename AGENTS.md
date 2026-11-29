# Repository Guidelines

## Project Structure

This is a small CommonJS Node.js and Express application. `server.js` wires the app and serves the printable invoice; `config.js` holds shop, tax, coupon, and inventory settings. HTTP handlers live in `routes/`, business logic in `lib/`, and the browser UI in `public/` (`index.html`, `js/app.js`, and `css/style.css`). `data/db.json` is the file-backed store for products, customers, orders, settlements, and audit entries. Architecture documentation belongs in `docs/`.

## Development Commands

- `npm start` runs `node server.js` on port 3000 by default; set `PORT` to override it.
- `npm test` currently exits with “no test specified.” There is no build, lint, or test framework configured.

Install the dependencies declared in `package.json` before starting the app. Do not assume a build step exists. For changes without automated tests, manually verify the affected UI or API behavior against a disposable copy of `data/db.json` so sample business data is not altered.

## Style and Naming

Follow the existing JavaScript style: CommonJS `require`/`module.exports`, two-space indentation, semicolons, and single-quoted strings. Use `camelCase` for functions and variables, lowercase filenames such as `inventory.js`, and Express route paths that match the existing plural resources (for example, `/orders`). Keep business rules in `lib/` and request/response handling in `routes/`. No formatter or linter is configured; keep changes consistent with nearby code.

## Testing

No test files or test runner are present. `npm test` is a placeholder, not a passing check. When adding behavior, add focused tests and configure a runner if appropriate; until then, document manual checks, including relevant error paths and data changes.

## Commits and Pull Requests

Recent history uses short, lowercase, descriptive commit subjects without a visible prefix convention (for example, `invoice page for accountant`). Keep commits similarly specific. Pull requests should explain the user-visible or data-impacting change, list verification performed, link related tickets, and include screenshots for UI changes.

## Data and Configuration

`data/db.json` contains customer and financial records; never replace it with real or private data in examples. `config.js` currently contains a static admin key and shop details. Avoid exposing credentials or customer data in commits, logs, screenshots, or exported examples.
