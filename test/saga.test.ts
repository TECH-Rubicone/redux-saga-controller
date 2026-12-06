
import createSagaMiddleware from 'redux-saga';
import { testSaga } from 'redux-saga-test-plan';
import { configureStore } from '@reduxjs/toolkit';
import { createMockTask } from '@redux-saga/testing-utils';

import { SECRET } from '../src/constant';
import { Controller, ActionCreator, prepareController, reducer, path } from '../src';
import { sagas, subscribeSaga, unsubscribeSaga } from '../src/saga';
import { serializableCheck } from './test.mock';
import { createSelectorIsConnected } from '../src/reducer';
import { take, put } from 'redux-saga/effects';
import { subscribeAction, unsubscribeAction, updateCSDMetaAction, createCSDAction, removeCSDAction } from '../src/actions';

// configure
const ctrl: Controller<Record<string, ActionCreator<unknown>>> = prepareController(
  { test: 'jest-test-reducer-action' },
  function * subscriber () { /* NOTE do nothing */ },
  { test: true },
);

describe('Controller subscription', () => {

  it('initialize "saga"', () => {
    testSaga(sagas)
      .next()

      .takeEvery(subscribeAction.TYPE, subscribeSaga)
      .next()

      .takeEvery(unsubscribeAction.TYPE, unsubscribeSaga)
      .next()

      .isDone();
  });

  it('should SUBSCRIBE controller', () => {
    const channel = createMockTask();
    testSaga(subscribeSaga, subscribeAction(ctrl))
      .next()

      .spawn(ctrl[SECRET].subscriber)
      .next(channel)

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: true } }))
      .next()

      .join(channel)
      .next()

      .isDone();
  });

  it('should mark controller as not connected after an error of a subscriber', () => {
    const channel = createMockTask();
    // NOTE the previous test left its channel on the controller
    ctrl[SECRET].channel = void(0);
    testSaga(subscribeSaga, subscribeAction(ctrl))
      .next()

      .spawn(ctrl[SECRET].subscriber)
      .next(channel)

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: true } }))
      .next()

      .join(channel)
      .throw(new Error('broken'))

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: false } }))
      .next()

      .isDone();
    expect(ctrl[SECRET].channel).toBeUndefined();
  });

  it('should warn SUBSCRIBE controller more then once', () => {
    // NOTE lets assume the channel there means was subscribed before
    ctrl[SECRET].channel = createMockTask();
    const channel = createMockTask();
    // NOTE due to problems with throwing sagas within "redux-saga-test-plan"
    testSaga(subscribeSaga, subscribeAction(ctrl))
      .next()

      .call(unsubscribeSaga, unsubscribeAction(ctrl))
      .next()

      .spawn(ctrl[SECRET].subscriber)
      .next(channel)

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: true } }))
      .next()

      .join(channel)
      .next()

      .isDone();
  });

  it('should keep subscriptions alive after an error of a subscriber', () => {
    const errors: Error[] = [];
    const saga = createSagaMiddleware({ onError: error => errors.push(error) });
    const store = configureStore({
      reducer: { [path]: reducer },
      middleware: getDefaultMiddleware => getDefaultMiddleware({ serializableCheck }).concat(saga),
    });
    saga.run(sagas);
    const broken = prepareController({}, function * () { throw new Error('broken'); }, {}, 'broken');
    let started = false;
    const healthy = prepareController({}, function * () { started = true; }, {}, 'healthy');

    // NOTE the broken controller should never look connected, even for a moment
    const seen: boolean[] = [];
    store.subscribe(() => seen.push(createSelectorIsConnected(broken.id)(store.getState())));

    store.dispatch(subscribeAction(broken));
    store.dispatch(subscribeAction(healthy));

    // NOTE the error is not lost, it is reported by saga middleware
    expect(errors).toEqual([new Error('broken')]);
    expect(started).toBe(true);
    expect(createSelectorIsConnected(broken.id)(store.getState())).toBe(false);
    expect(seen).not.toContain(true);
    expect(createSelectorIsConnected(healthy.id)(store.getState())).toBe(true);
  });

  it('should not leave data written by a cancelled subscriber', () => {
    const saga = createSagaMiddleware();
    const store = configureStore({
      reducer: { [path]: reducer },
      middleware: getDefaultMiddleware => getDefaultMiddleware({ serializableCheck }).concat(saga),
    });
    saga.run(sagas);
    const late: Controller<Record<string, ActionCreator<unknown>>, { loading: boolean }> = prepareController({}, function * () {
      try {
        yield take('never');
      } finally {
        yield put(late.action.updateCtrl({ loading: false }));
      }
    }, { loading: true }, 'late');
    // NOTE the same order as "useSubscribe" has on unmount
    store.dispatch(createCSDAction({ id: late.id, data: { loading: true } }));
    store.dispatch(subscribeAction(late));
    store.dispatch(unsubscribeAction(late));
    store.dispatch(removeCSDAction({ id: late.id }));

    expect(store.getState()[path]).not.toHaveProperty(late.id);
    expect(store.getState()[path]['@meta']).not.toHaveProperty(late.id);
  });

  it('should say about two controllers with the same prefix connected at the same time', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => void(0));
    const saga = createSagaMiddleware();
    const store = configureStore({
      reducer: { [path]: reducer },
      middleware: getDefaultMiddleware => getDefaultMiddleware({ serializableCheck }).concat(saga),
    });
    saga.run(sagas);
    const first = prepareController({}, function * () { yield take('never'); }, {}, 'same');
    const second = prepareController({}, function * () { yield take('never'); }, {}, 'same');

    // NOTE one by one is fine
    store.dispatch(subscribeAction(first));
    store.dispatch(unsubscribeAction(first));
    store.dispatch(subscribeAction(second));
    expect(error).not.toHaveBeenCalled();

    store.dispatch(subscribeAction(first));
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0][0])).toContain('Two controllers with the same prefix');

    store.dispatch(unsubscribeAction(first));
    store.dispatch(unsubscribeAction(second));
    error.mockRestore();
  });

  it('should UNSUBSCRIBE controller', () => {
    // NOTE lets assume the channel there
    const channel = ctrl[SECRET].channel = createMockTask();
    testSaga(unsubscribeSaga, unsubscribeAction(ctrl))
      .next()

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: false } }))
      .next()

      .cancel(channel)
      .next()

      .isDone();
  });

  it('should prevent "cancel" on UNSUBSCRIBE controller to avoid killing main process', () => {
    testSaga(unsubscribeSaga, unsubscribeAction(ctrl))
      .next()

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: false } }))
      .next()

      .isDone();
  });

});
