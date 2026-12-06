# Application example for `redux-saga-controller`

[CodeSandbox Demo](https://codesandbox.io/s/app-example-ts-tyvv5)


## Link for local environments

### Linking `redux-saga-controller`
Go to the root folder of the project. Then link it locally.

```sh
cd ~/path/to/project/folder/redux-saga-controller
npm link
```

### Using Linked `redux-saga-controller`
Go to the `app-example-ts` folder of the project. Then use the locally linked package of `redux-saga-controller`.

```sh
cd app-example-ts
npm i
npm link redux-saga-controller
```

### Run app-example with locally linked `redux-saga-controller`
Go to the `app-example-ts` folder of the project, there is a minimal `vite` project. All commands provided by `vite` are available.

```sh
cd app-example-ts
npm run start
```

#### A possible problem with linking is the duplication of React under the root project as a peer dependency of the example project. It might be solved by removing `node_modules` of the parent project before running start for the example project.

#### To get updates from the parent project and use the latest local version of `redux-saga-controller`, do not forget to `build` it before ¯\\_(ツ)_/¯
