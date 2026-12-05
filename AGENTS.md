# AGENTS.md

Instructions for AI agents which work in this repository.

## What is here

| Path | What |
|:--|:--|
| `src/` | The library, TypeScript. Entry is `src/index.ts`. |
| `test/` | Jest tests for each file of `src/`. |
| `docs/` | Documentation in Markdown and MDX. |
| `website/` | Docusaurus site which renders `docs/`. Has its own `package.json`. |
| `website/static/llms.txt`, `llms-full.txt` | Documentation for AI agents which use the library. |
| `app-example-js/`, `app-example-ts/` | Vite example applications. Each has its own `package.json`. |
| `documentation/` | Git flow and publishing notes for maintainers. |

## Commands

Run from the root, Node 24 (see `.nvmrc`).

| Command | What |
|:--|:--|
| `npm run check:code` | Everything below in one run. Run it before you finish. |
| `npm run check:types` | `tsc` for `src/` and `test/`. |
| `npm run lint` | `oxlint` for `src/`. |
| `npm run test` | Jest with coverage. |
| `npm run editorconfig:checker` | Formatting by `.editorconfig`. |
| `npm run build` | Bundles to `lib/` and `es/`, declarations to `types/`. |

For the documentation: `cd website && npm run build`. The build should pass without warnings.

## Tooling

- TypeScript 7. It has no programmatic API, so do not add tools which need it (`ts-jest`, `typescript-eslint`, `rollup-plugin-typescript2`).
- swc strips types for Jest and rollup, `tsc` only checks types and emits declarations. Keep `isolatedModules` on, use `export type` for type only exports.
- The library has no runtime dependencies. `react`, `react-redux`, `redux` and `redux-saga` are peer dependencies.

## Code style

- Two spaces, single quotes, semicolons.
- Generators are written as `function * name () {}`.
- Imports are split by the comments `// outsource dependencies` and `// local dependencies`.
- Explanations in code start with `// NOTE`.
- Do not delete or rewrite existing comments, even commented out code. Change a comment only when the code under it was changed and the comment became wrong.

## Rules

- A change of the public API should update `docs/`, `README.md` and `website/static/llms-full.txt` in the same change.
- Branches and commits are named by `documentation/git-flow.md`.
- Do not commit `lib/`, `es/`, `types/`, `coverage/` and `build/`.
- Publishing is done by a GitHub release, see `documentation/npm-publish.md`. Do not run `npm publish` by hand.
