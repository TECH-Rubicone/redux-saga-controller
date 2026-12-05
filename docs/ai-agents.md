---
sidebar_position: 7
---

# AI agents

If you write code with an AI assistant (Claude Code, Cursor, Copilot and others), give it the documentation made for agents. It is shorter than these pages and has the rules an assistant usually breaks.

## Files

| File | What is inside |
|:--|:--|
| [`/llms-full.txt`](pathname:///llms-full.txt) | The complete reference in one file: API, rules, patterns, TypeScript. |
| [`/llms.txt`](pathname:///llms.txt) | Short description and links to all pages of the documentation. |

Both files follow the [llms.txt](https://llmstxt.org/) convention.

## How to use

**In a chat.** Give the link to the assistant:

```text
Read https://redux-saga-controller.js.org/llms-full.txt and use redux-saga-controller for this feature.
```

**In a project.** Add the rules to the file your assistant reads on start (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules` and so on):

```md
## redux-saga-controller

This project uses redux-saga-controller for redux state and sagas of features.
Reference: https://redux-saga-controller.js.org/llms-full.txt

- One feature is one controller: `create({ prefix, actions, initial, subscriber })`.
- Each controller has a unique `prefix`.
- Do not write reducers, action types or action creators for a feature. Change the state with `updateCtrl` and `clearCtrl`.
- `updateCtrl` merges only the first level of the state.
- Subscribe on actions by `controller.action.name.TYPE`.
- Connect a controller in one component with `useController`. In other components use `useControllerData` and `useControllerActions`.
- Actions from the hooks are already wrapped with `dispatch`.
- Do not update a controller in `finally` of a saga without a check of `cancelled()`.
```

## What an assistant usually does wrong

| Mistake | Right way |
|:--|:--|
| Writes a reducer and action types for a feature | The controller already has them, use `updateCtrl` and `clearCtrl` |
| Calls `dispatch(actions.load())` in a component | `actions.load()`, the actions from the hooks are already wrapped |
| Calls `useController` in several components for one controller | `useController` in one, `useControllerData` and `useControllerActions` in others |
| Forgets `prefix` or copies it from another controller | A unique `prefix` for each controller |
| Updates a nested field with `updateCtrl({ data: { age: 31 } })` | Pass the whole nested object, `updateCtrl` merges only the first level |
| Builds the action type as a string | `controller.action.name.TYPE` |

The reasons of each rule are explained in [How it works](/docs/Introductions/how-it-works).
