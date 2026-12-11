# Sauce Demo Playwright Automation

UI automation for the Sauce Demo shopping and checkout flow, built with Playwright and TypeScript using the Page Object Model.

## Setup

1. Install Node.js (LTS).
2. Install project dependencies:

   ```sh
   npm install
   npx playwright install
   ```

The default base URL and Sauce Demo test credentials are in `playwright.config.ts` and `tests/config/users.ts`. Override them with `BASE_URL`, `STANDARD_USER`, `LOCKED_OUT_USER`, and `SAUCE_PASSWORD` environment variables when needed. The default credentials are for the public Sauce Demo test site.

## Run

Run the suite in all configured browsers:

```sh
npm test
```

Run only in Chromium:

```sh
npm run test:chromium
```

Check TypeScript types:

```sh
npm run typecheck
```

Open the latest HTML report:

```sh
npm run report
```

Playwright saves screenshots and traces for failed tests under `test-results/`. Each test uses its own browser context and sets up its own login and cart state.

## Manual case mapping

| Manual case | Automated test |
|---|---|
| TC01 | `TC01 standard user logs in and sees all six products` |
| TC02 | `TC02 locked-out user sees an access error` |
| TC03 | Manual only |
| TC04 | Manual only |
| TC05 | Manual only |
| TC06 | Manual only |
| TC07 | Manual only |
| TC08 | Manual only |
| TC09 | `TC09 sorts the complete product list by price low-to-high` |
| TC10 | `TC10 sorts the complete product list by price high-to-low` |
| TC11 | Manual only |
| TC12 | `TC12 adds two products, removes them, and checks the badge and cart contents` |
| TC13 | `TC13 removes one of two cart items and keeps the remaining item` |
| TC14 | Manual only |
| TC15 | `TC15 rejects checkout when first name is missing` |
| TC16 | `TC16 rejects checkout when last name is missing` |
| TC17 | `TC17 rejects checkout when postal code is missing` |
| TC18 | Manual only |
| TC19 | `TC19-TC20 completes checkout, verifies the total, and leaves the cart empty` |
| TC20 | `TC19-TC20 completes checkout, verifies the total, and leaves the cart empty` |
| TC21 | Manual only |
| TC22 | `TC22 redirects a logged-out user away from the products URL` |
| TC23 | Manual only |
| TC24 | Manual only |
| TC25 | Manual only |

TC15–TC17 share a parameterized test definition, with one independently runnable test per missing field. TC19 and TC20 are combined into one end-to-end checkout test.

## Growing the suite to 200 tests

Keep page interactions and locators in page objects, and move reusable setup and assertions into typed fixtures and domain helpers rather than duplicating flows. Organize cases by feature and tag smoke, regression, and cross-browser coverage so pull requests can run a fast subset while scheduled CI runs the broader matrix. Use data-driven tests for meaningful input variations, keep each test independent with isolated browser contexts, and shard the suite across CI workers as execution time grows. Review flaky tests and report artifacts continuously, and add API-level checks only where an API is available and appropriate.
