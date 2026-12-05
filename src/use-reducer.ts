
// outsource dependencies
import { useSelector, shallowEqual } from 'react-redux';

// local dependencies
import { createSelectorActualCSD } from './reducer';
import { Controller, getControllerInitialState } from './prepare';

// HOOK
export const useReducer = <Actions, Initial>(controller: Controller<Actions, Initial>): Initial => {
  const id = controller.id;
  const initial: Initial = getControllerInitialState(controller);
  // NOTE selector builds a new object on each call, compare by content to avoid extra renders
  return useSelector(createSelectorActualCSD<Initial>(id, initial), shallowEqual);
};
