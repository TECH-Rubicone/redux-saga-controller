---
sidebar_position: 1
---

# Loading and errors

**Task:** load data, show a loader while the request is in progress and a message if it failed.

Keep three fields in the controller: the data, the flag of loading and the error.

```mermaid
flowchart LR
  I(["Idle"]) -->|"load()"| L(["Loading"])
  L -->|data received| S(["Success"])
  L -->|request failed| F(["Failed"])
  F -->|"load()"| L
  S -->|"load()"| L
```

#### controller.js

```js
import { create } from 'redux-saga-controller';
import { takeEvery, put, call } from 'redux-saga/effects';

export const controller = create({
  prefix: 'user',
  actions: ['load'],
  initial: {
    loading: false,
    error: null,
    data: null,
  },
  subscriber: function * () {
    yield takeEvery(controller.action.load.TYPE, loadSaga);
  },
});

function * loadSaga ({ payload }) {
  // NOTE hide previous error and show the loader
  yield put(controller.action.updateCtrl({ loading: true, error: null }));
  try {
    const data = yield call(getUser, payload.id);
    yield put(controller.action.updateCtrl({ data, loading: false }));
  } catch (error) {
    yield put(controller.action.updateCtrl({ error: error.message, loading: false }));
  }
}
```

#### User.jsx

```jsx
import React, { useEffect } from 'react';
import { controller } from './controller';
import { useController } from 'redux-saga-controller';

export function User ({ id }) {
  const [{ data, loading, error }, { load }] = useController(controller);

  useEffect(() => { load({ id }); }, [load, id]);

  if (loading) { return <p>Loading...</p>; }
  if (error) { return <p>{error} <button onClick={() => load({ id })}>Try again</button></p>; }
  return data ? <h1>{data.name}</h1> : null;
}
```

## Why not `finally`

It is tempting to hide the loader in `finally`. Do not update the controller there without a check.

A saga can be cancelled during the request, for example by `takeLatest` when a new action comes. `finally` of the cancelled saga still runs, and `updateCtrl` there will hide the loader of the new request.

On unmount it does no harm: the saga is stopped first and the data of the controller is removed after it.

If you need `finally`, check the cancellation first:

```js
import { cancelled } from 'redux-saga/effects';

function * loadSaga ({ payload }) {
  try {
    // ...
  } finally {
    if (!(yield cancelled())) {
      yield put(controller.action.updateCtrl({ loading: false }));
    }
  }
}
```
