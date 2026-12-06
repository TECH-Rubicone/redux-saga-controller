

import { Controller, ActionCreator, prepareController, create, Subscriber } from '../src';
import { ERROR, SECRET } from '../src/constant';

// configure
const prefix = 'test';
type Initial = { test: boolean };
const initial = { test: true };
function * subscriber () { /* NOTE do nothing */ }
type Actions = { test: string };
const actionsInfo = {
  test: 't',
  test0: 't',
  test1: 't1',
  test2: 't2',
  test3: 't3',
};
const asFnShape = {
  clearCtrl: expect.any(Function),
  updateCtrl: expect.any(Function)
};
// @ts-ignore
Object.keys(actionsInfo).map(prop => asFnShape[prop as const] = expect.any(Function));
const schemaShape = {
  select: expect.any(Function),
  id: expect.stringContaining(prefix),
  action: expect.objectContaining(asFnShape),
  [SECRET]: expect.objectContaining({
    initial,
    subscriber,
  }),
};

describe('Controller preparing', () => {

  it('should check "CtrlOptions"', () => {
    const notSubscriber = undefined as unknown as Subscriber;
    const notInitial = undefined as unknown as Initial;
    const notActions = undefined as unknown as Actions;
    expect(() => prepareController(actionsInfo, subscriber, initial, prefix)).not.toThrow();
    expect(() => prepareController(actionsInfo, subscriber, initial)).not.toThrow();
    expect(() => prepareController(actionsInfo, subscriber, notInitial)).toThrow(new Error(ERROR.PREPARE_INITIAL_REQUIRED()));
    expect(() => prepareController(actionsInfo, notSubscriber, notInitial)).toThrow(new Error(ERROR.PREPARE_SUBSCRIBER_REQUIRED()));
    expect(() => prepareController(notActions, notSubscriber, notInitial)).toThrow(new Error(ERROR.PREPARE_ACTIONS_REQUIRED()));
  });

  it('unique controller "id" rules', () => {
    const ctrl1 = prepareController(actionsInfo, subscriber, initial, prefix);
    expect(ctrl1.id).toContain(prefix);
    expect(ctrl1.id).not.toEqual(prefix);
    const ctrl2 = prepareController(actionsInfo, subscriber, initial);
    expect(ctrl2.id).not.toContain(prefix);
    expect(typeof ctrl2.id === 'string').toBeTruthy();
    expect(ctrl1.id).not.toEqual(ctrl2.id);
  });

  it('unique controller "id" without prefix using "create"', () => {
    const ctrl1 = create({ actions: actionsInfo, subscriber, initial });
    const ctrl2 = create({ actions: actionsInfo, subscriber, initial });
    expect(ctrl1.id).not.toEqual(ctrl2.id);
    expect(create({ actions: actionsInfo, subscriber, initial, prefix }).id).toEqual(`${prefix}-state`);
  });

  it('system actions should have "TYPE" and "toString" as the others', () => {
    const ctrl = create<Record<string, ActionCreator<unknown>>, Initial>({ actions: actionsInfo, subscriber, initial, prefix });
    for (const name of ['updateCtrl', 'clearCtrl']) {
      const action = ctrl.action[name];
      expect(typeof action.TYPE).toBe('string');
      expect(action.toString()).toBe(action.TYPE);
      expect(action({}).type).toBe(action.TYPE);
      // NOTE own type for each controller
      expect(action.TYPE).toContain(ctrl.id);
      expect(action({}).payload).toEqual(expect.objectContaining({ id: ctrl.id }));
    }
  });

  it('selector should return the same object for the same data', () => {
    const ctrl = create<unknown, Initial>({ actions: actionsInfo, subscriber, initial, prefix });
    const empty = {} as Parameters<typeof ctrl.select>[0];
    expect(ctrl.select(empty)).toEqual(initial);
    expect(ctrl.select(empty)).toBe(ctrl.select(empty));

    const data = { test: !initial.test };
    const state = { controller: { [ctrl.id]: data } } as unknown as typeof empty;
    expect(ctrl.select(state)).toEqual(data);
    expect(ctrl.select(state)).toBe(ctrl.select(state));
    // NOTE new data of controller, new result
    const next = { controller: { [ctrl.id]: { ...data } } } as unknown as typeof empty;
    expect(ctrl.select(next)).not.toBe(ctrl.select(state));
  });

  it('should generate action creators', () => {
    const testCtrl = prepareController(actionsInfo, subscriber, initial);
    expect(testCtrl).toEqual(
      expect.objectContaining({
        action: expect.objectContaining(asFnShape),
      })
    );
  });

  it('action creators "type"', () => {
    const testCtrl: Controller<Record<string, ActionCreator<unknown>>> = prepareController(actionsInfo, subscriber, initial);
    // NOTE action creators are functions, "objectContaining" matches plain objects only
    for (const [name, type] of Object.entries(actionsInfo)) {
      expect(testCtrl.action[name].TYPE).toContain(type);
      expect(String(testCtrl.action[name])).toEqual(testCtrl.action[name].TYPE);
    }
  });

  it('should match schema', () => {
    const testCtrl = prepareController(actionsInfo, subscriber, initial, prefix);
    expect(testCtrl).toEqual(
      expect.objectContaining(schemaShape)
    );
  });

});
