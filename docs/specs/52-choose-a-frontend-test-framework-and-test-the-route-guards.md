# Choose a frontend test framework and test the route guards

**Version:** 1.1 · **Date:** 2026-12-04 · **Issue:** #52, amended by #67 · **Feature flag:** None. The issue changes how the frontend is tested and analysed, not what users see

## Acceptance criteria

Copied from #52. The issue is the source: change the issue first, then this copy.

- [ ] Frontend ADR 001 records Vitest + React Testing Library for unit and component tests and Playwright (Chromium and Firefox) for end-to-end tests, with `Status: Proposed` linking #52
- [ ] The coding standards' Testing section and `docs/build-and-test.md` describe how frontend behaviour is tested, and the "no test framework yet" text is gone
- [ ] The existing `node:test` tables run under Vitest unchanged in what they check
- [ ] Vitest covers `ProtectedRoute` for a pending session, a logged-out user (with `returnTo`), an expired session, the wrong role and the right role, with and without `requiredRole`
- [ ] Vitest covers the `client.js` mapping for 400, 403, 404, 409, 422, another 4xx, 500 and 599 with and without an `errorId`, and a network failure: no message contains the backend's `detail`, and only a 5xx carries the reference
- [ ] Playwright, in Chromium and Firefox, covers each guarded area on the real routes for logged out, wrong role and right role
- [ ] The pre-commit hook and the ready flow fail when a unit or end-to-end test fails
- [ ] Vitest coverage is reported to SonarQube Cloud on each `main` commit, and the ready flow waits for the quality gate on the delivery's new code
- [ ] `docs/build-and-test.md` has a Code quality section, and the spec lists the manual SonarQube and secret setup steps

## Behaviour

The guarded areas are the admin pages (`/admin`), the delivery agent's dashboard (`/dashboard`), the restaurant's orders (`/restaurant/dashboard`) and profile (`/restaurant/profile`), the customer's orders (`/profile/orders`) and settings (`/profile/settings`), the order confirmation (`/orders/:orderId`), the profile (`/profile`, any role) and the checkout (`/checkout`, any role). Each has its own `ProtectedRoute`; the admin and dashboard sub-routes share their layout's. Behaviours 1–8 describe what the tests pin down.

1. While a saved session is being restored, a guarded page shows "Vi tjekker dit login…" and neither the page nor a redirect.
2. A visitor who isn't logged in and opens a guarded page is sent to login. After logging in, they return to the same address, query included.
3. A user whose session expires while they are logged in is sent to login, which says the session expired.
4. A logged-in user of any role can open a page that requires no role, such as the profile.
5. A logged-in user whose role matches the page's required role sees the page.
6. A logged-in user with another role sees "Du har ikke adgang til denne side" at the same address, inside the normal site layout, and not the page. The admin pages and the dashboard show it in that layout instead of their own.
7. Each guarded area requires its own role: admin for the admin pages, delivery agent for the dashboard, restaurant manager for the restaurant's orders and profile, and customer for the customer's orders, settings and order confirmation.
8. When the API refuses a request, the client's message is the Danish message for the status from spec 51 behaviours 2–8. It never contains the backend's `detail`, and only a `5xx` with an `errorId` ends with "Fejlreference: <errorId>".
9. A developer runs the unit and component tests with `npm test`, which also writes a coverage report, and the end-to-end tests with `npm run test:e2e`.
10. A commit is refused by the pre-commit hook, and a delivery by the ready flow, when a unit or end-to-end test fails.
11. A delivery reaches `main` only when its new code passes the SonarQube Cloud quality gate "Sonar way", coverage included.
12. Each commit on `main` is analysed in SonarQube Cloud with its coverage, without holding back the stage deployment.
13. The ready flow, before its checks, and the `main` analysis fail with a message pointing to the Code quality section when the `SONAR_TOKEN` secret is missing.

## Implementation decisions

