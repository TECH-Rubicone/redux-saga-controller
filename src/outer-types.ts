
// local dependencies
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
  /* eslint-disable-next-line  @typescript-eslint/no-explicit-any */
  [key: string]: ActionCreator<any>;
}
