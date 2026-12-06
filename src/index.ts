
import { useActions } from './use-actions';
import { useReducer } from './use-reducer';
import { useSubscribe } from './use-subscribe';
import { type Controller, prepareController, create, getControllerInitialState, getControllerChannel, getControllerSubscriber } from './prepare';

// NOTE required TS types
export * from './outer-types';
export { subscribeAction, unsubscribeAction } from './actions';
/**
 * Controller requires connection to react-redux and redux-saga
 * please make sure you connected to react-redux and set up saga subscriber
 *
 * @example
 * import { reducer as controllerReducer } from 'redux-saga-controller';
 * import { sagas as controllerSagas } from 'redux-saga-controller';
 *
 */
export { sagas } from './saga';
export { reducer, path, extraReducers } from './reducer';

/**
 * Generate controller annotation
 * Controller requires connection to react-redux and redux-saga
 */
export { prepareController, create, getControllerInitialState, getControllerChannel, getControllerSubscriber };
export default prepareController;
/**
 * HOOK "useController"
 * contains all hooks which are required to make controller alive
 * IMPORTANT at one time in the DOM "useController" can be subscribed not more than once for one controller
 * if you need some useful thing of controller outside of component subscriber use hook helpers
 */
export function useController<Actions, Initial> (
  controller: Controller<Actions, Initial>
): readonly [Initial, Actions, boolean] {
  return [
    useReducer(controller),
    useActions(controller),
    useSubscribe(controller),
  ];
}

/**
 * HOOK helper "useControllerActions"
 * provides ability to use controller actions outside of component subscriber
 */
export const useControllerActions = useActions;

/**
 * HOOK "useControllerData"
 * provides ability to use controller data outside of component subscriber
 */
export const useControllerData = useReducer;

/**
 * HOOK "useControllerSubscribe"
 * provides ability to connect controller without passing data or actions
 */
export const useControllerSubscribe = useSubscribe;
