
import type { Task } from 'redux-saga';
import { spawn, takeEvery, cancel, put, call, join } from 'redux-saga/effects';

import { ERROR, SECRET } from './constant';
import { type Action, updateCSDMetaAction, subscribeAction, unsubscribeAction } from './actions';
import { type Controller, getControllerSubscriber, getControllerChannel } from './prepare';

// NOTE running subscribers of connected controllers, each run of "sagas" has its own, so each store has its own
export type Tasks = Map<{ id: string }, Task>;

export function * subscribeSaga<Actions, Initial> (tasks: Tasks, {
  payload: controller
}: Action<Controller<Actions, Initial>>) {
  const id = controller.id;
  const subscriber = getControllerSubscriber(controller);
  if (tasks.has(controller)) {
    // NOTE no throwing error to avoid breakdown
    const error = new Error(ERROR.SAGA_SUBSCRIBE_DUPLICATION(id));
    console.error(error);
    // NOTE unsubscribe channel in order to store last of them
    yield call(unsubscribeSaga, tasks, unsubscribeAction(controller));
  }
  // NOTE only at the same time, one by one they do no harm (for example a hot reload makes a new controller)
  for (const other of tasks.keys()) {
    if (other !== controller && other.id === id) {
      // NOTE no throwing error to avoid breakdown
      console.error(new Error(ERROR.SAGA_PREFIX_DUPLICATION(id)));
      break;
    }
  }
  // NOTE detached, an error of one subscriber should not stop subscriptions of all controllers
  const channel: Task = yield spawn(subscriber);
  // NOTE subscriber is dead from the start, the error itself is already reported by saga middleware
  if (channel.error() !== void(0)) { return; }
  tasks.set(controller, channel);
  // NOTE only for "getControllerChannel", it is the last started one
  controller[SECRET].channel = channel;
  // NOTE store mark in to redux to provide correct watching of changes
  yield put(updateCSDMetaAction({ id, data: { connected: true } }));
  try {
    // NOTE wait for the end of subscriber, the cancel of channel on unsubscribe cancels this saga too
    yield join(channel);
  } catch {
    // NOTE subscriber is dead, the error itself is already reported by saga middleware
    if (tasks.get(controller) === channel) {
      tasks.delete(controller);
      if (getControllerChannel(controller) === channel) { controller[SECRET].channel = void(0); }
      yield put(updateCSDMetaAction({ id, data: { connected: false } }));
    }
  }
}

export function * unsubscribeSaga<Actions, Initial> (tasks: Tasks, {
  payload: controller
}: Action<Controller<Actions, Initial>>) {
  const id = controller.id;
  // NOTE store mark in to redux to provide correct watching of changes
  yield put(updateCSDMetaAction({ id, data: { connected: false } }));
  // NOTE important thing to prevent cancellation of subscribers channel
  const channel = tasks.get(controller);
  // NOTE delete channel from controller
  tasks.delete(controller);
  if (getControllerChannel(controller) === channel) { controller[SECRET].channel = void(0); }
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
  const tasks: Tasks = new Map();
  yield takeEvery(subscribeAction.TYPE, subscribeSaga, tasks);
  yield takeEvery(unsubscribeAction.TYPE, unsubscribeSaga, tasks);
}
