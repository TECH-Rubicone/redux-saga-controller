
import { Action } from 'redux';
import { takeEvery, put, select, delay } from 'redux-saga/effects';
import { Controller, ActionCreators, ActionCreator, create } from 'redux-saga-controller';

interface Act<Payload> extends Action {
  payload: Payload
}

type UserData = {
  name: string;
  age: number;
  [key: string]: unknown
}
export interface IInitial {
  initialized: boolean;
  disabled: boolean;
  data: UserData | null
}
interface InitializePayload {
  some: string;
}
type GetSelfPayload = { id: string | number };
interface IActions extends ActionCreators<IInitial> {
  initialize: ActionCreator<InitializePayload>;
  getSelf: ActionCreator<GetSelfPayload>;
}

export const controller:Controller<IActions, IInitial> = create({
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

function * initializeSaga ({ type, payload } : Act<InitializePayload>) {
  yield put(controller.action.clearCtrl());
  const { initialized }: IInitial = yield select(controller.select);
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

function * getSelfSaga ({ type, payload } : Act<GetSelfPayload>) {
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
