
import createSagaMiddleware from 'redux-saga';
import { testSaga } from 'redux-saga-test-plan';
import { configureStore } from '@reduxjs/toolkit';
import { createMockTask } from '@redux-saga/testing-utils';

import { SECRET } from '../src/constant';
import { Controller, ActionCreator, prepareController, reducer, path } from '../src';
import { sagas, subscribeSaga, unsubscribeSaga, Tasks } from '../src/saga';
import { serializableCheck } from './test.mock';
import { createSelectorIsConnected } from '../src/reducer';
import { take, put, takeEvery } from 'redux-saga/effects';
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

      .takeEvery(subscribeAction.TYPE, subscribeSaga, new Map())
      .next()

      .takeEvery(unsubscribeAction.TYPE, unsubscribeSaga, new Map())
      .next()

      .isDone();
  });

  it('should SUBSCRIBE controller', () => {
    const channel = createMockTask();
    const tasks: Tasks = new Map();
    testSaga(subscribeSaga, tasks, subscribeAction(ctrl))
      .next()

      .spawn(ctrl[SECRET].subscriber)
      .next(channel)

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: true } }))
      .next()

      .join(channel)
      .next()

      .isDone();
    expect(tasks.get(ctrl)).toBe(channel);
  });

  it('should mark controller as not connected after an error of a subscriber', () => {
    const channel = createMockTask();
    const tasks: Tasks = new Map();
    testSaga(subscribeSaga, tasks, subscribeAction(ctrl))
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
    expect(tasks.has(ctrl)).toBe(false);
  });

  it('should warn SUBSCRIBE controller more than once', () => {
    // NOTE let's assume the channel is there, it means it was subscribed before
    const tasks: Tasks = new Map([[ctrl, createMockTask()]]);
    const channel = createMockTask();
    const error = jest.spyOn(console, 'error').mockImplementation(() => void(0));
    // NOTE due to problems with throwing sagas within "redux-saga-test-plan"
    testSaga(subscribeSaga, tasks, subscribeAction(ctrl))
      .next()

      .call(unsubscribeSaga, tasks, unsubscribeAction(ctrl))
      .next()

      .spawn(ctrl[SECRET].subscriber)
      .next(channel)

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: true } }))
      .next()

      .join(channel)
      .next()

      .isDone();
    // NOTE only the duplicate of subscription, the controller is not compared with itself by prefix
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0][0])).toContain('Duplicate of controller subscription');
    error.mockRestore();
  });

  it('should keep own subscriber of one controller for each store', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => void(0));
    const handled: string[] = [];
    const shared = prepareController({}, function * () {
      yield takeEvery('ping', function * ({ from }: { type: string, from: string }) { handled.push(from); });
    }, {}, 'shared');
    const createStore = () => {
      const saga = createSagaMiddleware();
      const store = configureStore({
        reducer: { [path]: reducer },
        middleware: getDefaultMiddleware => getDefaultMiddleware({ serializableCheck }).concat(saga),
      });
      saga.run(sagas);
      return store;
    };
    const first = createStore();
    const second = createStore();

    first.dispatch(subscribeAction(shared));
    second.dispatch(subscribeAction(shared));
    // NOTE it is not a duplicate, the stores are different
    expect(error).not.toHaveBeenCalled();

    first.dispatch(unsubscribeAction(shared));
    first.dispatch({ type: 'ping', from: 'first' });
    second.dispatch({ type: 'ping', from: 'second' });
    // NOTE the subscriber of the second store is still alive
    expect(handled).toEqual(['second']);
    expect(createSelectorIsConnected(shared.id)(first.getState())).toBe(false);
    expect(createSelectorIsConnected(shared.id)(second.getState())).toBe(true);
    error.mockRestore();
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
    // NOTE let's assume the channel is there
    const channel = createMockTask();
    const tasks: Tasks = new Map([[ctrl, channel]]);
    testSaga(unsubscribeSaga, tasks, unsubscribeAction(ctrl))
      .next()

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: false } }))
      .next()

      .cancel(channel)
      .next()

      .isDone();
  });

  it('should prevent "cancel" on UNSUBSCRIBE controller to avoid killing main process', () => {
    testSaga(unsubscribeSaga, new Map(), unsubscribeAction(ctrl))
      .next()

      .put(updateCSDMetaAction({ id: ctrl.id, data: { connected: false } }))
      .next()

      .isDone();
  });

});
