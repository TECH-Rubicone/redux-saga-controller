---
sidebar_position: 1
---

# Getting Started

In this guide you connect the package to the redux store and build one controller which loads a user and shows it in a component.

You do Step 1 once for the whole application. Steps 2 and 3 you repeat for each new feature.

```mermaid
flowchart TB
  pkg["redux-saga-controller"]
  store["store.js<br/>Step 1 - once"]
  ctrl["controller.js<br/>Step 2 - for each feature"]
  comp["Example1.jsx<br/>Step 3 - for each feature"]
  pkg -->|reducer, sagas, path| store
  pkg -->|create| ctrl
  pkg -->|useController| comp
  ctrl -->|controller| comp
```

## Step 1: Connect Controller to redux store

The package brings one `reducer` and one root saga called `sagas`. All controllers live inside them, so you add them to your store only once.

```js
import { fork } from 'redux-saga/effects';
import createSagaMiddleware from 'redux-saga';
import { reducer, sagas, path } from 'redux-saga-controller';
import { createStore, applyMiddleware, combineReducers, compose } from 'redux';


const saga = createSagaMiddleware();
const middleware = compose(applyMiddleware(saga));
const reducers = combineReducers({
  [path]: reducer,
  // NOTE whatever what you may need
  ...
});

const store = createStore(reducers, middleware);

// NOTE simple initialize only "controller"
// saga.run(sagas);
// NOTE or controller with some thing else
saga.run(function * () {
  // NOTE provide to "controller" separated saga process
  yield fork(sagas);
  // NOTE whatever what you may need
  ...
});

export default store;
```

Two things are important here:

- The reducer should be connected exactly under the key `path`. The package reads its data from this key.
- The `sagas` should be run. Without it controllers will have data, but their sagas will never start.

Do not forget to wrap your application with `Provider` from `react-redux`, as for any redux application.

### With Redux Toolkit

`configureStore` works as well. Add the saga middleware and tell the serializable check to skip two actions of the package:

```js
import createSagaMiddleware from 'redux-saga';
import { configureStore } from '@reduxjs/toolkit';
import { reducer, sagas, path, subscribeAction, unsubscribeAction } from 'redux-saga-controller';

const saga = createSagaMiddleware();

const store = configureStore({
  reducer: {
    [path]: reducer,
    // NOTE whatever what you may need
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware({
    // NOTE the controller itself is the payload of these actions, it is not serializable
    serializableCheck: { ignoredActions: [subscribeAction.TYPE, unsubscribeAction.TYPE] },
  }).concat(saga),
});

saga.run(sagas);

export default store;
```

Without `ignoredActions` the application works, but Redux Toolkit writes a warning "A non-serializable value was detected in an action" to the console each time a controller is connected or disconnected.

## Step 2: Prepare controller annotation

Create a controller in a separate file. You describe four things:

| Option       | What is it                                                                                   |
|:-------------|:---------------------------------------------------------------------------------------------|
| `prefix`     | Unique name of the controller. It is used as a key in the redux state and in the action types.|
| `actions`    | Names of the action creators you need.                                                       |
| `initial`    | Initial data of the controller.                                                              |
| `subscriber` | Root saga of the controller. Here you subscribe on your actions.                             |

```js
import { create } from 'redux-saga-controller';
import { takeEvery, put, call } from 'redux-saga/effects';

export const controller = create({
  // NOTE Prefix should be unique for each controller
  prefix: 'user',
  // NOTE Types for which action creators will be generated
  actions: ['initialize', 'getSelf'],
  // NOTE Initial data for your redux state
  initial: {
    initialized: false,
    disabled: false,
    data: {
      name: 'John',
      age: 30,
    }
  },
  // NOTE root subscriber of controller
  subscriber: function * () {
    yield takeEvery(controller.action.initialize.TYPE, initializeSaga);
    yield takeEvery(controller.action.getSelf.TYPE, getSelfSaga);
  },
});

function * initializeSaga ({ type, payload }) {
  console.log(`%c ${type} `, 'color: #FF6766; font-weight: bolder; font-size: 12px;'
      , '\n payload:', payload
  );
  // NOTE each time bring to initial state
  yield put(controller.action.clearCtrl());
  // NOTE prepare view data
  ...
  // NOTE unblock view when will be done all preparations
  yield put(controller.action.updateCtrl({ initialized: true }));
}
function * getSelfSaga ({ type, payload }) {
  console.log(`%c ${type} `, 'color: #FF6766; font-weight: bolder; font-size: 12px;'
      , '\n payload:', payload
  );
  yield put(controller.action.updateCtrl({ disabled: true }));
  const data = yield call(getDataFromAPI);
  yield put(controller.action.updateCtrl({ data, disabled: false }));
}
```

