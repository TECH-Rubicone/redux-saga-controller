---
sidebar_position: 2
---

# How it works

This page explains what the package does for you, so you could predict its behavior.

## Where the data lives

All controllers keep their data inside one reducer of the package. In the redux state it looks like this:

```js
{
  // NOTE the key is "path" from 'redux-saga-controller'
  controller: {
    // NOTE one key for each connected controller: "<prefix>-state"
    'user-state': { initialized: true, disabled: false, data: { name: 'John', age: 30 } },
    // NOTE internal information of the package
    '@meta': { 'user-state': { connected: true } },
  },
  // NOTE whatever what you may need
  ...
}
```

You never read this structure by hand. Use `controller.select` or the hooks.

## Life of a controller

A controller is alive while the component which called `useController` (or `useControllerSubscribe`) is mounted.

```mermaid
flowchart LR
  N(["Not connected"]) -->|component is mounted| C(["Connected"])
  C -->|updateCtrl / clearCtrl| C
  C -->|component is unmounted| N
```

While a controller is not connected, `controller.select` and `useControllerData` return the `initial` data.

The whole life step by step:

```mermaid
sequenceDiagram
  participant C as Component
  participant H as useController
  participant R as Redux state
  participant S as Saga of the controller
  C->>H: mount
  H->>R: create the data from initial
  H->>S: start subscriber
  S-->>H: connected
  H-->>C: data, actions, true
  C->>S: initialize()
  S->>R: updateCtrl(data)
  R-->>C: new data, render
  C->>H: unmount
  H->>R: remove the data
  H->>S: cancel
```

**When the component is mounted:**

1. The data of the controller appears in the redux state with the `initial` values.
2. The `subscriber` saga of the controller starts.
3. The third value of `useController` becomes `true`.

**While the component is mounted:**

- Your action creators send actions, your sagas handle them.
- `updateCtrl(data)` merges `data` into the state of the controller.
- `clearCtrl()` brings the state back to `initial`.

**When the component is unmounted:**

1. The data of the controller is removed from the redux state.
2. The `subscriber` saga is cancelled, together with all sagas it started.

So each time a user comes to a page, the controller of the page starts from `initial`.

## The actions

For each name in `actions` you get an action creator.

```js
const controller = create({
  prefix: 'user',
  actions: ['getSelf'],
  // ...
});

controller.action.getSelf({ id: 1 });
// { type: '@user-state/getSelf', payload: { id: 1 } }

controller.action.getSelf.TYPE;
// '@user-state/getSelf'
```

Inside sagas use `put` with the action creators of the controller. Inside components use the actions from the hooks, they are already wrapped with `dispatch`.

```js
// NOTE inside a saga
yield put(controller.action.updateCtrl({ disabled: true }));

// NOTE inside a component
const [state, { updateCtrl }] = useController(controller);
updateCtrl({ disabled: true });
```

## Common mistakes

### Nothing happens when I fire an action

Check the store setup from [Getting Started](/docs/Introductions/getting-started):

- the `reducer` of the package is connected under the key `path`, otherwise the console has an error `"reducer" is not found in the redux state`;
- the `sagas` of the package are run by the saga middleware, otherwise the console has an error `"sagas" are not run by the saga middleware`;
- the action is listed in `subscriber` with `takeEvery` or another effect.

### The action is fired before the controller is connected

React runs effects of child components before effects of their parent. If a child fires an action in `useEffect`, and the parent connects the controller, the saga is not started yet and the action is lost.

```mermaid
sequenceDiagram
  participant Ch as Effect of the child
  participant P as Effect of the parent
  participant S as Saga of the controller
  Note over Ch,P: React runs effects of a child first
  Ch->>S: initialize()
  Note over S: is not started yet, the action is lost
  P->>S: useController starts subscriber
```

Fire the first action in the same component which calls `useController`, or wait for the third value of the hook:

```jsx
const [state, actions, isControllerConnected] = useController(controller);

return isControllerConnected ? <Child /> : null;
```

### Two controllers show the same data

Each controller needs its own `prefix`. Two controllers with the same `prefix` share the data and the action types. A controller without a `prefix` gets a generated unique one. See [Controller data](/docs/api-reference/controller-data/data).

### The saga of the controller throws an error

An error which is not caught inside the `subscriber` stops the saga of this controller only, other controllers keep working. The error is reported by the saga middleware, and `isControllerConnected` becomes `false`. The controller starts again when its component is mounted again. Catch errors inside the saga, see [Loading and errors](/docs/recipes/loading-and-errors).

### The same controller is connected twice

One controller can be connected only in one place at the same time. If two mounted components call `useController` with the same controller, you will see an error in the console, and the data will be removed and the saga stopped when the first of them is unmounted.

```mermaid
flowchart TB
  Page["UserPage<br/>useController"] --> Header["UserHeader<br/>useControllerData"]
  Page --> Toolbar["UserToolbar<br/>useControllerActions"]
```

Connect the controller in one component. In the other components use [`useControllerData`](/docs/hooks/use-controller-data) and [`useControllerActions`](/docs/hooks/use-controller-actions).

### The data is empty after I come back to a page

It is expected. The data is removed when the component is unmounted. If the data should live longer, connect the controller in a component which stays mounted, for example in a layout, and read it on pages with `useControllerData`.

### `updateCtrl` removed a part of my data

`updateCtrl` merges only the first level of the state. A nested object is replaced, not merged.

```js
// NOTE state: { data: { name: 'John', age: 30 } }
yield put(controller.action.updateCtrl({ data: { age: 31 } }));
// NOTE state: { data: { age: 31 } } the "name" is lost

// NOTE take the actual data first
const { data } = yield select(controller.select);
yield put(controller.action.updateCtrl({ data: { ...data, age: 31 } }));
```
