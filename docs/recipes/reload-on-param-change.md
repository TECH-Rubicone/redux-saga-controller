---
sidebar_position: 2
---

# Reload when a parameter changes

**Task:** a page shows a user by `id` from the URL. When the `id` changes, the page should load another user and should not show the previous one for a moment.

The component stays mounted when only the `id` changes, so the controller keeps the old data. Clear it by hand before the new request.

#### controller.js

```js
import { create } from 'redux-saga-controller';
import { takeLatest, put, call } from 'redux-saga/effects';

export const controller = create({
  prefix: 'user-page',
  actions: ['initialize'],
  initial: {
    initialized: false,
    data: null,
  },
  subscriber: function * () {
    // NOTE "takeLatest" cancels the previous request if the id was changed quickly
    yield takeLatest(controller.action.initialize.TYPE, initializeSaga);
  },
});

function * initializeSaga ({ payload }) {
  // NOTE bring the reducer to the initial state before the initialization starts
  yield put(controller.action.clearCtrl());
  const data = yield call(getUser, payload.id);
  yield put(controller.action.updateCtrl({ data, initialized: true }));
}
```

#### UserPage.jsx

```jsx
import React, { useEffect } from 'react';
import { controller } from './controller';
import { useController } from 'redux-saga-controller';

export function UserPage ({ id }) {
  const [{ data, initialized }, { initialize }] = useController(controller);

  // NOTE runs on mount and each time the id is changed
  useEffect(() => { initialize({ id }); }, [initialize, id]);

  return initialized ? <h1>{data.name}</h1> : <p>Loading...</p>;
}
```

```mermaid
sequenceDiagram
  participant C as UserPage
  participant S as initializeSaga
  participant R as Redux state
  C->>S: initialize({ id: 1 })
  S->>R: clearCtrl()
  S->>R: updateCtrl({ data: user 1, initialized: true })
  Note over C: the id in the URL becomes 2
  C->>S: initialize({ id: 2 })
  S->>R: clearCtrl()
  R-->>C: initialized is false, the loader is shown
  S->>R: updateCtrl({ data: user 2, initialized: true })
```
