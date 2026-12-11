# The two scripts

The package has two scripts at its root, `get.mjs` and `run-hugo.mjs`, and
declares a command for each: `get-hugo` and `run-hugo`. It declares no install
script. A project calls a command by name in an npm script, or a script by path.
A call by path, written with forward slashes, works under `sh` and under
`cmd.exe`.

Call the commands by name in npm scripts only:

- Never run `npx get-hugo` or `npx run-hugo`. On npm those names are not this
  package's, and `npx` asks the registry for a package of that name.
- Check that no other dependency of your project supplies a command of the same
  name.

For how a project uses them, see [Get and run Hugo](use.md).

## `get.mjs`

In an npm script, `get-hugo`. By path:

```sh
node node_modules/@docsy/get-hugo/get.mjs
```

- It takes no argument, and gets the Hugo of the package's own version. An
  argument is an error.
- It downloads, from that version's release of Hugo on GitHub, the archive for
  the system that it runs on: whichever system the release has an archive for.
  On macOS, that is the archive for the machine's architecture when the release
  has one, else the universal one.
- It refuses an archive that does not match its SHA-256 in the release's
  checksums file. The project then has no Hugo.
- It puts Hugo at `node_modules/.cache/@docsy/get-hugo/X.Y.Z/hugo`, `hugo.exe`
  on Windows, in the `node_modules` folder that holds the package. That is
  Hugo's path.
- On success it prints Hugo's path on standard output, and nothing else there.
  The path is absolute.
- When the project already has that Hugo, it makes no request, prints the path
  and succeeds.
- A request that fails is made again, up to three times, after waits of 1, 5 and
  10 seconds: one that gets no whole response, or a response of status 408, 429
  or 5xx. Each failed try is a line on standard error. Any other status is final
  at once, and so is an archive that does not match its SHA-256.
- A request that keeps failing ends in a non-zero exit status, with the cause on
  standard error. The package sets no time limit of its own.

## `run-hugo.mjs`

In an npm script, `run-hugo [HUGO_ARGS]`. By path:

```sh
node node_modules/@docsy/get-hugo/run-hugo.mjs [HUGO_ARGS]
```

_`HUGO_ARGS`_ are the arguments for Hugo, such as `build --minify`.

A site outside the project calls the command by its path, one word:
_`PROJECT`_`/node_modules/.bin/run-hugo`, where _`PROJECT`_ is the project's
root.

- It runs the project's Hugo with the arguments given, on the caller's own input
  and output.
- Its exit status is Hugo's.
- When a signal ends Hugo, which then has no exit status, its own is 128 plus
  the signal's number, as a shell reports it.
- On macOS and Linux, a `SIGINT`, `SIGTERM` or `SIGHUP` that it receives is
  passed on to Hugo. On Windows, a console event reaches Hugo by itself.
- It never runs another Hugo: not one on `PATH`, and not one that the project
  has for another Hugo version.
- When the project does not have that Hugo, it exits with status 1. Standard
  error names the Hugo version and gives the command that gets it. That command
  works as printed, from the folder that the script ran in.
- It does not check the project's Hugo again at each run, and it has no
  override. A project that wants another Hugo points its own `hugo` script at
  it.

## What a project may count on

- Nothing of the package runs at install.
- The package holds its two scripts, a module that they share, its manifest, its
  license and its readme, and nothing else.
- No bytes of an archive are kept before the archive has matched its SHA-256.
  The limit: the archive and the checksums file come from the same release, so
  the check catches a damaged download, not a release whose files were replaced.
- What unpacks the archive is the system's own tool, never a command that one of
  the project's dependencies supplies.
- When the project has no Hugo, that is an error, never a search.

## Requirements

- Node.js 26 or later.
- The system's `tar`. On macOS, `pkgutil` too.
- Checked on macOS, Linux and Windows. It may work wherever Hugo's release has
  an archive.

## What the package does not do

- Get Hugo's extended edition, or any tool but Hugo.
- Provide an install script, an override or a fallback.
- Share Hugo between projects: each project has its own.
