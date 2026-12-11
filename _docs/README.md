# Maintainer docs

For whoever maintains this repository.

- [Develop and test](develop.md): the setup, the tests, and what each test file
  is for.
- [Write about the package](writing.md): the terms to use in docs, messages,
  test names and comments, and the words that they replace.
- [Before the first release](before-the-first-release.md): how a project on the
  same machine uses the package from a local clone, by local tags. Temporary.

User docs are under [`docs/`](../docs/README.md).

## Not built yet

<!-- FIXME: each item is marked FIXME where the code falls short. Drop this
section, and the notes that point to it, when the list is empty. -->

The [user docs](../docs/README.md) describe the package as designed. The code
falls short of them in these ways:

- `get.mjs` downloads the macOS archive only. It does not get Hugo on Linux or
  on Windows.
- `get.mjs` does not check the archive against its SHA-256.
- `get.mjs` does not make a failed request again.
- `get.mjs` does not drop the `-patch.N` of a fix's version from Hugo's path.
- `run-hugo.mjs` passes no signal on to Hugo.
- The package is checked on macOS only.
- No version is tagged and pushed.
