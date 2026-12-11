# Develop and test

## Set up

- Use the Node.js version that `.nvmrc` names.
- Run `npm run install:safe`. The package has no dependency, so this installs
  nothing: it checks that the manifest and the lock agree.

## Test

```sh
npm test
```

The tests need the network and, for now, macOS. One run downloads Hugo once,
about 36 MB, from Hugo's release on GitHub.

- `test/get.test.mjs`: `get.mjs`. It gets Hugo once, in a scratch project, and
  every test reads that one run. To show that a second run makes no request, it
  runs `get.mjs` behind a proxy that refuses every connection.
- `test/run-hugo.test.mjs`: `run-hugo.mjs`, in two groups: a project that has no
  Hugo, and a project that has Hugo. The second group uses a stand-in, a shell
  script at Hugo's path, since `run-hugo.mjs` does not check the project's Hugo.
- `test/package-contents.test.mjs`: the list of files that the package holds.
- `test/scratch-project.mjs`: test support. It makes a scratch project that
  holds the package as npm installs it, so that a test runs a script by its
  installed path.

## Practice

- A behaviour starts as a test that is seen to fail.
- Code that is known to be temporary carries a `FIXME:` comment, and an item
  under [Not built yet](README.md#not-built-yet).
- A file that the package is to hold is named in `files` of `package.json` and
  in the pack test. Users count on that list.
