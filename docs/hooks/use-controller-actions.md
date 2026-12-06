---
sidebar_position: 3
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# useControllerActions

:::info

`useControllerActions` - hook to get all actions *(action creators are already wrapped with dispatch)* from your controller. Provides the ability to use
controller actions outside of the component where the controller is subscribed. It does not subscribe the controller.

:::

<Tabs defaultValue="ts">

<TabItem value="ts" label="TypeScript">

```jsx
import { useControllerActions } from 'redux-saga-controller';

const actions = useControllerActions(controller);
```

</TabItem>
<TabItem value="js" label="JavaScript">

```jsx
import { useControllerActions } from 'redux-saga-controller';

const actions = useControllerActions(controller);
```

</TabItem>
</Tabs>

## Example

```jsx
import React from 'react';
import { controller } from './controller';
import { useControllerActions } from 'redux-saga-controller';

export function UserToolbar ({ id }) {
  // NOTE your actions and the default ones: "updateCtrl" and "clearCtrl"
  const { load, clearCtrl } = useControllerActions(controller);

  return <div>
    <button onClick={() => load({ id })}>Reload</button>
    <button onClick={() => clearCtrl()}>Reset</button>
  </div>;
}
```

The actions are already wrapped with `dispatch`, and the object of actions is the same between renders, so it is safe to use them in dependencies of `useEffect` and `useCallback`.

The actions are handled only while the controller is connected by `useController` or `useControllerSubscribe` somewhere. See the full example in [Share a controller between components](/docs/recipes/share-between-components).

