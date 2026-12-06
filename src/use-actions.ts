
import { useMemo } from 'react';
import { useDispatch } from 'react-redux';

import type { Controller } from './prepare';
import type { ActionCreator } from './outer-types';

// HOOK
export const useActions = <Actions, Initial>(controller: Controller<Actions, Initial>): Actions => {
  const dispatch = useDispatch();
  const actions: Actions = controller.action;
  return useMemo(() => {
    // NOTE "Actions" is set from outside, here each of them is an action creator
    const creators = actions as Record<string, ActionCreator<unknown>>;
    const wrappedActions: Record<string, unknown> = {};
    for (const name in creators) {
      const creator = creators[name];
      // NOTE keep "TYPE" and "toString" of the action creator, the types promise them
      wrappedActions[name] = Object.assign(
        (payload?: unknown) => dispatch(creator(payload)),
        { toString: creator.toString, TYPE: creator.TYPE }
      );
    }
    return wrappedActions as Actions;
  }, [actions, dispatch]);
};
