---
sidebar_position: 0
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Overview

## What is Controller?

A tool to simplify work with react, redux and redux-saga.

A **controller** is one object which describes one feature of your application, for example a page or a form. It holds three things together:

- **state** - a piece of the redux state with the initial data you set;
- **action creators** - generated from the list of names you set;
- **saga** - a root saga of the feature, where you react on the actions.

```mermaid
flowchart LR
  C["React component"] -->|calls an action| A["Action creator"]
  A -->|dispatch| S[("Redux store")]
  S -->|action| G["Saga of the controller"]
  G -->|updateCtrl / clearCtrl| S
  S -->|new data| C
```

The component fires an action. The saga of the controller catches it, does the work (a request for example) and writes the result with `updateCtrl`. The component gets the new data and renders it. There is no reducer to write in this circle.

You connect a controller to a React component with one hook. While the component is mounted, the state and the saga exist. When the component is unmounted, the saga is cancelled and the state is removed.

## Why You Should Use Controller

With plain `redux` and `redux-saga` each feature needs action types, action creators, a reducer, selectors and a line in the root reducer and the root saga. Most of this code looks the same from feature to feature.

- `redux-saga-controller` lets you focus on development, and keep your code and file structure simple.
- `redux-saga-controller` lets you develop fast and not spend time on creating reducers, actions, action creators.
- You connect the reducer and the saga of the package once, and never touch the store setup again.

|                          | Plain redux + redux-saga          | redux-saga-controller                       |
|:-------------------------|:----------------------------------|:--------------------------------------------|
| Action types and creators| Written by hand for each action   | Generated from a list of names              |
| Reducer                  | Written by hand for each feature  | Not needed, use `updateCtrl` and `clearCtrl`|
| Selector                 | Written by hand                   | `controller.select`                         |
| Root reducer and saga    | Updated for each feature          | Set up once                                 |
| Start and stop of a saga | By hand                           | Together with the component                 |

### The same feature, with and without Controller

The feature: load a user and show a loader while the request is in progress.

<Tabs defaultValue="controller">
<TabItem value="controller" label="redux-saga-controller">

```js title="controller.js"
import { create } from 'redux-saga-controller';
import { takeEvery, put, call } from 'redux-saga/effects';

export const controller = create({
  prefix: 'user',
  actions: ['load'],
  initial: { loading: false, data: null },
  subscriber: function * () {
    yield takeEvery(controller.action.load.TYPE, loadSaga);
  },
});

function * loadSaga ({ payload }) {
  yield put(controller.action.updateCtrl({ loading: true }));
  const data = yield call(getUser, payload.id);
  yield put(controller.action.updateCtrl({ data, loading: false }));
}
```

Nothing to add to the store setup.

</TabItem>
<TabItem value="plain" label="Plain redux + redux-saga">

```js title="types.js"
export const USER_LOAD = 'user/LOAD';
export const USER_LOAD_START = 'user/LOAD_START';
export const USER_LOAD_SUCCESS = 'user/LOAD_SUCCESS';
```

```js title="actions.js"
import { USER_LOAD, USER_LOAD_START, USER_LOAD_SUCCESS } from './types';

export const loadUser = id => ({ type: USER_LOAD, payload: { id } });
export const loadUserStart = () => ({ type: USER_LOAD_START });
export const loadUserSuccess = data => ({ type: USER_LOAD_SUCCESS, payload: data });
```

```js title="reducer.js"
import { USER_LOAD_START, USER_LOAD_SUCCESS } from './types';

const initial = { loading: false, data: null };

export function userReducer (state = initial, action) {
  switch (action.type) {
    default: return state;
    case USER_LOAD_START: return { ...state, loading: true };
    case USER_LOAD_SUCCESS: return { ...state, loading: false, data: action.payload };
  }
}
```

```js title="selectors.js"
export const selectUser = state => state.user;
```

```js title="saga.js"
import { takeEvery, put, call } from 'redux-saga/effects';
import { USER_LOAD } from './types';
import { loadUserStart, loadUserSuccess } from './actions';

export function * userSaga () {
  yield takeEvery(USER_LOAD, loadSaga);
}

function * loadSaga ({ payload }) {
  yield put(loadUserStart());
  const data = yield call(getUser, payload.id);
  yield put(loadUserSuccess(data));
}
```

And two more places to edit for each new feature: add `user: userReducer` to the root reducer and `fork(userSaga)` to the root saga.

</TabItem>
</Tabs>

## What you should know before

The package does not replace `redux` or `redux-saga`, it removes the repeating code around them. You will feel comfortable if you know:

- what are a store, an action and a reducer in [redux](https://redux.js.org/);
- what are a saga and effects like `takeEvery`, `put`, `call`, `select` in [redux-saga](https://redux-saga.js.org/);
- React hooks.

## Installation

<Tabs defaultValue="NPM">
<TabItem value="NPM" label="NPM">

```bash title="NPM"
npm install redux-saga-controller
```

</TabItem>
<TabItem value="YARN" label="Yarn">

```bash title="Yarn"
yarn add redux-saga-controller
```

</TabItem>
</Tabs>

### Requirements

| Package       | Version |
|:--------------|:--------|
| `react`       | `>=18`  |
| `react-redux` | `>=8`   |
| `redux`       | `>=4`   |
| `redux-saga`  | `1.x`   |

Coming from version 1? Check the [migration notes](/docs/Introductions/migration-v2).

## Where to go next

1. [Getting Started](/docs/Introductions/getting-started) - connect the package and build the first controller, step by step.
2. [How it works](/docs/Introductions/how-it-works) - what happens when a component is mounted and unmounted, and the mistakes people usually make.
3. [Recipes](/docs/recipes/loading-and-errors) - ready solutions for usual tasks.
4. [Example](/docs/app-example/app-example-ts) - a complete small application.

## What's Included

### Redux Saga Controller includes:

> **Selector:**
- [select](/docs/api-reference/select)

> **Action creators:**
- [clearCtrl](/docs/api-reference/action-creators/clear-ctrl)
- [updateCtrl](/docs/api-reference/action-creators/update-ctrl)

> **Controller annotation:**
- [create](/docs/api-reference/controller/create)
- [createController](/docs/api-reference/controller/create-controller)

> **Hooks:**
- [useController](/docs/hooks/use-controller)
- [useControllerData](/docs/hooks/use-controller-data)
- [useControllerActions](/docs/hooks/use-controller-actions)
- [useControllerSubscribe](/docs/hooks/use-controller-subscribe)