- **ADR:** [ADR-001](../adr/001-test-frameworks.md) chooses Vitest + React Testing Library + jsdom for unit and component tests, and Playwright in Chromium and Firefox for end-to-end tests.
- **Dependencies (dev):** `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@playwright/test` and `@eslint/compat`.
- **Vitest configuration** lives in the Vite configuration, so the `@/` alias, JSX, JSON and CSS modules resolve as in the app. Environment jsdom. It includes `test/**/*.test.{js,jsx}` and never `e2e/`. A setup module in `test/support/` adds the jest-dom matchers and clears `localStorage` and rendered components between tests. Coverage uses V8, measures `src/`, and writes `lcov` to `coverage/` and a text summary.
- **Scripts:** `test` runs Vitest once with coverage. `test:e2e` runs Playwright.
- **Migration:** the nine `node:test` files keep their names, tables and rows. They import `test` from Vitest instead of `node:test`, keep `node:assert/strict`, and import source with `@/`. The `node:module` import hook in `test/support/` is removed. `validationResult.js` stays.
- **Guard tests** render `ProtectedRoute` inside `LanguageProvider` and the real `AuthProvider`, which wrap a `MemoryRouter` as they wrap the router in the app, with a stand-in login route that shows the `location.state` it receives. Only `fetch` (the network) is stubbed, and the token is put in `localStorage`. Our own modules are never mocked, following the Detroit school.
- **Client tests** call `client()` with a stubbed `fetch` that answers with a status, a `ProblemDetail` body with a `detail` and, for some rows, an `errorId`, or rejects for a network failure.
- **Playwright configuration:** projects `chromium` and `firefox`. Tests live in `e2e/`. The web server is `vite preview` of the production build on a fixed port, so the tests run the bundle that is deployed. No retries, so a flaky test is seen. A `jsconfig.json` maps `@/` to `src/`, which Playwright reads, so the end-to-end tests import source with `@/` as the rest of the code does.
- **API stub for end-to-end tests:** one module in `e2e/support/` puts the token in `localStorage` with an init script, answers `GET /v1/users/me` with the chosen role, answers the requests each guarded area makes on load with empty data, and answers `POST /v1/users/login` for the return-after-login rows. A test can make it refuse one request with a status, such as a 401 for an expired session. An unknown `/v1` request fails the test with its path, so the stub stays explicit.
- **Quality checks:** `frontend-verify` runs lint, unit tests, build and end-to-end tests, in that order. `frontend-verify` gets a 20-minute timeout, since it builds twice and starts two browsers. The script `test:e2e:install` installs Chromium and Firefox with their system packages. In CI, `install-project-dependencies` runs it after `npm ci`. In the dev container, a new check `install-playwright-browsers` in the `post-create` wave runs it, since `onCreateCommand` already ran `npm ci`.
- **Ignored output:** `coverage/`, `test-results/` and `playwright-report/` are listed once, in `.gitignore`. Prettier reads it by default, markdownlint and cspell are told to read it, and ESLint reads it with `includeIgnoreFile` from `@eslint/compat`.
- **SonarQube Cloud:** project `Kanban4sem_MTOGO-Frontend` in organisation `kanban4sem`. A properties file in the repository root sets the lcov report path and leaves `e2e/` and the root `*.config.js` files out of coverage. SonarQube Cloud's analysis scope covers the whole repository and ignores `sonar.sources` and `sonar.tests`, so neither is set. The analysis uses `SonarSource/sonarqube-scan-action`, pinned to a full commit SHA, with the `SONAR_TOKEN` repository secret.
- **Token check:** a composite action `require-sonar-token` fails the job with the pointer to Code quality when `SONAR_TOKEN` is empty. The ready flow runs it before `trunk-worthy`, and the `main` analysis before its tests.
- **Ready flow:** the build job checks out the full history, and after `trunk-worthy` runs the analysis with `sonar.qualitygate.wait=true` and `sonar.newCode.referenceBranch=main`, reusing the coverage `trunk-worthy` wrote. A failed gate, or a missing token, fails the job, so merge-to-trunk doesn't run.
- **Main:** `on_main.yml` gets an analysis job beside the stage deployment that installs, runs `npm test` and analyses, one at a time (`concurrency: sonar-main`). It never blocks the deployment.
- **Documents:** the coding standards' Frontend tests subsection describes the two levels, where tests live, rule sets as inline tables in a file named after the rule set, test names that start with the rule set, the Detroit rule (stub only `fetch` and the browser's API calls), independent tests, queries by role, label or text, and that coverage comes from Vitest. A rule is changed, so the coding standards go to 10.0. `docs/build-and-test.md` gets the test commands and a Code quality section mirroring the backend's, including how to run the analysis on an issue branch. The Testing section is not shared with the backend. The shared skills `mtogo-quick`, `mtogo-grill` and `SPEC-FORMAT.md` stop describing the frontend as untested, so Kanban4sem/MTOGO-Backend#109 copies their wording.

