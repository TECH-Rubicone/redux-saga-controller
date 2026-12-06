

import { TestStore } from './test.mock';
import { ERROR } from '../src/constant';
import { Controller, ActionCreator, prepareController, reducer, path } from '../src';
import { createSelectorIsConnected, extraReducers } from '../src/reducer';
import { createCSDAction, removeCSDAction, updateCSDAction, clearCSDAction, updateCSDMetaAction } from '../src/actions';

// configure
const prefix = 'test';
const initial = { test: true };
function * subscriber () { /* NOTE do nothing */ }
const actionsInfo = { test: 'jest-test-reducer-action' };
const ctrl: Controller<Record<string, ActionCreator<unknown>>> = prepareController(
  actionsInfo,
  subscriber,
  initial,
  prefix
);
const store = new TestStore(reducer, path);

describe('Controller reducer @CSD-store', () => {
  it('should exist', () => {
    expect(reducer).toBeInstanceOf(Function);
  });

  describe('@CSD-store', () => {
    it('Should keep the same types of actions on each load', () => {
      expect(updateCSDAction.TYPE).toBe('@CSD-store/UPDATE');
      expect(ctrl.action.updateCtrl.TYPE).toBe(`@CSD-store/UPDATE/${ctrl.id}`);
    });

    it('Should say once that the reducer is not connected under the "path"', () => {
      jest.isolateModules(() => {
        const error = jest.spyOn(console, 'error').mockImplementation(() => void(0));
        // NOTE a fresh copy of the module, the message is said once for a copy
        const fresh: typeof import('../src/reducer') = jest.requireActual('../src/reducer');
        const wrong = { other: {} } as never;
        expect(fresh.createSelectorIsConnected(ctrl.id)(wrong)).toBe(false);
        expect(fresh.createSelectorIsConnected(ctrl.id)(wrong)).toBe(false);
        expect(error).toHaveBeenCalledTimes(1);
        expect(String(error.mock.calls[0][0])).toContain('"reducer" is not found');
        error.mockRestore();
      });
    });

    it('Should care "isConnected"', () => {
      const select = createSelectorIsConnected(ctrl.id);
      expect(store.select(select)).toEqual(false);
      // NOTE emulate saga action "subscribe"
      store.dispatch(updateCSDMetaAction({ id: ctrl.id, data: { connected: true } }));
      expect(store.select(select)).toEqual(true);
      // NOTE emulate saga action "unsubscribe"
      store.dispatch(updateCSDMetaAction({ id: ctrl.id, data: { connected: false } }));
      expect(store.select(select)).toEqual(false);
    });
  });

  describe('Controller reducer', () => {
    it('create store data', () => {
      store.dispatch(createCSDAction({ id: ctrl.id, data: initial }));
      // NOTE updated data
      expect(store.select((state: any) => state[path][ctrl.id])).toEqual(
        expect.objectContaining(initial)
      );
    });

    it('skip unrelated actions', () => {
      store.dispatch(ctrl.action.test({}));
      // NOTE updated data
      expect(store.select((state: any) => state[path][ctrl.id])).toEqual(
        initial
      );
      store.dispatch({ type: 'unknown action' });
      // NOTE updated data
      expect(store.select((state: any) => state[path][ctrl.id])).toEqual(
        initial
      );
    });

    it('main selector', () => {
      expect(ctrl.select).toBeInstanceOf(Function);
      // NOTE by default initial
      expect(store.select(ctrl.select)).toEqual(
        expect.objectContaining(initial)
      );
      store.dispatch(updateCSDAction({ id: ctrl.id, data: { test2: 2 } }));
      // NOTE updated data
      expect(store.select(ctrl.select)).toEqual(
        expect.objectContaining({ ...initial, test2: 2 })
      );
    });

    it('clear data', () => {
      store.dispatch(updateCSDAction({ id: ctrl.id, data: { some: 'data' } }));
      store.dispatch(clearCSDAction({ id: ctrl.id }));
      // NOTE updated data
      expect(store.select(ctrl.select)).toEqual(
        expect.objectContaining(initial)
      );
    });
    it('clear store data', () => {
      store.dispatch(removeCSDAction({ id: ctrl.id }));
      // NOTE updated data
      expect(store.select((state: any) => state[path])).not.toHaveProperty(ctrl.id);
      expect(store.select((state: any) => state[path]['@meta'])).not.toHaveProperty(ctrl.id);
    });
    it('Should ignore update and clear of a controller which is not connected', () => {
      // NOTE the previous test removed the controller
      const state = store.select((state: any) => state[path]);
      expect(reducer(state, ctrl.action.updateCtrl({ late: 'update' }))).toBe(state);
      expect(reducer(state, ctrl.action.clearCtrl())).toBe(state);
    });
    it('Should inherit store data on create', () => {
      const update = { some: 'data', test: false };
      store.dispatch(createCSDAction({ id: ctrl.id, data: initial }));
      // NOTE updated data
      store.dispatch(updateCSDAction({ id: ctrl.id, data: update }));
      store.dispatch(createCSDAction({ id: ctrl.id, data: initial }));
      expect(store.select((state: any) => state[path][ctrl.id])).toEqual(
        expect.objectContaining(update)
      );
    });
  });

  describe('state without "@meta"', () => {
    // NOTE for example preloaded or hydrated state
    const preloaded = { [ctrl.id]: { test: false } } as unknown as ReturnType<typeof reducer>;

    it('Should ignore foreign action with "payload.id"', () => {
      expect(reducer(preloaded, { type: 'foreign', payload: { id: ctrl.id } })).toBe(preloaded);
    });

    it('Should handle controller actions', () => {
      const connected = reducer(preloaded, updateCSDMetaAction({ id: ctrl.id, data: { connected: true } }));
      expect(createSelectorIsConnected(ctrl.id)({ [path]: connected })).toBe(true);
      expect(connected[ctrl.id]).toEqual({ test: false });
      expect(reducer(preloaded, updateCSDAction({ id: ctrl.id, data: { some: 'data' } }))[ctrl.id])
        .toEqual({ test: false, some: 'data' });
    });
  });

  describe('extra reducers', () => {
    it('Should ignore action types named as methods of object', () => {
      const state = reducer(undefined, { type: 'init' });
      for (const type of ['toString', 'valueOf', 'constructor', 'hasOwnProperty']) {
        expect(reducer(state, { type })).toBe(state);
      }
    });

    it('Should validate entry', () => {
      expect(() => extraReducers('' as never)).toThrow(new Error(ERROR.EXTRA_REDUCER_VALIDATION()));
      expect(() => extraReducers([] as never)).toThrow(new Error(ERROR.EXTRA_REDUCER_VALIDATION()));
      expect(() => extraReducers((() => '') as never)).toThrow(new Error(ERROR.EXTRA_REDUCER_VALIDATION()));
      expect(() => extraReducers({ test: 'validation' } as never)).toThrow(new Error(ERROR.EXTRA_REDUCER_VALIDATION()));
      expect(() => extraReducers({} as never)).not.toThrow(new Error(ERROR.EXTRA_REDUCER_VALIDATION()));
      expect(() => extraReducers({ test: () => '' } as never)).not.toThrow(new Error(ERROR.EXTRA_REDUCER_VALIDATION()));
    });
    it('Should affect controller state', () => {
      const type = 'test';
      const data = { ha: 'ha' };
      const extraHandler = () => data;
      // NOTE setup extra handler
      extraReducers({ [type]: extraHandler } as never);
      // NOTE set store data
      store.dispatch(createCSDAction({ id: ctrl.id, data: initial }));
      // NOTE fire extra reducer action
      store.dispatch({ type });
      expect(store.select((state: any) => state[path])).toEqual(data);
    });
  });
});

