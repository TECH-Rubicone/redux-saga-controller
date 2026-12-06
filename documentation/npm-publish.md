# Publish to NPM automatically with GitHub Actions

## The repository has a workflow for automatic npm publishing

### To publish the package just create a new release and set up

- Tag version: X.X.X
- Release title vX.X.X
- Describe a release (Add release notes)

### When publishing a release, trigger a workflow
- In the build, first, check out the branch the release is targeting
- Update the version in package.json based on the release tag
- Build the project and run tests to make sure everything works
- Publish the project to an NPM registry
- Push the version change to GitHub
