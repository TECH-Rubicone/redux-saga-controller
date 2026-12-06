---
sidebar_position: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# useControllerData

:::info

`useControllerData` - hook to get data of the controller from the redux store. Provides the ability to use
controller data outside of the component where the controller is subscribed. It does not subscribe the controller.
:::

<Tabs defaultValue="ts">

<TabItem value="ts" label="TypeScript">

```jsx
import { useControllerData } from 'redux-saga-controller';

const controllerState = useControllerData(controller);
```

</TabItem>
<TabItem value="js" label="JavaScript">

```jsx
import { useControllerData } from 'redux-saga-controller';

const controllerState = useControllerData(controller);
```

</TabItem>
</Tabs>

## Example

```jsx
import React from 'react';
import { controller } from './controller';
import { useControllerData } from 'redux-saga-controller';

export function UserHeader () {
  // NOTE the same data as the first value of "useController"
  const { data } = useControllerData(controller);

  return <h1>{data.name}</h1>;
}
```

The component is rendered again only when the data of this controller was changed.

If the controller is not connected at the moment, the hook returns its `initial` data. See the full example in [Share a controller between components](/docs/recipes/share-between-components).

