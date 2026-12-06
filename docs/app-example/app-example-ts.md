---
sidebar_position: 0
---

# TypeScript

:::info

For more information about **controller data** check [`here`](/docs/api-reference/controller-data/data).

:::

The source is in the [`app-example-ts`](https://github.com/TECH-Rubicone/redux-saga-controller/tree/master/app-example-ts) folder of the repository. It shows two controllers:

- `user` is connected by `App`, other components read its data and fire its actions, see [Share a controller between components](/docs/recipes/share-between-components);
- `search` is a [search as you type](/docs/recipes/search-as-you-type) with [loading and errors](/docs/recipes/loading-and-errors), it also reads [data of another controller](/docs/recipes/use-another-controller).

<iframe width="100%" height="500" src="https://codesandbox.io/embed/app-example-ts-tyvv5?fontsize=14&hidenavigation=1&theme=dark&view=editor"
title="app-example-ts"
allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; hid; microphone; midi; payment; usb; xr-spatial-tracking"
sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"></iframe>

#### controllers/user.ts

```ts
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
```

#### controllers/search.ts

```ts
import { takeLatest, put, select, delay, call } from 'redux-saga/effects';
import { Controller, ActionCreators, ActionCreator, Action, create } from 'redux-saga-controller';

import { controller as user, IInitial as IUser } from './user';

interface ISearch {
  query: string;
  loading: boolean;
  error: string | null;
  list: string[];
}
interface SearchPayload {
  query: string;
}
interface IActions extends ActionCreators<ISearch> {
  search: ActionCreator<SearchPayload>;
}

export const controller:Controller<IActions, ISearch> = create({
  prefix: 'search',
  actions: ['search'],
  initial: {
    query: '',
    loading: false,
    error: null,
    list: [],
  },
  subscriber: function * () {
    // NOTE each new action cancels the saga of the previous one
    yield takeLatest(controller.action.search.TYPE, searchSaga);
  },
});

const NAMES = ['John', 'Joanna', 'Jack', 'Mary', 'Mark'];
// NOTE emulate request, the query "fail" emulates an error of the server
function findUsers (query: string): string[] {
  if (query === 'fail') { throw new Error('Request failed, type something else'); }
  return NAMES.filter(name => name.toLowerCase().includes(query.toLowerCase()));
}

function * searchSaga ({ payload } : Action<SearchPayload>) {
  // NOTE the input shows the value immediately, previous error is hidden
  yield put(controller.action.updateCtrl({ query: payload.query, loading: true, error: null }));
  // NOTE wait until the user stops typing, the next letter cancels this saga here
  yield delay(500);
  try {
    const list: string[] = yield call(findUsers, payload.query);
    // NOTE data of another controller, it has the name "John" after the "GET" button
    const { data }: IUser = yield select(user.select);
    yield put(controller.action.updateCtrl({
      list: list.map(name => name === data?.name ? `${name} (you)` : name),
      loading: false,
    }));
  } catch (error) {
    yield put(controller.action.updateCtrl({ error: (error as Error).message, loading: false }));
  }
}
```

#### index.tsx

```tsx
import { Provider } from 'react-redux';
import ReactDOM from 'react-dom/client';
import { useController, useControllerData, useControllerActions } from 'redux-saga-controller';
import React, { useCallback, useEffect } from 'react';

import './index.css';
import store from './store';
import logo from './logo.svg';
import { controller } from './controllers/user';
import { controller as searchController } from './controllers/search';

// NOTE only reads, the controller is connected by "App"
function UserData() {
  const { data } = useControllerData(controller);
  return <p> { JSON.stringify(data) } </p>;
}

// NOTE only reads and fires actions, the controller is connected by "App"
function GetButton() {
  const { disabled } = useControllerData(controller);
  const { getSelf } = useControllerActions(controller);
  const handleGetData = useCallback(() => getSelf({ id: 1 }), [getSelf]);
  return <button className="btn" disabled={disabled} onClick={handleGetData}>
    { disabled ? <img src={logo} className="logo" alt="logo" /> : <span> GET </span> }
  </button>;
}

// NOTE the second controller, it lives only while this component is mounted
function Search() {
  const [{ query, loading, error, list }, { search }] = useController(searchController);
  return <>
    <h2> SEARCH </h2>
    <input value={query} placeholder="jo, ma or fail" onChange={event => search({ query: event.target.value })} />
    <p> { loading ? 'Searching...' : error || list.join(', ') || 'Nothing' } </p>
  </>;
}

function App() {
  const [{ initialized }, { initialize }] = useController(controller);

  useEffect(() => { initialize({ some: 'probably route data for initialization'}) }, [initialize]);

  return <div className="container">
    { !initialized ? <img src={logo} className="logo" alt="logo" /> : <>
      <h2> DATA </h2>
      <UserData />
      <GetButton />
      <Search />
    </> }
  </div>;
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
      <Provider store={store}>
          <App />
      </Provider>
  </React.StrictMode>
);
```

#### store.ts

```ts
import { fork } from 'redux-saga/effects';
import createSagaMiddleware from 'redux-saga';
import { createStore, applyMiddleware, combineReducers, compose, Middleware } from 'redux';
import { reducer as controllerReducer, sagas as controllerSagas, path } from 'redux-saga-controller';

const saga = createSagaMiddleware();
const logger: Middleware = store => next => action => {
  const result = next(action);
  console.log('%c ACTION ', 'color: #FFF; background: #764ABC; font-weight: bolder;', action, '\n state:', store.getState());
  return result;
};
export const middleware = compose(applyMiddleware(logger, saga));

export const reducers = combineReducers({
  [path]: controllerReducer,
  anyOtherReducer: () => ({}),
});
const store = createStore(reducers, middleware);

saga.run(function * () {
  yield fork(controllerSagas);
});

export default store;
```
