# Get and run Hugo

The package's version is a Hugo version: the package at _`X.Y.Z`_ gets Hugo
_`X.Y.Z`_, standard edition. In your project's `package.json`, name a tag or a
commit of the package's repository as _`REF`_, where a tag has the form
`vX.Y.Z`, and call the package's two commands from your scripts:

```json
{
  "devDependencies": {
    "@docsy/get-hugo": "github:docsy/get-hugo#REF"
  },
  "scripts": {
    "setup": "npm ci && get-hugo",
    "hugo": "run-hugo"
  }
}
```

`npm run setup` installs your dependencies and gets Hugo, and
`npm run hugo -- version` runs it. A workspace's scripts call the two commands
by the same names.

Call the commands by name in npm scripts only. Never run `npx get-hugo` or
`npx run-hugo`: on npm those names are not this package's.

## What the commands do

- `get-hugo` downloads the Hugo of the package's version from Hugo's release on
  GitHub, for the system that it runs on. It refuses an archive that does not
  match its SHA-256 in the release's checksums file.
- It puts Hugo under `node_modules/.cache/@docsy/get-hugo/`, and prints Hugo's
  path. When the project already has that Hugo, it makes no request.
- It makes a failed request again, up to three times.
- `npm ci` empties `node_modules`, Hugo with it: get Hugo after each install.
- `run-hugo` runs the project's Hugo with the arguments given, and its exit
  status is Hugo's.
- It never runs another Hugo, such as one on `PATH`. When the project has no
  Hugo, it exits with status 1 and prints the command that gets it.

## Requirements

Node.js 26 or later, and the system's `tar`; on macOS, `pkgutil` too.
