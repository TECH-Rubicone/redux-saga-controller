
import { Task } from 'redux-saga';
import { spawn, takeEvery, cancel, put, call, join } from 'redux-saga/effects';

import { ERROR, SECRET, forceCast } from './constant';
import { updateCSDMetaAction, subscribeAction, unsubscribeAction } from './actions';
import { Controller, getControllerSubscriber, getControllerChannel } from './prepare';

export function * subscribeSaga<Actions, Initial> ({
  payload: controller
}: { payload: Controller<Actions, Initial> }) {
  const id = controller.id;
  const subscriber = getControllerSubscriber(controller);
  if (getControllerChannel(controller)) {
    // NOTE no throwing error to avoid breakdown
    const error = new Error(ERROR.SAGA_SUBSCRIBE_DUPLICATION(id));
    console.error(error);
    // NOTE unsubscribe channel in order to store last of them
    yield call(unsubscribeSaga, unsubscribeAction(controller));
  }
  // NOTE detached, an error of one subscriber should not stop subscriptions of all controllers
  const channel: Task = yield spawn(subscriber);
  // NOTE subscriber is dead from the start, the error itself is already reported by saga middleware
  if (channel.error() !== void(0)) { return; }
  controller[SECRET].channel = channel;
  // NOTE store mark in to redux to provide correct watching of changes
  yield put(updateCSDMetaAction({ id, data: { connected: true } }));
  try {
    // NOTE wait for the end of subscriber, the cancel of channel on unsubscribe cancels this saga too
    yield join(channel);
  } catch {
    // NOTE subscriber is dead, the error itself is already reported by saga middleware
    if (getControllerChannel(controller) === channel) {
      controller[SECRET].channel = void(0);
      yield put(updateCSDMetaAction({ id, data: { connected: false } }));
    }
  }
}

export function * unsubscribeSaga<Actions, Initial> ({
  payload: controller
}: { payload: Controller<Actions, Initial> }) {
  const id = controller.id;
  // NOTE store mark in to redux to provide correct watching of changes
  yield put(updateCSDMetaAction({ id, data: { connected: false } }));
  // NOTE important thing to prevent cancellation of subscribers channel
  const channel = getControllerChannel(controller);
  // NOTE delete channel from controller
  controller[SECRET].channel = void(0);
  // NOTE unsubscribe channel
  if (channel) {
    yield cancel(channel);
  }
}

export type Subscriber = () => IterableIterator<unknown>;
// NOTE fix saga types overload fatal error
type SagaWatcher = (any: unknown) => unknown;
export function * sagas () {
  yield takeEvery(subscribeAction.TYPE, forceCast<SagaWatcher>(subscribeSaga));
  yield takeEvery(unsubscribeAction.TYPE, forceCast<SagaWatcher>(unsubscribeSaga));
}