## Testing decisions

The test cases are tables in the test file named after the rule set, as in spec 16. [test/admin-detail-path.test.js](../../test/admin-detail-path.test.js) is prior art for the table shape.

- **`route-guard`** (`test/route-guard.test.jsx`), Vitest on `ProtectedRoute`, decision table:

  | Rule | Session                     | Required role | User role  | Result                                                       |
  | ---- | --------------------------- | ------------- | ---------- | ------------------------------------------------------------ |
  | R1   | token, restore pending      | -             | -          | "Vi tjekker dit login…"                                      |
  | R2   | no token                    | none          | -          | login, `returnTo` is path and query, `sessionExpired` false  |
  | R3   | no token                    | CUSTOMER      | -          | login, `returnTo` is path and query, `sessionExpired` false  |
  | R4   | signed in, then a 401 clear | CUSTOMER      | CUSTOMER   | login, `sessionExpired` true                                 |
  | R5   | signed in                   | none          | RESTAURANT | page                                                         |
  | R6   | signed in                   | CUSTOMER      | CUSTOMER   | page                                                         |
  | R7   | signed in                   | CUSTOMER      | ADMIN      | "Du har ikke adgang til denne side" inside the denied layout |
  | R8   | signed in                   | ADMIN         | RESTAURANT | "Du har ikke adgang til denne side", not the page            |

- **`client-error-message`** (`test/client-error-message.test.js`), Vitest on `client()`. EP over the status classes and a decision table over `errorId`, with BVA at the 4xx/5xx edge (499, 500) and the top (599). Rows: 400, 403, 404, 409, 422, 418, 499, 500 with and without `errorId`, 599 with and without `errorId`, a 4xx with an `errorId`, and a network failure. Each row checks the exact Danish message, that it doesn't contain the `detail`, and that `status` and `data` are on the error.
- **`route-access`** (`e2e/route-access.spec.js`), Playwright in Chromium and Firefox on the real routes, decision table with one test per row:

  | Area                 | Path                    | Logged out, then logs in as | Wrong role     | Right role      | Session expires |
  | -------------------- | ----------------------- | --------------------------- | -------------- | --------------- | --------------- |
  | Admin pages          | `/admin?days=30`        | ADMIN, back to `?days=30`   | CUSTOMER       | ADMIN           | -               |
  | Delivery agent       | `/dashboard`            | DELIVERY_AGENT              | RESTAURANT     | DELIVERY_AGENT  | -               |
  | Restaurant's orders  | `/restaurant/dashboard` | RESTAURANT                  | ADMIN          | RESTAURANT      | -               |
  | Restaurant's profile | `/restaurant/profile`   | RESTAURANT                  | CUSTOMER       | RESTAURANT      | -               |
  | Customer's orders    | `/profile/orders`       | CUSTOMER                    | DELIVERY_AGENT | CUSTOMER        | CUSTOMER        |
  | Customer's settings  | `/profile/settings`     | CUSTOMER                    | RESTAURANT     | CUSTOMER        | -               |
  | Order confirmation   | `/orders/7`             | CUSTOMER                    | ADMIN          | CUSTOMER        | -               |
  | Profile              | `/profile`              | CUSTOMER                    | -              | CUSTOMER, ADMIN | -               |
  | Checkout             | `/checkout`             | CUSTOMER                    | -              | CUSTOMER        | -               |

  Logged out: the URL becomes `/login`, and a stubbed login returns to the original address. Wrong role: the URL stays, the denied text shows, the navigation bar of the normal site layout is visible, and the area's own heading or sidebar label is not. Right role: the URL stays and the area's own heading or sidebar label shows, without the denied text. Session expires: the page's own request gets a 401, and the real login page says the session expired (behaviour 3).

