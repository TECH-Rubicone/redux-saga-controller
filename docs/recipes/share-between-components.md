---
sidebar_position: 5
---

# Share a controller between components

**Task:** a page loads a user. A header somewhere in the page shows the name, and a toolbar has a button "Reload". You do not want to pass props through all components.

Connect the controller once in the page. Other components take what they need with `useControllerData` and `useControllerActions`.

```mermaid
flowchart TB
  Page["UserPage<br/>useController - connects the controller"]
  Header["UserHeader<br/>useControllerData - only reads"]
  Toolbar["UserToolbar<br/>useControllerActions - only fires actions"]
  Page --> Header
  Page --> Toolbar
```

#### UserPage.jsx

```jsx
import React, { useEffect } from 'react';
import { controller } from './controller';
import { useController } from 'redux-saga-controller';

export function UserPage ({ id }) {
  const [{ initialized }, { load }] = useController(controller);

  useEffect(() => { load({ id }); }, [load, id]);

  return initialized ? <div>
    <UserHeader />
    <UserToolbar id={id} />
  </div> : null;
}
```

#### UserHeader.jsx

```jsx
import React from 'react';
import { controller } from './controller';
import { useControllerData } from 'redux-saga-controller';

export function UserHeader () {
  const { data } = useControllerData(controller);

  return <h1>{data.name}</h1>;
}
```

#### UserToolbar.jsx

```jsx
import React from 'react';
import { controller } from './controller';
import { useControllerActions } from 'redux-saga-controller';

export function UserToolbar ({ id }) {
  const { load } = useControllerActions(controller);

  return <button onClick={() => load({ id })}>Reload</button>;
}
```

:::warning

Do not call `useController` in `UserHeader` or `UserToolbar`. One controller can be connected only in one place at the same time.

:::

The components which only read should be rendered inside the component which connects the controller, or after it is connected. Otherwise they get the `initial` data and their actions are not handled.
