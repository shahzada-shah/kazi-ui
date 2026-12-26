# Releasing a version

Nothing goes to npm until a person approves it. GitHub builds the package and leaves it in npm's waiting room, and no npm password or key is kept in GitHub.

1. Raise `version` in [`package/package.json`](../package/package.json) and say what changed in [the changelog](../package/CHANGELOG.md).
2. On GitHub, open Actions, Release, and run it.
3. On npmjs.com, open Staged Packages, look at what is inside and approve it.

[Back to the docs](README.md)
