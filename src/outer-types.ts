
import type { Action } from './actions';

export type { Action };
export type { State } from './reducer';
export type { Subscriber } from './saga';
export type { Controller } from './prepare';
/**************************************
 *              TYPING
 **************************************/

export interface ActionCreator<Payload> {
  (payload?: Payload): Action<Payload>
  toString(): string;
  TYPE: string;
}

export interface ActionCreators<Initial> {
  updateCtrl: ActionCreator<Partial<Initial>>;
  clearCtrl: ActionCreator<undefined>;
  // NOTE the widest action creator, each "ActionCreator<Payload>" fits it
  [key: string]: { (payload?: never): Action<unknown>; toString(): string; TYPE: string; };
}
