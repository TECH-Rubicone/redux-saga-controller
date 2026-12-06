
import { Provider } from 'react-redux';
import ReactDOM from 'react-dom/client';
import { useController, useControllerData, useControllerActions } from 'redux-saga-controller';
import React, { useCallback, useEffect } from 'react';

import './index.css';
import store from './store';
import logo from './logo.svg';
import { controller } from './controllers/user';
import { controller as searchController } from './controllers/search';

// NOTE only reads, the controller is connected by "App"
function UserData() {
  const { data } = useControllerData(controller);
  return <p> { JSON.stringify(data) } </p>;
}

// NOTE only reads and fires actions, the controller is connected by "App"
function GetButton() {
  const { disabled } = useControllerData(controller);
  const { getSelf } = useControllerActions(controller);
  const handleGetData = useCallback(() => getSelf({ id: 1 }), [getSelf]);
  return <button className="btn" disabled={disabled} onClick={handleGetData}>
    { disabled ? <img src={logo} className="logo" alt="logo" /> : <span> GET </span> }
  </button>;
}

// NOTE the second controller, it lives only while this component is mounted
function Search() {
  const [{ query, loading, error, list }, { search }] = useController(searchController);
  return <>
    <h2> SEARCH </h2>
    <input value={query} placeholder="jo, ma or fail" onChange={event => search({ query: event.target.value })} />
    <p> { loading ? 'Searching...' : error || list.join(', ') || 'Nothing' } </p>
  </>;
}

function App() {
  const [{ initialized }, { initialize }] = useController(controller);

  useEffect(() => { initialize({ some: 'probably route data for initialization'}) }, [initialize]);

  return <div className="container">
    { !initialized ? <img src={logo} className="logo" alt="logo" /> : <>
      <h2> DATA </h2>
      <UserData />
      <GetButton />
      <Search />
    </> }
  </div>;
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
      <Provider store={store}>
          <App />
      </Provider>
  </React.StrictMode>
);
