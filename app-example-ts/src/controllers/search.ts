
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
