# Get and run Hugo

`@docsy/get-hugo` is a dev dependency of your project. Its version is a Hugo
version: the package at _`X.Y.Z`_ gets Hugo _`X.Y.Z`_, standard edition, where
_`X.Y.Z`_ is a Hugo release such as `0.160.1`.

For the meaning of "project", "get" and "the project's Hugo" on this page, see
[Terms](terms.md).

## Add the package

In your project's `package.json`, name a tag or a commit of the package's
repository. _`REF`_ is a tag of the form `vX.Y.Z`, or a commit's hash:

```json
{
  "devDependencies": {
    "@docsy/get-hugo": "github:docsy/get-hugo#REF"
  }
}
```

Then install your project's dependencies as you usually do. Installing the
package runs nothing of it, so the project has no Hugo yet.

## Get Hugo

From the project's root, run:

```sh
node node_modules/@docsy/get-hugo/get.mjs
```

The script gets the Hugo of the package's version, and prints Hugo's path. The
project now has Hugo, in its `node_modules` folder. Run the script again and it
makes no request: it prints the same path.

`npm ci` empties `node_modules`, the project's Hugo with it. Get Hugo again
after each install. One script of your project can do both:

```json
{
  "scripts": {
    "setup": "npm ci && node node_modules/@docsy/get-hugo/get.mjs"
  }
}
```

## Run Hugo

Give your project a `hugo` script:

```json
{
  "scripts": {
    "hugo": "node node_modules/@docsy/get-hugo/run-hugo.mjs"
  }
}
```

Then run the project's Hugo with any arguments:

```sh
npm run hugo -- version
```

The script runs the project's Hugo and no other: not one on `PATH`. When the
project has no Hugo, the script exits with status 1 and prints the command that
gets it.

## From a workspace

A path is relative to the folder that a script runs in. From a workspace one
level below the project's root, call the scripts through `..`:

```json
{
  "scripts": {
    "hugo": "node ../node_modules/@docsy/get-hugo/run-hugo.mjs"
  }
}
```

A workspace has no Hugo of its own. It runs the project's Hugo, which is in the
root's `node_modules`.

## Change the Hugo version

Change _`REF`_ to the tag of another Hugo version, install, and get Hugo again.

If your project needs the Hugo version as a number, read the `version` of the
installed package's `package.json`. A fix of the package for Hugo _`X.Y.Z`_ has
the version `X.Y.Z-patch.N`: drop the `-patch.N`.
