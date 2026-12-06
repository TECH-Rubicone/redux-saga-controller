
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