- **Existing tables:** the nine files keep every row. The number of tests Vitest reports equals the number `node --test` reported before the migration.
- **Manual checks:**
  1. Change one expected value in `route-guard` and run `gh insitu run trunk-worthy`: it fails. Restore it.
  2. Change one expected value in `route-access` and run `gh insitu run trunk-worthy`: it fails in both browsers. Restore it.
  3. `npm test` writes `coverage/lcov.info`.
  4. After delivery, the ready flow's log shows the quality gate passing, and SonarQube Cloud shows coverage for the `main` commit.

## Manual setup

Steps an agent cannot do. Do 1–4 before `gh tt deliver`, since the first analysis from CI fails while Automatic analysis is on.

1. **Turn off Automatic analysis.** Open [the project in SonarQube Cloud](https://sonarcloud.io/project/overview?id=Kanban4sem_MTOGO-Frontend) → Administration → Analysis Method, and turn off Automatic Analysis. This needs admin rights on the project.
2. **Check the project settings.** Under Administration → Quality Gate, the gate is "Sonar way". Under Administration → New Code, it stays at the default "Previous version".
3. **Create a token.** In SonarQube Cloud, My Account → Access tokens, generate a token for an account with permission to analyse `MTOGO-Frontend`, with no expiry or one longer than the course. Copy it.
4. **Add the secret.** A repository admin adds it in GitHub under Settings → Secrets and variables → Actions → New repository secret, named `SONAR_TOKEN`. From the dev container, run `gh secret set SONAR_TOKEN --repo Kanban4sem/MTOGO-Frontend` and paste the token when asked, so it stays out of the shell history.
5. **Install the browsers.** After the implementation is pulled, rebuild the dev container, or run `npm run test:e2e:install` in the existing container to install Chromium and Firefox with their system packages.
6. **Check the first delivery.** After `gh tt deliver`, open the ready flow run in GitHub Actions and check that the SonarQube Cloud step waited for and passed the gate. After the merge, check that the `main` analysis in SonarQube Cloud shows a coverage figure.

## Out of scope

- The special cases in the views from spec 51 behaviours 10–14 and 16–18, split into #77.
- Coverage from the end-to-end tests. Only Vitest is measured.
- End-to-end tests beyond the route guards, and other browsers than Chromium and Firefox.
- Tests for feature flags. The current flags are removed by #22 and #34, and a future flag gets its tests with the framework in place.
- Changing the "Sonar way" gate. A change goes through an issue if it gets in the way.

## Further notes

`node --test` was a stopgap from spec 16 for pure modules. The grilling found that the ready flow already failed on a failing `node:test`, so the criterion about the ready flow is kept by `frontend-verify` running both test levels.

## Implementation notes

<!-- Written by /mtogo-implement and /mtogo-review. -->

### Spec 1.0 - 2026-12-01 - #52

- **Built:** Vitest with React Testing Library and jsdom runs the unit and component tests in `test/` with V8 coverage (`npm test`), and Playwright runs the end-to-end tests in `e2e/` in Chromium and Firefox against `vite preview` of the production build (`npm run test:e2e`). `frontend-verify` runs lint, unit tests, build and end-to-end tests with a 20-minute timeout, so the pre-commit hook and the ready flow fail on a failing test. The `require-sonar-token` action checks for `SONAR_TOKEN` at the start of the ready flow and of the `main` analysis. The ready flow then analyses the delivery in SonarQube Cloud after `trunk-worthy` and waits for the quality gate against `main`. `on_main.yml` analyses each `main` commit with its coverage in a `sonar-main` job beside the deployment. `test:e2e:install` installs the browsers, in CI and in the dev container. Build and test output is ignored through `.gitignore` alone. The coding standards (10.0) and `docs/build-and-test.md` describe the two levels, the Detroit rule and the Code quality setup.
- **Deviations:**
  - `test/localization.test.js` runs in Vitest's Node environment (`@vitest-environment node`), since it reads the message catalogs from disk and `node:fs` refuses jsdom's `URL`. Its rows are unchanged. The setup module therefore clears `localStorage` only where it exists.
  - `node --test` reported 152 tests before the migration, but two of them were the `test/support/` modules, which it counted as test files. Each of the nine files has the same number of tests under Vitest as before, 150 in total.
  - ESLint gives `e2e/` and `playwright.config.js` Node globals and turns off the React hooks rule there, which mistakes Playwright's fixture `use` for a hook.
  - The Playwright web server runs `npm run build` before `vite preview`, so `npm run test:e2e` alone never tests a stale bundle. In `frontend-verify` the app is therefore built twice, which takes about 4 seconds.
  - `package-lock.json` keeps its 2-space indentation. npm rewrote it with tabs from `package.json`.
  - The SonarQube scan action is pinned to the commit of `v8.5.1`, the current release.
- **Tests:**
  - `route-guard` (`test/route-guard.test.jsx`): R1–R8, with the real `AuthProvider` and `client()` and only `fetch` stubbed. R4 ends the session with a real 401 that the guarded page's own request gets through `client()`, as in the app. Firing the 401 from the test right after the page showed was flaky, since `AuthProvider` records the user in an effect that may not have run yet.
  - `client-error-message` (`test/client-error-message.test.js`): 13 rows over 400, 403, 404, 409, 422, 418, 499, 404 with an `errorId`, 500 and 599 with and without an `errorId`, and a network failure.
  - `route-access` (`e2e/route-access.spec.js`): 27 rows, each one test, so 54 in both browsers. Every page-level `ProtectedRoute` has rows, and the session-expires row checks the message on the real login page. The visible texts come from the message catalogs, and the outcomes are a map from the row's expected value to its checks, as in `route-guard`. The API stub (`e2e/support/apiStub.js`) takes the token key from the app and fails a test on any `/v1` request it doesn't answer.
  - The nine migrated tables pass with the same number of tests per file. `gh insitu run trunk-worthy` passes.
  - Manual checks 1 and 2 were run by changing rows: R2 and R7 in `route-guard` fail, and in `route-access` a wrong role fails, as does a request removed from the stub, which names the request. Manual check 3 passes: `npm test` writes `coverage/lcov.info`. Manual check 4 and the steps under [Manual setup](#manual-setup) are for the developer.
- **Review round 1:** the skills no longer describe the frontend as untested: `mtogo-implement` (this repository's own copy), and `mtogo-quick`, `mtogo-grill` and `SPEC-FORMAT.md`, which are shared with `MTOGO-Backend` and worded for both repositories. `AGENTS.md` 5.1 lists the test commands. ADR-001 stayed `Proposed` until the team accepted it before delivery, and is now `Accepted`.
- **Review round 2:** the end-to-end tests import source with `@/` through `jsconfig.json`. The `client-error-message` rows read their messages from the message catalogs and check with Vitest's `expect`, like the other new test file. Both guard test files share the signed-in user (`test/support/users.js`) and look up a row's arrival and outcome with `rowValue` (`test/support/tables.js`), which names a misspelt key. The spec now states that the wrong-role rows in `route-access` check that the area's own heading or sidebar label is absent, as they already did. `SPEC-FORMAT.md` and `mtogo-quick` name a rule set's table beside its CSV file. The spec's guard test setup, token steps, dev dependencies and Documents line now match the code.
- **Ready flow 1:** the quality gate failed the first delivery on two conditions. Coverage was 0% on new code, because SonarQube Cloud's analysis scope ignores `sonar.sources` and `sonar.tests` (the scanner warned that they "have no effect"). It counted `e2e/` and `playwright.config.js` as source code, while it found `test/` by its name. `sonar-project.properties` now drops both properties and sets `sonar.coverage.exclusions` for `e2e/**` and `*.config.js`. The security rating was C: both workflows now pin the scan action to a full commit SHA, and the `main` analysis runs `npm ci --ignore-scripts`, with which `npm test` still passes.
- **Follow-up:** Kanban4sem/MTOGO-Backend#109 copies the wording of `mtogo-quick`, `mtogo-grill` and `SPEC-FORMAT.md`.

### Spec 1.1 - 2026-12-04 - #67

- **Built** — The restaurant orders view is served at `/restaurant/dashboard`. The existing orders address redirects within the same route guard.
- **Tests** — The restaurant orders rows in `route-access` use the dashboard address.

## Changelog

| Version | Date       | Change                                       | Issue |
| ------- | ---------- | -------------------------------------------- | ----- |
| 1.0     | 2026-12-01 | First version                                | #52   |
| 1.1     | 2026-12-04 | Update the guarded restaurant orders address | #67   |
