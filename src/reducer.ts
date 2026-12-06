
import type { Reducer, UnknownAction } from 'redux';

import { PATH, ERROR, isPlainObject } from './constant';
import { createCSDAction, removeCSDAction, clearCSDAction, updateCSDAction, updateCSDMetaAction } from './actions';

export const path = PATH.REDUCER;

type CtrlMeta = { connected?: boolean; };
type Meta = { [ctrl: string]: CtrlMeta; };
export type Selector<Initial> = { (state: GlobalState): Initial };
export type State = { [ctrl: string]: Record<string, unknown>; } & { [PATH.META]: Meta; }
type GlobalState = { [reducer: string]: unknown; } & { [PATH.REDUCER]: State; }

// SELECTOR
const select = (state: GlobalState): State => state[PATH.REDUCER] || {};
const selectMeta = (state: GlobalState): Meta => select(state)[PATH.META] || {};
// NOTE said only once, the selector runs on each change of the state
let isReducerChecked = false;
export const createSelectorIsConnected = (id: string) => (
  state: GlobalState
): boolean => {
  if (!isReducerChecked) {
    isReducerChecked = true;
    // NOTE no throwing error to avoid breakdown
    if (!state[PATH.REDUCER]) { console.error(new Error(ERROR.REDUCER_NOT_CONNECTED())); }
  }
  return Boolean(selectMeta(state)?.[id]?.connected);
};
export function createSelectorActualCSD<Initial> (id: string, initial: Initial) {
  // NOTE keep the last result, the same data gives the same object to avoid extra renders with "useSelector"
  let lastData: unknown;
  let lastResult: Initial | null = null;
  return (state: GlobalState): Initial => {
    const data = select(state)?.[id];
    if (!lastResult || data !== lastData) {
      lastData = data;
      lastResult = Object.assign({}, initial, data);
    }
    return lastResult;
  };
}
const initial = { [PATH.META]: {} };
export const reducer: Reducer<State> = (state: State = initial, action: UnknownAction) => {
  const { type } = action;
  // NOTE ability to apply very specific and bad things for example "HYDRATE"
  if (typeof extraHandlers[type] === 'function') {
    return extraHandlers[type](state, action);
  }
  // NOTE redux gives unknown action, check the shape of payload instead of a cast
  const payload = isPlainObject(action.payload) ? action.payload : {};
  // NOTE "id" is a required unique identifier for dynamic reducers
  const id = payload.id;
  // NOTE mostly impossible to simulate controller actions but just in case
  if (!id || typeof id !== 'string') { return state; }
  const data = isPlainObject(payload.data) ? payload.data : {};
  const ctrlData = state[id] || {};
  const meta = state[PATH.META] || {};
  const ctrlMeta = meta[id] || {};

  // id && console.log(`${type} =>  ${id}`
  //   // , '\n state:', JSON.stringify(state, null, 4)
  //   , '\n ctrlData:', ctrlData
  //   , '\n data:', data
  //   , '\n ctrlMeta:', ctrlMeta
  // );

  // NOTE "updateCtrl" and "clearCtrl" have the id of controller at the end of type
  const baseType = type.endsWith(`/${id}`) ? type.slice(0, -id.length - 1) : type;

  switch (baseType) {
    default: return state;
    case removeCSDAction.TYPE: {
      // NOTE remove dynamic reducer and its meta information
      const next: State = { ...state, [PATH.META]: { ...meta } };
      delete next[id];
      delete next[PATH.META][id];
      return next;
    }
    case clearCSDAction.TYPE:
      // NOTE bring dynamic reducer to initial state, a controller which is not connected has nothing to clear
      return state[id] ? { ...state, [id]: { ...data } } : state;
    case createCSDAction.TYPE:
      // NOTE create dynamic reducer with initial state, but inherit old state if it was
      return { ...state, [id]: { ...data, ...ctrlData }, [PATH.META]: { ...meta, [id]: {} } };
    case updateCSDAction.TYPE:
      // NOTE most used action for dynamic reducers, it should not create data of a controller which is not connected
      return state[id] ? { ...state, [id]: { ...ctrlData, ...data } } : state;
    case updateCSDMetaAction.TYPE:
      // NOTE internal controller information
      return { ...state, [PATH.META]: { ...meta, [id]: { ...ctrlMeta, ...data } } };
  }
};

// NOTE specific thing to handle HYDRATE action or similar for all controllers
type ExtraHandler = { (state: State, action: UnknownAction): State }
type ExtraHandlers = { [key: string]: ExtraHandler; }
// NOTE without prototype, an action type like "toString" should not find a method of object
const extraHandlers: ExtraHandlers = Object.create(null);
export const extraReducers = (handlers: ExtraHandlers) => {
  if (!isPlainObject(handlers)) {
    throw new Error(ERROR.EXTRA_REDUCER_VALIDATION());
  }
  for (const name in handlers) {
    if (typeof handlers[name] !== 'function') {
      throw new Error(ERROR.EXTRA_REDUCER_VALIDATION());
    }
  }
  Object.assign(extraHandlers, handlers);
};
