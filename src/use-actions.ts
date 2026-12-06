
import { useMemo } from 'react';
import { useDispatch } from 'react-redux';

import { forceCast } from './constant';
import { Controller } from './prepare';
import type { ActionCreator } from './outer-types';

// HOOK
export const useActions = <Actions, Initial>(controller: Controller<Actions, Initial>): Actions => {
  const dispatch = useDispatch();
  const actions: Actions = controller.action;
  return useMemo(() => {
    // NOTE "Actions" is set from outside, here each of them is an action creator
    const creators = forceCast<Record<string, ActionCreator<unknown>>>(actions);
    const wrappedActions: Record<string, unknown> = {};
    for (const name in creators) {
      wrappedActions[name] = (payload?: unknown) => dispatch(creators[name](payload));
    }
    // const wrappedActions = {} as Record<keyof Actions, Actions[keyof Actions]>;
    // const wrappedActions = {} as Record<keyof Actions, Actions[keyof Actions]>;
    // getKeys(actions).map((name) => {
    //   const action = actions[name];
    //   wrappedActions[name] = forceCast<Actions[keyof Actions]>(<Payload>(payload: Payload) => {
    //     if (typeof action === 'function') {
    //       dispatch(action(payload));
    //     }
    //   });
    // });
    return forceCast<Actions>(wrappedActions);
  }, [actions, dispatch]);
  // const dispatch = useDispatch();
  // const actions: Actions = controller.action;
  // return useMemo(() => {
  //   const wrappedActions = {} as Record<keyof Actions, Actions[keyof Actions]>;
  //   getKeys(actions).map((name) => {
  //     const action = actions[name];
  //     wrappedActions[name] = forceCast<Actions[keyof Actions]>(<Payload>(payload: Payload) => {
  //       if (typeof action === 'function') {
  //         dispatch(action(payload));
  //       }
  //     });
  //   });
  //   return forceCast<Actions>(wrappedActions);
  // }, [actions, dispatch]);
};
