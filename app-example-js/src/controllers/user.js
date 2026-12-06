
import { takeEvery, put, select, delay } from 'redux-saga/effects';

import { create } from 'redux-saga-controller';

export const controller = create({
  prefix: 'user',
  actions: ['initialize', 'getSelf'],
  initial: {
    initialized: false,
    disabled: true,
    data: null
  },
  subscriber: function * () {
    yield takeEvery(controller.action.initialize.TYPE, initializeSaga);
    yield takeEvery(controller.action.getSelf.TYPE, getSelfSaga);
  },
});

function * initializeSaga ({ type, payload }) {
  yield put(controller.action.clearCtrl());
  const { initialized } = yield select(controller.select);
  console.log(`%c ${type} `, 'color: #FF6766; font-weight: bolder; font-size: 12px;'
    , '\n assume it is the initial request ;):', payload
    , '\n initialized:', initialized
  );
  yield delay(3e3);
  const data = {
    age: 30,
    name: '',
    the: 'initial',
    request: 'data',
  };
  yield put(controller.action.updateCtrl({ data }));
  yield delay(3e3);
  yield put(controller.action.updateCtrl({ initialized: true, disabled: false }));
}

function * getSelfSaga ({ type, payload }) {
  yield put(controller.action.updateCtrl({ disabled: true }));
  console.log(`%c ${type} `, 'color: #FF6766; font-weight: bolder; font-size: 12px;'
    , '\n assume it is the getSelf request ;):', payload
  );
  yield delay(3e3);
  const data = {
    id: payload.id,
    name: 'John',
    age: 30,
  };
  yield put(controller.action.updateCtrl({ data, disabled: false }));
}
