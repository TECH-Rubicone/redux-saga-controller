
export const isPlainObject = (value: unknown): boolean => Object.prototype.toString.call(value) === '[object Object]';

// NOTE only "function" may be checked, a generator of application is often compiled to a plain function
// and saga runs a plain function as well
export const isSubscriber = (subscriber: unknown): boolean => typeof subscriber === 'function';
// NOTE the check by constructor name fails for compiled generators
// export const isSubscriber = (subscriber: unknown): boolean => typeof subscriber === 'function'
//   && subscriber.constructor && subscriber.constructor.name === 'GeneratorFunction';
/**************************************
 * 100% unique hash
 **************************************/
let counter = 0;
const rand = () => Math.floor(Math.random() * 32).toString(32);
export const hash = (): string => [rand(), rand(), rand(), ++counter].join('');

/**************************************
 * lets fuck TS using bloody hacks :)
 **************************************/
export function forceCast<T> (value: unknown): T { return value as T; }

/**************************************
 *          CONSTANTS
 **************************************/
// NOTE private things on public object
export const SECRET = Symbol('¯\\_(ツ)_/¯');

export const PATH = {
  META: '@meta' as 'value',
  REDUCER: 'controller' as 'value',
};

export const PREFIX = {
  SAGA: `@CSD-action-${hash()}/` as 'value',
  REDUCER: `@CSD-store-${hash()}/` as 'value',
};
/**************************************
 *          ERRORS
 **************************************/
export const ERROR = {
  EXTRA_REDUCER_VALIDATION: () => 'redux-saga-controller:\n "ExtraReducers" should be an object with functions',
  PREPARE_ACTIONS_REQUIRED: () => 'redux-saga-controller:\n "Actions" is required and should be a plain object (first argument)',
  PREPARE_INITIAL_REQUIRED: () => 'redux-saga-controller:\n "Initial" is required and should be a plain object (third argument)',
  PREPARE_SUBSCRIBER_REQUIRED: () => 'redux-saga-controller:\n "Subscriber" is required and should be a saga generator (second argument)',
  SAGA_SUBSCRIBE_DUPLICATION: (id:string) => `redux-saga-controller:\n Duplicate of controller subscription detected for "${id}" => subscription reassigned`,
};
