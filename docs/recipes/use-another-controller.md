---
sidebar_position: 7
---

# Use data of another controller

**Task:** a saga of one controller needs data of another one. For example a list of orders should be loaded for the current user.

Each controller has the `select` selector. Use it with the `select` effect in any saga.

```js
import { create } from 'redux-saga-controller';
import { takeEvery, put, call, select } from 'redux-saga/effects';
import { controller as currentUser } from './current-user-controller';

export const controller = create({
  prefix: 'orders',
  actions: ['load'],
  initial: { list: [] },
  subscriber: function * () {
    yield takeEvery(controller.action.load.TYPE, loadSaga);
  },
});

function * loadSaga () {
  // NOTE data of another controller
  const { data: user } = yield select(currentUser.select);
  const list = yield call(getOrders, user.id);
  yield put(controller.action.updateCtrl({ list }));
}
```

You can update another controller the same way, with its action creators:

```js
yield put(currentUser.action.updateCtrl({ ordersCount: list.length }));
```

:::warning

It works only while the other controller is connected. If it is not, `select` returns its `initial` data, and its own sagas do not handle the actions you fire.

Read data of a controller which is connected for sure, for example the one from [Keep data between pages](/docs/recipes/keep-data-between-pages).

:::
