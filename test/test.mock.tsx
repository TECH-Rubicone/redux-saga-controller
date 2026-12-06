
import React from 'react';
import { Provider } from 'react-redux';
import createSagaMiddleware from 'redux-saga';
import { renderHook } from '@testing-library/react';
import { UnknownAction } from 'redux';
import { configureStore } from '@reduxjs/toolkit';

import { reducer, sagas, path, subscribeAction, unsubscribeAction } from '../src'; // Use line below
// NOTE Build the middleware to run our Saga
const saga = createSagaMiddleware();
// NOTE the controller itself is the payload of subscribe actions, it is not serializable
export const serializableCheck = { ignoredActions: [subscribeAction.TYPE, unsubscribeAction.TYPE] };
export const store = configureStore({
  reducer: { [path]: reducer },
  middleware: getDefaultMiddleware => getDefaultMiddleware({ serializableCheck }).concat(saga),
});
// initialize saga
saga.run(sagas);
// store wrapper with connected controller
export const ReduxProvider = ({ children }: { children: any }) => <Provider store={store}> <div> { children } </div> </Provider>;
// prepared wrapper for "@testing-library/react" with connected redux provider
export const renderHookWithRedux = (hook: any) => renderHook(hook, { wrapper: ReduxProvider });

export class TestStore {
  private state = {};

  constructor (private reducer: any, private path: string) {
    // @ts-ignore
    this.dispatch({ type: `@emulate/INIT_REDUX/${Date.now()}` });
  }

  dispatch = (action: UnknownAction): void => {
    // @ts-ignore
    this.state[path] = this.reducer(this.state[path], action);
  }

  getState = () => this.state;

  select = (selector: any) => selector(this.getState());
}
