---
sidebar_position: 1
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# `updateCtrl`

:::info

This is an action creator which helps you to update the controller reducer.

:::

```js
controller.action.updateCtrl({ test: 'test' });
```

The action has its own `TYPE` for each controller and the payload `{ id, data }`, where `data` is your argument.

The action changes the state only while the controller is connected. For a controller which is not connected it does nothing.

```js
yield takeEvery(controller.action.updateCtrl.TYPE, function * ({ payload }) {
  // NOTE payload.id === controller.id, payload.data === { test: 'test' }
});
```

<Tabs defaultValue="ts">
<TabItem value="ts" label="TypeScript">

#### controller.ts

```ts
import { Action } from 'redux';
import { put } from 'redux-saga/effects';

// NOTE action shortcut
interface Act<Payload> extends Action {
  payload: Payload
}
// NOTE action payloads
interface InitializePayload {
  some: string;
}

function * initializeSaga ({ type, payload } : Act<InitializePayload>) {
  // highlight-next-line
  yield put(controller.action.updateCtrl({ test: 'test' }));
  // ...
}
```
#### index.tsx

```tsx {8}
import logo from './logo.svg';
import { controller } from './controller';
import React, { useCallback } from 'react';
import { useController } from 'redux-saga-controller';

function User () {
  const [{ disabled }, { updateCtrl }, isControllerSubscribed] = useController(controller);
  const handleUpdateData = useCallback(() => updateCtrl({ test: 'test' }), [updateCtrl]);

  return <button className="btn" disabled={disabled} onClick={handleUpdateData}>
    { disabled ? <img src={logo} className="logo" alt="logo" /> : <span> UPDATE </span> }
  </button>
}
```

</TabItem>
<TabItem value="js" label="JavaScript">

#### controller.js

```jsx {4}
import { put } from 'redux-saga/effects';

function * initializeSaga ({ type, payload }) {
  yield put(controller.action.updateCtrl({ test: 'test' }));
  // ...
}
```

#### index.js

```jsx {8}
import logo from './logo.svg';
import { controller } from './controller';
import React, { useCallback } from 'react';
import { useController } from 'redux-saga-controller';

function User () {
  const [{ disabled }, { updateCtrl }, isControllerSubscribed] = useController(controller);
  const handleUpdateData = useCallback(() => updateCtrl({ test: 'test' }), [updateCtrl]);

  return <button className="btn" disabled={disabled} onClick={handleUpdateData}>
    { disabled ? <img src={logo} className="logo" alt="logo" /> : <span> UPDATE </span> }
  </button>
}
```

</TabItem>
</Tabs>

