# ADR-001: Test Frameworks

## Status

Accepted in [#52](https://github.com/Kanban4sem/MTOGO-Frontend/issues/52)

## Context

The frontend had no framework for testing components. `npm test` ran `node:test` on pure modules from `src/`, which Node can load through an import hook, but it cannot render JSX. The route guards, the views and the error handling in them were covered only by manual checks, which are not repeated on each change. The Definition of Done requires that behaviour is covered by tests and that the SonarQube Cloud quality gate passes, which measures coverage on new code.

We need tests at two levels: units and components in isolation, run fast on every commit, and the real routes in a browser, which prove that each area of MTOGO is guarded by the right role.

## Decision

- **Unit and component tests:** [Vitest](https://vitest.dev/) with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) and jsdom. Vitest reads `vite.config.js`, so the `@/` alias, JSX, JSON and CSS modules work as in the app. Its V8 coverage is reported to SonarQube Cloud.
- **End-to-end tests:** [Playwright](https://playwright.dev/) in Chromium and Firefox, against the production build served by `vite preview`, with the API stubbed in the browser. These tests are not counted in the coverage.

Both run in `trunk-worthy`, so the pre-commit hook and the ready flow fail when a test fails.

## Alternatives

- **Stay on `node:test`:** No new dependencies, but it cannot render components, so the guards could only be tested through a pure function extracted from them, and the views not at all.
- **Jest:** Widely used, but it needs Babel or a transform and its own module mapping for the `@/` alias and CSS modules, which Vitest takes from the Vite configuration.
- **Playwright only:** Tests the real routes, but is slow for table-driven unit tests and gives no coverage without instrumenting the build.
- **Cypress for end-to-end tests:** Comparable, but Playwright runs Chromium and Firefox from one runner and is faster headless in CI.

## Consequences

- The existing `node:test` tables move to Vitest, and the import hook in `test/support/` is removed.
- The dev container and the CI runner install Chromium and Firefox with their system dependencies, which makes setup larger and each commit's checks slower.
- Each frontend delivery is measured by the SonarQube quality gate, including coverage on new code, so views need tests to pass it.
- New behaviour is tested at the lowest level that shows it: Vitest for logic and components, Playwright for what depends on the real routes.
