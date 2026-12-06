
import type { UnknownAction } from 'redux';

import { PREFIX } from './constant';
import type { Controller } from './prepare';

export interface Action<Payload> extends UnknownAction{
  payload: Payload;
  type: string;
}
interface CtrlActionCreator<Payload> {
  (payload: Payload): Action<Payload>
  toString(): string;
  TYPE: string;
}

export function createAction<Payload> (type: string): CtrlActionCreator<Payload> {
  const ac: CtrlActionCreator<Payload> = (payload: Payload) => ({ type, payload });
  ac.toString = () => type;
  ac.TYPE = type;
  return ac;
}

export const clearCSDAction: CtrlActionCreator<{ id: string, data?: unknown }> = createAction(`${PREFIX.REDUCER}CLEAR`);
// clearCSDAction.TYPE
export function createClearCtrl<Initial> (
  id: string,
  data: Initial
): { (): Action<{ id: string, data: Initial }>; toString(): string; TYPE: string; } {
  // NOTE the id at the end of type gives ability to watch the action of one controller
  const clear = createAction<{ id: string, data: Initial }>(`${clearCSDAction.TYPE}/${id}`);
  return Object.assign(() => clear({ id, data }), { toString: clear.toString, TYPE: clear.TYPE });
}
// const clear = createClearCtrl('q', { test: '2', wau: 2 });
// clear().payload.data.wau;
// clear().payload.data.wau2;

export const updateCSDAction: CtrlActionCreator<{ id: string, data: unknown }> = createAction(`${PREFIX.REDUCER}UPDATE`);
// updateCSDAction.TYPE
export function createUpdateCtrl<Initial> (
  id: string
): { (data: Partial<Initial>): Action<{ id: string, data: Partial<Initial> }>; toString(): string; TYPE: string; } {
  // NOTE the id at the end of type gives ability to watch the action of one controller
  const update = createAction<{ id: string, data: Partial<Initial> }>(`${updateCSDAction.TYPE}/${id}`);
  return Object.assign((data: Partial<Initial>) => update({ id, data }), { toString: update.toString, TYPE: update.TYPE });
}
// const update = createUpdateCtrl<{ test: string, wau: number }>('q');
// update({ test: '' }).payload.data.wau;
// update({ test: 2 }).payload.data.wau2;

export const removeCSDAction: CtrlActionCreator<{ id: string }> = createAction(`${PREFIX.REDUCER}REMOVE`);

export const createCSDAction: CtrlActionCreator<{ id: string, data: unknown }> = createAction(`${PREFIX.REDUCER}CREATE`);

export const updateCSDMetaAction: CtrlActionCreator<{ id: string, data: unknown }> = createAction(`${PREFIX.REDUCER}META`);

export const subscribeAction: CtrlActionCreator<Controller> = createAction(`${PREFIX.SAGA}SUBSCRIBE`);

export const unsubscribeAction: CtrlActionCreator<Controller> = createAction(`${PREFIX.SAGA}UNSUBSCRIBE`);
