---
sidebar_position: 1
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Output controller values

|Name   | Type            | Description                                                                | Default value | 
|:------| :-------------- | :------------------------------------------------------------------------- | :------------ | 
|id     | `string`        | Key of the controller in the redux state, built as `<prefix>-state`. Readonly. | generated |
|action | `object`        | The `object` with default action creators (`updateCtrl`, `clearCtrl`) and your action creators. | - |
|select | `function`      | Selector to get state of a particular controller.                          | -             |

### How select works 

<Tabs defaultValue="ts">
<TabItem value="ts" label="TypeScript">

```ts
controller.select(state: ReduxState): IInitial
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js
controller.select(store.getState())
```

</TabItem>
</Tabs>

### Action types

Each action creator has a `TYPE` property built as `@<prefix>-state/<type>`. Use it to subscribe to the action within sagas.

<Tabs defaultValue="ts">
<TabItem value="ts" label="TypeScript">

```tsx title="ts" {15}
import { Controller, ActionCreators, ActionCreator, create } from 'redux-saga-controller';

interface IInitial {
  initialized: boolean;
  disabled: boolean;
  data: UserData | null
}
interface IActions extends ActionCreators<IInitial> {
  initialize: ActionCreator<InitializePayload>;
  getSelf: ActionCreator<GetSelfPayload>;
}

export const controller:Controller<IActions, IInitial> = create({
  prefix: 'testController',
  actions: ['initialize', 'getSelf'], // TYPE: "@testController-state/initialize" TYPE: "@testController-state/getSelf"
  initial: {
    initialized: false,
    disabled: true,
    data: {
      name: 'John',
      age: 30,
    }
  },
  subscriber: function * () {
    // ...
  },
});
```

```tsx title="ts" {15,16,17,18}
import { Controller, ActionCreators, ActionCreator, create } from 'redux-saga-controller';

interface IInitial {
  initialized: boolean;
  disabled: boolean;
  data: UserData | null
}
interface IActions extends ActionCreators<IInitial> {
  initialize: ActionCreator<InitializePayload>;
  getSelf: ActionCreator<GetSelfPayload>;
}

export const controller:Controller<IActions, IInitial> = create({
  prefix: 'defaultPrefix',
  actions: {
    initialize: 'INITIALIZE', // TYPE: "@defaultPrefix-state/INITIALIZE"
    getSelf: 'GET_SELF', // TYPE: "@defaultPrefix-state/GET_SELF"
  },
  initial: {
    initialized: false,
    disabled: true,
    data: {
      name: 'John',
      age: 30,
    }
  },
  subscriber: function * () {
    // ...
  },
}); 
```

</TabItem>
<TabItem value="js" label="JavaScript">

```jsx title="js" {12,13,14,15,16}
import { create } from 'redux-saga-controller';

export const controller = create(
  {
    // initial state of the controller
    initial: {
      initialized: false,
      disabled: true,
      data: {
        name: 'John',
        age: 30,
      }
    }, 
    prefix: 'defaultPrefix',
    actions: {
      data: 'DATA', // TYPE: "@defaultPrefix-state/DATA"
      initialize: 'INITIALIZE', // TYPE: "@defaultPrefix-state/INITIALIZE"
      updateData: 'UPDATE_DATA', // TYPE: "@defaultPrefix-state/UPDATE_DATA"
    },
    subscriber: function * () {
      // ...
    }
  },
);
```

```jsx title="js" {12}
import { create } from 'redux-saga-controller';

export const controller = create(
  {
    // initial state of the controller
    initial: {
      initialized: false,
      disabled: true,
      data: {
        name: 'John',
        age: 30,
      }
    }, 
    prefix: 'defaultPrefix',
    actions: ['initialize', 'updateData'], // TYPE: "@defaultPrefix-state/initialize", TYPE: "@defaultPrefix-state/updateData"
    subscriber: function * () {
      // ...
    }
  },
);
```

</TabItem>
</Tabs>

