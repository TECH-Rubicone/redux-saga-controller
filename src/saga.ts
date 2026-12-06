
import type { Task } from 'redux-saga';
import { spawn, takeEvery, cancel, put, call, join } from 'redux-saga/effects';

import { ERROR, SECRET } from './constant';
import { type Action, updateCSDMetaAction, subscribeAction, unsubscribeAction } from './actions';
import { type Controller, getControllerSubscriber, getControllerChannel } from './prepare';

// NOTE connected controllers by id, to say about two controllers with the same prefix
const connected = new Map<string, unknown>();

export function * subscribeSaga<Actions, Initial> ({
  payload: controller
}: { payload: Controller<Actions, Initial> }) {
  const id = controller.id;
  // NOTE only at the same time, one by one they do no harm (for example a hot reload makes a new controller)
  if (connected.has(id) && connected.get(id) !== controller) {
    // NOTE no throwing error to avoid breakdown
    console.error(new Error(ERROR.SAGA_PREFIX_DUPLICATION(id)));
  }
  connected.set(id, controller);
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
  if (connected.get(id) === controller) { connected.delete(id); }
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
// NOTE to say about forgotten "sagas", it is known only within one loaded copy of the library
let isStarted = false;
export const isSagasStarted = (): boolean => isStarted;
export function * sagas () {
  isStarted = true;
  yield takeEvery<Action<Controller>>(subscribeAction.TYPE, subscribeSaga);
  yield takeEvery<Action<Controller>>(unsubscribeAction.TYPE, unsubscribeSaga);
}
