
import type { Action } from './actions';

export type { Action };
export type { State } from './reducer';
export type { Subscriber } from './saga';
export type { Controller } from './prepare';

export interface ActionCreator<Payload> {
  (payload?: Payload): Action<Payload>
  toString(): string;
  TYPE: string;
}

// NOTE the payload of both is built by controller, it is not the argument
interface UpdateCtrl<Initial> {
  (payload?: Partial<Initial>): Action<{ id: string; data: Partial<Initial>; }>
  toString(): string;
  TYPE: string;
}
interface ClearCtrl<Initial> {
  (): Action<{ id: string; data: Initial; }>
  toString(): string;
  TYPE: string;
}
// NOTE the widest action creator, each "ActionCreator<Payload>" fits it
interface AnyActionCreator {
  (payload?: never): Action<unknown>
  toString(): string;
  TYPE: string;
}

export interface ActionCreators<Initial> {
  updateCtrl: UpdateCtrl<Initial>;
  clearCtrl: ClearCtrl<Initial>;
  [key: string]: AnyActionCreator;
}
