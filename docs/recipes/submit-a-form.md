---
sidebar_position: 4
---

# Submit a form

**Task:** send form values, block the button while the request is in progress, show an error from the server and react in the component when the form was saved.

#### controller.js

```js
import { create } from 'redux-saga-controller';
import { takeEvery, put, call } from 'redux-saga/effects';

export const controller = create({
  prefix: 'profile-form',
  actions: ['submit'],
  initial: {
    disabled: false,
    error: null,
    saved: false,
  },
  subscriber: function * () {
    yield takeEvery(controller.action.submit.TYPE, submitSaga);
  },
});

function * submitSaga ({ payload }) {
  yield put(controller.action.updateCtrl({ disabled: true, error: null, saved: false }));
  try {
    yield call(saveProfile, payload);
    yield put(controller.action.updateCtrl({ disabled: false, saved: true }));
  } catch (error) {
    yield put(controller.action.updateCtrl({ disabled: false, error: error.message }));
  }
}
```

#### ProfileForm.jsx

```jsx
import React, { useCallback, useState } from 'react';
import { controller } from './controller';
import { useController } from 'redux-saga-controller';

export function ProfileForm () {
  const [name, setName] = useState('');
  const [{ disabled, error, saved }, { submit }] = useController(controller);

  const handleSubmit = useCallback(event => {
    event.preventDefault();
    // NOTE the object comes to the saga as "payload"
    submit({ name });
  }, [submit, name]);

  return <form onSubmit={handleSubmit}>
    <input value={name} onChange={event => setName(event.target.value)} />
    <button type="submit" disabled={disabled}>Save</button>
    { error && <p>{error}</p> }
    { saved && <p>Saved!</p> }
  </form>;
}
```

## Where to keep the values of inputs

Keep in the controller the things a saga needs or produces: flags, errors, data from the server. Values of inputs may stay in the component, as `name` here, or in your form library. Pass them to the saga as the payload of the action.
