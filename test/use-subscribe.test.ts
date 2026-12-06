
import { useSelector } from 'react-redux';
import { renderHook, act } from '@testing-library/react';

import { SECRET } from '../src/constant';
import { Controller, ActionCreator, prepareController } from '../src';
import { createSelectorIsConnected } from '../src/reducer';
import { useSubscribe } from '../src/use-subscribe';
import { createCSDAction, removeCSDAction, subscribeAction, unsubscribeAction } from '../src/actions';

// configure
const mockedUseSelector = jest.mocked(useSelector).mockClear();
const mockDispatch = jest.fn().mockImplementation(a => a);
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: jest.fn(),
}));
const ctrl: Controller<Record<string, ActionCreator<unknown>>> = prepareController(
  { test: 'jest-test-reducer-action' },
  function * subscriber () { /* NOTE do nothing */ },
  { test: true },
);

describe('Controller "useSubscribe"', () => {

  it('should exist', () => {
    expect(useSubscribe).toBeInstanceOf(Function);
  });

  it('should say once that "sagas" are not run', () => {
    // NOTE this file never runs "sagas" of the package
    const error = jest.spyOn(console, 'error').mockImplementation(() => void(0));
    renderHook(() => useSubscribe(ctrl)).unmount();
    renderHook(() => useSubscribe(ctrl)).unmount();
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0][0])).toContain('"sagas" are not run');
    error.mockRestore();
  });

  it('should subscribe/unsubscribe CSD sagas', () => {
    mockDispatch.mockClear();
    // NOTE fuck typescript - because jest was mock the "react-redux" here
    mockedUseSelector.mockClear();
    const { unmount } = renderHook(() => useSubscribe(ctrl));

    expect(mockDispatch).toHaveBeenCalledTimes(2);
    // NOTE the data is created before the saga is started
    expect(mockDispatch.mock.calls[0][0]).toEqual(createCSDAction({ id: ctrl.id, data: ctrl[SECRET].initial }));
    expect(mockDispatch.mock.calls[1][0]).toEqual(subscribeAction(ctrl));

    expect(useSelector).toHaveBeenCalledTimes(1);
    // // NOTE compare bind functions
    expect(String(mockedUseSelector.mock.calls[0][0])).toEqual(String(createSelectorIsConnected(ctrl.id)));

    act(() => {
      mockDispatch.mockClear();
      mockedUseSelector.mockClear();
      unmount();
    });

    expect(mockDispatch).toHaveBeenCalledTimes(2);
    // NOTE the saga is stopped before the data is removed
    expect(mockDispatch.mock.calls[0][0]).toEqual(unsubscribeAction(ctrl));
    expect(mockDispatch.mock.calls[1][0]).toEqual(removeCSDAction({ id: ctrl.id }));
  });

  it('should unmount with a falsy result of "dispatch"', () => {
    mockDispatch.mockClear();
    mockDispatch.mockImplementationOnce(() => void(0)).mockImplementationOnce(() => void(0));
    const { unmount } = renderHook(() => useSubscribe(ctrl));
    act(() => {
      mockDispatch.mockClear();
      unmount();
    });
    expect(mockDispatch).toHaveBeenCalledTimes(2);
  });

});
