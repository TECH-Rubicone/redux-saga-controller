
import { useSelector, shallowEqual } from 'react-redux';

import type { Controller } from './prepare';

// HOOK
export const useReducer = <Actions, Initial>(controller: Controller<Actions, Initial>): Initial => {
  // NOTE data of controller gets a new object on each update, compare by content to avoid extra renders
  return useSelector(controller.select, shallowEqual);
};
