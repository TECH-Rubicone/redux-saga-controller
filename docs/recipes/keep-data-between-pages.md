---
sidebar_position: 6
---

# Keep data between pages

**Task:** the data of the current user is needed on many pages. It should be loaded once and should not disappear when a user goes from one page to another.

The data of a controller lives while the component which connected it is mounted. So connect the controller in a component which is always mounted, for example in a layout.

The layout does not need the data itself, so `useControllerSubscribe` is enough. It returns `true` when the controller is connected.

```mermaid
flowchart TB
  Layout["Layout - always mounted<br/>useControllerSubscribe"]
  A["ProfilePage<br/>useControllerData"]
  B["SettingsPage<br/>useControllerData"]
  Layout --> A
  Layout --> B
```

#### Layout.jsx

```jsx
import React, { useEffect } from 'react';
import { controller } from './current-user-controller';
import { useControllerSubscribe, useControllerActions } from 'redux-saga-controller';

export function Layout ({ children }) {
  const connected = useControllerSubscribe(controller);
  const { load } = useControllerActions(controller);

  // NOTE fire the action only when the saga is started
  useEffect(() => {
    if (connected) { load(); }
  }, [connected, load]);

  return <main>{children}</main>;
}
```

#### ProfilePage.jsx

```jsx
import React from 'react';
import { controller } from './current-user-controller';
import { useControllerData } from 'redux-saga-controller';

export function ProfilePage () {
  const { data } = useControllerData(controller);

  return data ? <h1>{data.name}</h1> : <p>Loading...</p>;
}
```

`ProfilePage` and `SettingsPage` may be mounted and unmounted as many times as needed. The data stays, because `Layout` keeps the controller connected.
