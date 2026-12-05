---
sidebar_position: 3
---

# Search as you type

**Task:** send a request while a user types, but not on each letter, and never show a result of an old request.

`takeLatest` solves both. Each new action cancels the saga of the previous one, so the `delay` works as a debounce and an old request can not overwrite a new result.

#### controller.js

```js
import { create } from 'redux-saga-controller';
import { takeLatest, put, call, delay } from 'redux-saga/effects';

export const controller = create({
  prefix: 'user-search',
  actions: ['search'],
  initial: {
    query: '',
    loading: false,
    list: [],
  },
  subscriber: function * () {
    yield takeLatest(controller.action.search.TYPE, searchSaga);
  },
});

function * searchSaga ({ payload }) {
  // NOTE the input shows the value immediately
  yield put(controller.action.updateCtrl({ query: payload.query, loading: true }));
  // NOTE wait until the user stops typing, the next letter cancels this saga here
  yield delay(300);
  const list = yield call(findUsers, payload.query);
  yield put(controller.action.updateCtrl({ list, loading: false }));
}
```

#### UserSearch.jsx

```jsx
import React from 'react';
import { controller } from './controller';
import { useController } from 'redux-saga-controller';

export function UserSearch () {
  const [{ query, loading, list }, { search }] = useController(controller);

  return <div>
    <input value={query} onChange={event => search({ query: event.target.value })} />
    { loading ? <p>Searching...</p> : <ul>
      { list.map(user => <li key={user.id}>{user.name}</li>) }
    </ul> }
  </div>;
}
```

```mermaid
sequenceDiagram
  participant U as User
  participant S as searchSaga
  participant A as API
  U->>S: search "j"
  Note over S: delay 300ms
  U->>S: search "jo"
  Note over S: the first saga is cancelled, delay 300ms again
  S->>A: findUsers("jo")
  A-->>S: list
  Note over S: updateCtrl({ list })
```
