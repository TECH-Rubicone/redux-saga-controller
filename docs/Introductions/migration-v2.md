---
sidebar_position: 3
---

# Migration to version 2

Version 2 does not change the API of the controller. `create`, `createController`, hooks, `reducer`, `sagas` and `path` work the same way, so your controllers and components stay as they are.

What changed is the environment the package expects.

## Requirements

| Package       | Version 1    | Version 2 |
|:--------------|:-------------|:----------|
| `react`       | `>=16.8 <19` | `>=18`    |
| `react-redux` | `>=7 <=8`    | `>=9`     |
| `redux`       | `>=3 <5`     | `>=5`     |
| `redux-saga`  | `1.x`        | `1.x`     |
| `node`        | `>=12`       | `>=18`    |

## What to do

1. Update `react`, `react-redux` and `redux` to the versions from the table.
2. Remove `@types/redux` and `@types/react-redux` if you installed them only for this package. They are not peer dependencies anymore, `redux` and `react-redux` provide their own types.
3. Update the package.

```bash
npm install redux-saga-controller@2
```

## Good to know

- The package has no runtime dependencies anymore, `@babel/runtime` is not installed with it.
- The data from `useController` and `useControllerData` is compared by content. A component is not rendered again when an unrelated part of the redux state was changed.
- `create` without a `prefix` generates a unique one, as `createController` does. In version 1 the default was `'c'`, so the state lived under `c-state`. Set `prefix: 'c'` if you read this key by hand or persist it.
- `createStore` from `redux` 5 is marked as deprecated, but it still works. You may import it as `legacy_createStore` to hide the warning of your editor, or use `configureStore` of Redux Toolkit, see [Getting Started](/docs/Introductions/getting-started#with-redux-toolkit).
