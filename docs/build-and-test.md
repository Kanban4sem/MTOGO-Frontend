# Build and Test

How to lint and build the frontend, and how changes are checked. How changes are tested is described in the [coding standards](coding-standards.md#testing).

## Lint and build

```bash
npm run lint     # ESLint
npm run build    # production build in dist/
```

## Tests

How tests are written is described in the [coding standards](coding-standards.md#frontend-tests).

```bash
npm test             # Vitest unit and component tests, with coverage in coverage/
npm run test:e2e     # Playwright end-to-end tests in Chromium and Firefox
```

- `npm test` writes `coverage/lcov.info` for SonarQube Cloud and prints a summary. `npx vitest` runs the tests in watch mode while you work, and `npx vitest run test/route-guard.test.jsx` runs one file.
- `npm run test:e2e` builds the app and serves it with `vite preview` on port 4173, so the tests run the bundle that is deployed. The API is stubbed in the browser, so no backend is needed. Add `--project=chromium` for one browser, or `--ui` to watch the tests run.
- A failed end-to-end test keeps its trace in `test-results/`. Open it with `npx playwright show-trace <path>`, or open the report with `npx playwright show-report`.
- The dev container installs Chromium, Firefox and their system packages in `onCreateCommand` before the editor attaches. If they are missing in an existing container, run `npm run test:e2e:install`.

## Quality checks

`gh insitu run trunk-worthy` runs spelling, Markdown, formatting, lint, unit tests, build and end-to-end tests, the same way as the pre-commit hook and the ready flow. A failing test fails the commit or the delivery. The checks are described under [Quality gates](../CONTRIBUTING.md#quality-gates).

## Code quality

[SonarQube Cloud](https://sonarcloud.io/project/overview?id=Kanban4sem_MTOGO-Frontend) analyses the code with the Vitest coverage from `npm test`. `sonar-project.properties` sets the coverage report. SonarQube Cloud analyses the whole repository and finds the tests in `test/` by the directory's name. Its coverage leaves out `e2e/` and the `*.config.js` files, since only Vitest measures coverage:

- The [ready flow](../CONTRIBUTING.md#quality-gates) analyses each delivery after `trunk-worthy` and waits for the quality gate. It measures the delivery's new code against `main` with `sonar.newCode.referenceBranch=main`. A delivery whose new code fails the "Sonar way" gate doesn't reach `main`.
- Each commit on `main` is tested and analysed beside the stage deployment, so `main` stays the reference for new code. The analysis never holds back a deployment.

The SonarQube Cloud project is set up by hand:

- Automatic analysis is off, since it can't read the coverage and it blocks the CI analysis.
- The quality gate is the built-in "Sonar way".
- New code stays at the project default "Previous version". SonarQube Cloud has no reference branch option at project level, so the ready flow sets it for each delivery instead.
- The workflows read a token from the repository secret `SONAR_TOKEN`, created in SonarQube Cloud with permission to analyse the project. Without it, the ready flow and the `main` analysis fail at once with a message pointing here.

The pre-commit hook and `trunk-worthy` don't run the analysis, so they work without a token. To run it yourself on your issue branch, create a personal token under My Account → Access tokens in SonarQube Cloud and run:

```bash
printf 'Sonar token: '; read -rs SONAR_TOKEN; echo
export SONAR_TOKEN="$(printf '%s' "$SONAR_TOKEN" | tr -d '[:space:]')"
npm test
npx @sonar/scan -Dsonar.branch.name=$(git branch --show-current) -Dsonar.newCode.referenceBranch=main
unset SONAR_TOKEN
```

- `read -rs` keeps the token off the screen and out of your shell history.
- `tr` strips stray whitespace from a pasted token. A leading space makes the scanner fail with "invalid header value".
- Without `sonar.branch.name`, a local run is registered as `main`. The scanner detects the branch by itself only in GitHub Actions.
- Use your personal token and never share it. CI uses its own token from the `SONAR_TOKEN` secret.

The analysis shows up in SonarQube Cloud under the branch you are on.
