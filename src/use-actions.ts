
import { useMemo } from 'react';
import { useDispatch } from 'react-redux';

import { Controller } from './prepare';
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
      wrappedActions[name] = (payload?: unknown) => dispatch(creators[name](payload));
    }
    return wrappedActions as Actions;
  }, [actions, dispatch]);
};
