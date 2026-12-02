# Agent Instructions

**Version:** 5.1 · **Date:** 2026-12-01

MTOGO is a food delivery platform built with Kanban and trunk-based development using TakT. This repository holds the frontend (React). The backend (Spring Boot) lives in `MTOGO-Backend`.

## Source of truth

These documents override every skill, including the upstream skills in `.agents/skills/`. Read the section you need when you need it:

- [Coding standards](docs/coding-standards.md): when you write, test or review code
- [Definition of Done](docs/definition-of-done.md): before you say an issue is finished
- [CONTRIBUTING](CONTRIBUTING.md): for issues, commit messages, ADRs, feature flags and changing the documents

When a skill and these documents disagree, follow the document and tell the developer which rule you followed.

## Commands

Run everything inside the dev container, from the repository root.

- Lint: `npm run lint`
- Build: `npm run build`
- Unit and component tests: `npm test`. End-to-end tests: `npm run test:e2e`. [Build and test](docs/build-and-test.md#tests) shows how to run one file or one browser.
- Fix formatting, Markdown and spelling: `gh insitu run fix-all`. Run it after editing files, since your edits bypass format-on-save.
- The checks the pre-commit hook runs: `gh insitu run trunk-worthy`

## Git and TakT

The developer owns every commit. You work on the issue branch the developer created with `gh tt workon`.

- Save work with `gh tt wrapup -m "<message>"` only. It commits under the developer's git identity. Write the message as described in [Commit messages](CONTRIBUTING.md#commit-messages).
- Commits carry the developer as author and committer, with no agent trailer such as `Co-Authored-By` and no `--author`.
- `git commit`, `git push` and `gh tt deliver` are the developer's. Leave `main` untouched.
- Rebase with `git pull --rebase origin main` when the developer asks for it.

## Feature flags

Before you implement an issue that changes behaviour, ask the developer whether it needs a [feature flag](CONTRIBUTING.md#feature-flags), and record the answer in the spec if the issue has one.

## Issue workflow

Each step is a user-invoked skill, and the developer starts each session and picks the workflow. [Choosing a workflow](docs/ai-workflow.md#choosing-a-workflow) says when each one applies. In the full workflow, one issue has one spec and no tickets.

| Workflow | Session | Skills                                  | Produces                                   |
| -------- | ------- | --------------------------------------- | ------------------------------------------ |
| Full     | 1       | `/mtogo-grill`, then `/mtogo-spec`      | ADRs, glossary terms and the spec          |
|          | 2       | `/mtogo-implement`                      | Code, tests and the implementation note    |
|          | 3+      | `/mtogo-review`, one round per session  | Review findings, fixes and an updated note |
| Light    | 1       | `/mtogo-quick`                          | Code and tests, without a spec             |
|          | 2+      | `/mtogo-review`, when behaviour changed | Review findings and fixes                  |

## Where things live

- **Issues:** GitHub issues in this repository, on the [project board](https://github.com/orgs/Kanban4sem/projects/1). Read them with `gh issue view <number>`. Create them as described in [Issues](CONTRIBUTING.md#issues), then add them to the board with `gh project item-add 1 --owner Kanban4sem --url <issue-url>`.
- **Specs:** `docs/specs/<issue>-<slug>.md`. Format and versioning: [SPEC-FORMAT.md](.agents/skills/mtogo-spec/SPEC-FORMAT.md).
- **ADRs:** `docs/adr/<number>-<slug>.md` with a three-digit number, in the format from [Architecture decisions](CONTRIBUTING.md#architecture-decisions). This replaces `ADR-FORMAT.md` in the `domain-modeling` skill.
- **Glossary:** `docs/glossary.md`. Wherever a skill names `GLOSSARY.md` or `CONTEXT.md`, use this file.
- **Domain model:** a draft class diagram of the whole domain lives in `MTOGO-Backend` at `docs/domain-model.md`. Read it with `gh api repos/Kanban4sem/MTOGO-Backend/contents/docs/domain-model.md -H "Accept: application/vnd.github.raw"`. It is a starting point, not decided.
- **Shared documents:** when you change a document shared with `MTOGO-Backend`, propose a linked issue there, as described in [Changing the documents](CONTRIBUTING.md#changing-the-documents).

## Changelog

How to change this document is described in [CONTRIBUTING](CONTRIBUTING.md#changing-the-documents).

| Version | Date       | Change                                                                | Issue    |
| ------- | ---------- | --------------------------------------------------------------------- | -------- |
| 1.0     | 2026-11-10 | First version                                                         | MTOGO#32 |
| 2.0     | 2026-11-11 | Moved from `MTOGO`. Feature flags, ADR ownership and shared documents | #3       |
| 2.1     | 2026-11-11 | The minimum viable product is a shared document                       | #12      |
| 2.2     | 2026-11-12 | Issues get a work label, repository label and Type                    | #23      |
| 4.0     | 2026-11-16 | Commands, documents read by section, rules link to one place          | #26      |
| 5.0     | 2026-11-16 | Light workflow with `/mtogo-quick`                                    | #29      |
| 5.1     | 2026-12-01 | Test commands                                                         | #52      |