What you get from `create`:

- `controller.action.initialize` and `controller.action.getSelf` - action creators for the names you set. Each of them has a `TYPE` property to use in `takeEvery` and other effects. A value you pass to an action creator comes to the saga as `payload`.
- `controller.action.updateCtrl(data)` - merges `data` into the state of the controller. You do not write a reducer.
- `controller.action.clearCtrl()` - brings the state of the controller back to `initial`.
- `controller.select` - selector of the controller state, for `select` effect and `useSelector`.

:::tip

There is the same function with positional arguments, [`createController`](/docs/api-reference/controller/create-controller). Use the one you like more.

:::

## Step 3: Use it inside your React Components

`useController` connects the controller while the component is mounted and returns its data and actions.

```jsx
import React, { memo, useEffect } from 'react';
import { controller } from './controller';
import { useController } from 'redux-saga-controller';

export const Example1 = memo(() => {
  // NOTE Preferred way
  const [
    { data, disabled, initialized },
    { initialize, getSelf }
  ] = useController(controller);

  useEffect(() => { initialize(); }, [initialize]);

  return !initialized ? null : <div>
    <h1>Hello {data.name}! Your age is {data.age}</h1>
    <button disabled={disabled} onClick={() => getSelf()}>Get Details</button>
  </div>;
});
```

The actions from the hook are already wrapped with `dispatch`, so you call `initialize()` and not `dispatch(initialize())`.

What happens when a user clicks the button:

```mermaid
sequenceDiagram
  participant C as Example1
  participant S as getSelfSaga
  participant R as Redux state
  C->>S: getSelf()
  S->>R: updateCtrl({ disabled: true })
  R-->>C: render, the button is disabled
  S->>S: call(getDataFromAPI)
  S->>R: updateCtrl({ data, disabled: false })
  R-->>C: render, new data, the button is enabled
```

That is all. When `Example1` appears on a page, the saga of the controller starts and `initialize` is handled by `initializeSaga`. When `Example1` disappears, the saga is cancelled and the data is removed from the redux state.

## React hooks

```js
// useController - to use your controller and you will get all data you need
const [reducer, actions, isControllerSubscribed] = useController(controller);

// To get separately you can use next hooks
const reducer = useControllerData(controller);
const actions = useControllerActions(controller);
const isControllerConnected = useControllerSubscribe(controller);
```

Which hook to take:

| I want to                                                        | Hook                                                           |
|:-----------------------------------------------------------------|:---------------------------------------------------------------|
| Connect a controller and use its data and actions                | [`useController`](/docs/hooks/use-controller)                  |
| Read the data in another component                               | [`useControllerData`](/docs/hooks/use-controller-data)         |
| Fire the actions from another component                          | [`useControllerActions`](/docs/hooks/use-controller-actions)   |
| Connect a controller in a component which does not need the data | [`useControllerSubscribe`](/docs/hooks/use-controller-subscribe)|

```mermaid
flowchart TD
  Q1{"Is the controller already connected<br/>by another mounted component?"}
  Q2{"Does this component need<br/>the data or the actions?"}
  Q3{"What does this component need?"}
  Q1 -- No --> Q2
  Q1 -- Yes --> Q3
  Q2 -- Yes --> A["useController"]
  Q2 -- No --> B["useControllerSubscribe"]
  Q3 -- Data --> D["useControllerData"]
  Q3 -- Actions --> E["useControllerActions"]
```

Connect each controller in one place, with `useController` or `useControllerSubscribe`. The other two hooks only read, they do not start the saga.

## TypeScript

The package is written in TypeScript. To get typed data and typed payloads describe two interfaces and pass them to the `Controller` type:

```ts
import { Controller, ActionCreators, ActionCreator, create } from 'redux-saga-controller';

interface IInitial {
  initialized: boolean;
  disabled: boolean;
  data: { name: string; age: number; };
}
// You should add interface for actions its only one way to define payload annotation
interface IActions extends ActionCreators<IInitial> {
  initialize: ActionCreator<undefined>;
  getSelf: ActionCreator<undefined>;
}

export const controller:Controller<IActions, IInitial> = create({
  // ... the same options as in Step 2
});
```

The complete typed version is in the [TypeScript example](/docs/app-example/app-example-ts).

## What's next

- [How it works](/docs/Introductions/how-it-works) - life of a controller and common mistakes.
- [Recipes](/docs/recipes/loading-and-errors) - loading, errors, search, forms and other usual tasks.
- [Controller data](/docs/api-reference/controller-data/data) - all options of `create`.
