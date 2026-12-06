
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { ERROR } from './constant';
import { isSagasStarted } from './saga';
import { createSelectorIsConnected } from './reducer';
import { type Controller, getControllerInitialState } from './prepare';
import { removeCSDAction, createCSDAction, subscribeAction, unsubscribeAction } from './actions';

// NOTE said only once, not for each connected controller
let isSagasChecked = false;

// HOOK
export const useSubscribe = <Actions, Initial>(controller: Controller<Actions, Initial>): boolean => {
  const id = controller.id;
  const dispatch = useDispatch();
  const initial: Initial = getControllerInitialState(controller);
  const selectIsConnected = useMemo(() => createSelectorIsConnected(id), [id]);
  const connected = useSelector(selectIsConnected);
  useEffect(() => {
    dispatch(createCSDAction({ id, data: initial }));
    dispatch(subscribeAction(controller));
    if (!isSagasChecked) {
      isSagasChecked = true;
      // NOTE no throwing error to avoid breakdown
      if (!isSagasStarted()) { console.error(new Error(ERROR.SAGAS_NOT_RUN())); }
    }
    return () => {
      // NOTE stop the saga first, all it writes during the cancel is removed together with the data
      dispatch(unsubscribeAction(controller));
      dispatch(removeCSDAction({ id }));
    };
  }, [controller, id, initial, dispatch]);
  return connected;
};
