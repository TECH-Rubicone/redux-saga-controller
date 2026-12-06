
import type { Subscriber } from './saga';

export const isPlainObject = (value: unknown): value is Record<string, unknown> => Object.prototype.toString.call(value) === '[object Object]';

// NOTE only "function" may be checked, a generator of application is often compiled to a plain function
// and saga runs a plain function as well
export const isSubscriber = (subscriber: unknown): subscriber is Subscriber => typeof subscriber === 'function';
// NOTE the check by constructor name fails for compiled generators
// export const isSubscriber = (subscriber: unknown): boolean => typeof subscriber === 'function'
//   && subscriber.constructor && subscriber.constructor.name === 'GeneratorFunction';

// NOTE unique only within one loaded copy of the library
let counter = 0;
const rand = () => Math.floor(Math.random() * 32).toString(32);
export const hash = (): string => [rand(), rand(), rand(), ++counter].join('');

// NOTE private things on public object
export const SECRET = Symbol('¯\\_(ツ)_/¯');

// NOTE "as const" is not a cast, it keeps the literal types to use them as keys of the state types
export const PATH = {
  META: '@meta',
  REDUCER: 'controller',
} as const;

export const PREFIX = {
  SAGA: '@CSD-action/',
  REDUCER: '@CSD-store/',
};

export const ERROR = {
  EXTRA_REDUCER_VALIDATION: () => 'redux-saga-controller:\n "ExtraReducers" should be an object with functions',
  REDUCER_NOT_CONNECTED: () => `redux-saga-controller:\n "reducer" is not found in the redux state under the key "${PATH.REDUCER}" => controllers will never be connected`,
  SAGAS_NOT_RUN: () => 'redux-saga-controller:\n "sagas" are not run by the saga middleware => controllers will never be connected',
  PREPARE_ACTIONS_REQUIRED: () => 'redux-saga-controller:\n "Actions" is required and should be a plain object (first argument)',
  PREPARE_INITIAL_REQUIRED: () => 'redux-saga-controller:\n "Initial" is required and should be a plain object (third argument)',
  PREPARE_SUBSCRIBER_REQUIRED: () => 'redux-saga-controller:\n "Subscriber" is required and should be a saga generator (second argument)',
  SAGA_PREFIX_DUPLICATION: (id:string) => `redux-saga-controller:\n Two controllers with the same prefix are connected at the same time for "${id}" => they share data and actions`,
  SAGA_SUBSCRIBE_DUPLICATION: (id:string) => `redux-saga-controller:\n Duplicate of controller subscription detected for "${id}" => subscription reassigned`,
};
