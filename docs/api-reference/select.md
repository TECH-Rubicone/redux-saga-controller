---
sidebar_position: 0
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# `select`

:::info

Selector function to get data of the controller from the redux state. Until the controller is connected it returns the `initial` data. It returns the same object while the data of the controller is not changed, so it is safe for `useSelector`. Do not mutate the result.

:::

<Tabs defaultValue="ts">
<TabItem value="ts" label="TypeScript">

#### controller.ts

```ts
import { Action } from 'redux';
import { select } from 'redux-saga/effects';

// NOTE action shortcut
interface Act<Payload> extends Action {
  payload: Payload
}
// NOTE action payloads
interface InitializePayload {
  some: string;
}
interface IInitial {
  initialized: boolean;
  disabled: boolean;
  data: UserData | null
}

function * initializeSaga ({ type, payload } : Act<InitializePayload>) {
  // highlight-next-line
  const { initialized }: IInitial = yield select(controller.select);
  // ...
}
```
#### index.tsx

```tsx {5}
import { controller } from './controller';
import { useSelector } from 'react-redux';

function User () {
  const { initialized } = useSelector(controller.select);
  // ...
}
```

</TabItem>
<TabItem value="js" label="JavaScript">

#### controller.js

```jsx {4}
import { select } from 'redux-saga/effects';

function * getSelfSaga() {
  const { initialized } = yield select(controller.select);
  // ...
}
```

#### index.js

```jsx {5}
import { controller } from './controller';
import { useSelector } from 'react-redux';

function User () {
  const { initialized } = useSelector(controller.select);
  // ...
}
```

</TabItem>
</Tabs>

