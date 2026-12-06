
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { createSelectorIsConnected } from './reducer';
import { Controller, getControllerInitialState } from './prepare';
import { removeCSDAction, createCSDAction, subscribeAction, unsubscribeAction } from './actions';

// HOOK
export const useSubscribe = <Actions, Initial>(controller: Controller<Actions, Initial>): boolean => {
  const id = controller.id;
  const dispatch = useDispatch();
  const initial: Initial = getControllerInitialState(controller);
  const connected = useSelector(createSelectorIsConnected(id));
  useEffect(() => {
    dispatch(createCSDAction({ id, data: initial }));
    dispatch(subscribeAction(controller));
    return () => {
      // NOTE stop the saga first, all it writes during the cancel is removed together with the data
      dispatch(unsubscribeAction(controller));
      dispatch(removeCSDAction({ id }));
    };
  }, [controller, id, initial, dispatch]);
  return connected;
};
