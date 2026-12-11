# Develop and test

## Set up

- Use the Node.js version that `.nvmrc` names.
- Run `npm run install:safe`. The package has no dependency, so this installs
  nothing: it checks that the manifest and the lock agree.

## Test

```sh
npm test
```

The tests need the network and, for now, macOS. One run downloads Hugo three
times, about 36 MB each time, from Hugo's release on GitHub.

- `test/get.test.mjs`: `get.mjs`. It gets Hugo once, in a scratch project, and
  most tests read that one run. To show that a second run makes no request, it
  runs `get.mjs` behind a proxy that refuses every connection. To show that the
  system's tool unpacks, it gets Hugo again in a project whose
  `node_modules/.bin` holds stand-ins for a dependency's `pkgutil` and `tar`. To
  show that a fix of the package gets its Hugo's version, it gets Hugo once
  more, in a project that holds the package as version `X.Y.Z-patch.1`.
- `test/run-hugo.test.mjs`: `run-hugo.mjs`, in two groups: a project that has no
  Hugo, and a project that has Hugo. The second group uses a stand-in,
  `test/stand-in-hugo.sh`, at Hugo's path, since `run-hugo.mjs` does not check
  the project's Hugo. Its first argument says what it does: print its arguments,
  wait for a signal and name it, or end by a signal.
- `test/package-contents.test.mjs`: the list of files that the package holds.
- `test/scratch-project.mjs`: test support. It makes a scratch project that
  holds the package as npm installs it, so that a test runs a script by its
  installed path.
- `test/stand-in-network.mjs`: test support. Loaded before `get.mjs`, it answers
  each request with the outcome that a test lists, in place of the network, and
  ends every wait at once: the tests of failed requests and of a refused archive
  download nothing and wait for nothing.

## Practice

- A behaviour starts as a test that is seen to fail.
- Code that is known to be temporary carries a `FIXME:` comment, and an item
  under [Not built yet](README.md#not-built-yet).
- A file that the package is to hold is named in `files` of `package.json` and
  in the pack test. Users count on that list.
