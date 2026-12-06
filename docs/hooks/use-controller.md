---
sidebar_position: 1
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# useController

:::info

`useController` - hook to initialize your controller. It connects the controller state and saga while the component is mounted and returns everything at once.

**IMPORTANT** One controller can be subscribed only once at the same time. To reach the same controller from other components use `useControllerData` and `useControllerActions`.

:::

<Tabs defaultValue="ts">
<TabItem value="ts" label="TypeScript">

```tsx
import { useController } from 'redux-saga-controller';

const [state, actions, isControllerConnected] = useController(controller);
```

</TabItem>
<TabItem value="js" label="JavaScript">

```jsx
import { useController } from 'redux-saga-controller';

const [state, actions, isControllerConnected] = useController(controller);
```
</TabItem>
</Tabs>

| Value                   | Description                                                        |
|:------------------------|:-------------------------------------------------------------------|
| `state`                 | Actual data of the controller from the redux state.                |
| `actions`               | Action creators of the controller already wrapped with `dispatch`. |
| `isControllerConnected` | `true` while the saga of the controller is subscribed, `false` again if the saga stops with an error. |

## Example

```jsx
import React, { useEffect } from 'react';
import { controller } from './controller';
import { useController } from 'redux-saga-controller';

export function User ({ id }) {
  const [{ data, initialized }, { initialize }, isControllerConnected] = useController(controller);

  useEffect(() => { initialize({ id }); }, [initialize, id]);

  return initialized ? <h1>{data.name}</h1> : null;
}
```

```mermaid
flowchart LR
  M["Component is mounted"] --> C["Data is created from initial"] --> S["Saga is started"] --> T["isControllerConnected is true"]
  U["Component is unmounted"] --> R["Data is removed"] --> X["Saga is cancelled"]
```

More about it in [How it works](/docs/Introductions/how-it-works).

