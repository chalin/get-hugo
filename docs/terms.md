# Terms

These pages, the scripts' messages and the tests use each of these words in one
sense only.

- **Project**: the npm root whose `node_modules` folder holds the package. A
  workspace below it is part of the project.
- **Get** Hugo: all that `get.mjs` does. Afterwards, the project **has** Hugo.
- **The project's Hugo**: that copy of Hugo, of the package's version.
- **Hugo's path**: where the project's Hugo is, in the project's `node_modules`
  folder.
- **Download**: the transfer of an archive from Hugo's release. A **request** is
  any call to the network.
- **Install**: npm's step. A project installs the package; it gets Hugo.

## In use

- "Install your dependencies, then get Hugo."
- "The project has no Hugo yet."
- "`get.mjs` prints Hugo's path."
- "`run-hugo.mjs` runs the project's Hugo."
- "When the project already has Hugo, `get.mjs` makes no request."
