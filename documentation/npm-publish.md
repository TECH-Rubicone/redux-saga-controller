# Publish to NPM automatically with GitHub Actions

## The repository has workflows which run on each merge to `master`

### To publish the package

- Set the new `version` in `package.json` and `package-lock.json` (`npm version X.X.X --no-git-tag-version`) in your pull request
- Merge the pull request to `master`

### What the `NPM Publish` workflow does

- Reads `version` from `package.json`
- Does nothing when this version is already on NPM, so a merge without a new version publishes nothing
- Runs the checks and the build (`prepublishOnly`) and publishes the project to the NPM registry
- Creates the tag `X.X.X` and the GitHub release `vX.X.X` with generated notes, edit the notes on the Releases page if needed

### How the workflow is allowed to publish

- NPM trusts the workflow file `npm-publish.yml` of this repository (trusted publishing), no token is stored in the secrets
- It is set on npmjs.com: package `redux-saga-controller` → Settings → Trusted Publisher, with `npm publish` allowed
- If the workflow file is renamed, update the trusted publisher on npmjs.com too

### What the `Deploy docusaurus` workflow does

- Builds `website` and deploys it to GitHub Pages on each merge to `master`
- It can also be started manually from the Actions tab
