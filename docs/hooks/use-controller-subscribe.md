---
sidebar_position: 4
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# useControllerSubscribe

:::info

`useControllerSubscribe` - hook to connect the controller without getting its data or actions. It subscribes the saga and the state of the controller while the component is mounted and returns `true` when the controller is connected.

**IMPORTANT** It is the same subscription as `useController` does, so use only one of them for one controller at the same time.

:::

<Tabs defaultValue="ts">

<TabItem value="ts" label="TypeScript">

```jsx
import { useControllerSubscribe } from 'redux-saga-controller';

const isControllerConnected = useControllerSubscribe(controller);
```

</TabItem>
<TabItem value="js" label="JavaScript">

```jsx
import { useControllerSubscribe } from 'redux-saga-controller';

const isControllerConnected = useControllerSubscribe(controller);
```

</TabItem>
</Tabs>

## Example

```jsx
import React from 'react';
import { controller } from './current-user-controller';
import { useControllerSubscribe } from 'redux-saga-controller';

export function Layout ({ children }) {
  // NOTE the controller lives while the layout is mounted
  const isControllerConnected = useControllerSubscribe(controller);

  return isControllerConnected ? <main>{children}</main> : null;
}
```

See the full example in [Keep data between pages](/docs/recipes/keep-data-between-pages).

