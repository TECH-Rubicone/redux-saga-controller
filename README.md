# redux-saga-controller

A tool to simplify work with react, redux and redux-saga

![npm version](https://img.shields.io/npm/v/redux-saga-controller?style=flat-square)
![NPM Downloads](https://img.shields.io/npm/dw/redux-saga-controller?style=flat-square)
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/TECH-Rubicone/redux-saga-controller/pull-request.yml?event=pull_request&style=flat-square)
![License](https://img.shields.io/npm/l/redux-saga-controller?style=flat-square)
![Code Size](https://img.shields.io/github/languages/code-size/TECH-Rubicone/redux-saga-controller?style=flat-square)
![Last Release](https://img.shields.io/github/release-date/TECH-Rubicone/redux-saga-controller?style=flat-square)

One `create` call gives you a slice of redux state, its action creators and a root saga.
The saga and the state live only while a component which uses the controller is mounted.

## Installation

```sh
npm install redux-saga-controller
```

Version 2 expects these packages in your project:

| Package       | Version |
|:--------------|:--------|
| `react`       | `>=18`  |
| `react-redux` | `>=8`   |
| `redux`       | `>=4`   |
| `redux-saga`  | `1.x`   |

## Quick start

### 1. Connect the controller to the redux store

```js
import { fork } from 'redux-saga/effects';
import createSagaMiddleware from 'redux-saga';
import { createStore, applyMiddleware, combineReducers } from 'redux';
import { reducer, sagas, path } from 'redux-saga-controller';

const saga = createSagaMiddleware();
const store = createStore(combineReducers({ [path]: reducer }), applyMiddleware(saga));

saga.run(function * () {
  yield fork(sagas);
});

export default store;
```

### 2. Describe a controller

```js
import { create } from 'redux-saga-controller';
import { takeEvery, put, call } from 'redux-saga/effects';

export const controller = create({
  // NOTE Prefix should be unique for each controller
  prefix: 'user',
  // NOTE Types for which action creators will be generated
  actions: ['initialize'],
  // NOTE Initial data for your redux state
  initial: { initialized: false, data: null },
  // NOTE root subscriber of controller
  subscriber: function * () {
    yield takeEvery(controller.action.initialize.TYPE, initializeSaga);
  },
});

function * initializeSaga ({ payload }) {
  const data = yield call(getUser, payload.id);
  yield put(controller.action.updateCtrl({ data, initialized: true }));
}
```

### 3. Use it inside a component

```jsx
import React, { useEffect } from 'react';
import { useController } from 'redux-saga-controller';
import { controller } from './controller';

export function User ({ id }) {
  const [{ data, initialized }, { initialize, clearCtrl }] = useController(controller);

  useEffect(() => {
    initialize({ id });
    return () => { clearCtrl(); };
  }, [initialize, clearCtrl, id]);

  return initialized ? <h1>Hello {data.name}!</h1> : null;
}
```

## Examples

- [Example JS](https://github.com/TECH-Rubicone/redux-saga-controller/tree/master/app-example-js)
- [Example TS](https://github.com/TECH-Rubicone/redux-saga-controller/tree/master/app-example-ts)

## Documentation

The redux-saga-controller docs are located at **https://redux-saga-controller.js.org**:

- [Getting Started](https://redux-saga-controller.js.org/docs/Introductions/getting-started)
- [Migration to version 2](https://redux-saga-controller.js.org/docs/Introductions/migration-v2)
- [Hooks](https://redux-saga-controller.js.org/docs/hooks/use-controller)
- [For AI agents](https://redux-saga-controller.js.org/llms-full.txt) - the whole reference in one file
- [Release Notes](https://github.com/TECH-Rubicone/redux-saga-controller/releases)

## License

redux-saga-controller is [MIT licensed](./LICENSE).
