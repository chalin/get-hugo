# Write about the package

One term for each concept, in docs, messages, test names, comments and commit
messages. The terms and their meanings have one home, the user docs'
[Terms page](../docs/terms.md). This page says which words they replace.

| Say                                    | Not                                       | Why                                                                     |
| -------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------- |
| get Hugo                               | fetch, install, keep                      | "Get" is the script's own verb, and it covers all that the script does. |
| the project has Hugo                   | Hugo is fetched, installed, cached, there | "Has" pairs with "get", and makes no claim about a location.            |
| the project's Hugo                     | the binary, a Hugo                        | Hugo is a proper noun: no article.                                      |
| Hugo's path                            | the cache path                            | "Cache" is only the name of a folder in that path.                      |
| download the archive                   | fetch                                     | The transfer is one step of getting Hugo.                               |
| install the package                    | install Hugo                              | "Install" is npm's step, and nothing of the package runs at install.    |
| in the project's `node_modules` folder | in the project                            | Hugo is not part of what the project owns: `npm ci` removes it.         |

## Examples

- A message: "this project has no Hugo 0.160.1. To get it, run:".
- A test's name: "makes no request when the project already has Hugo".
- A test group: "in a project that has no Hugo".
- A comment: "The path of the project's Hugo".

## Words kept in their plain sense

- "Keep", of bytes that stay on disk: "no bytes of an archive are kept".
- "Request", of any call to the network: a download is one kind.
- "Installed", of the package: "the installed package's `package.json`".

## Placeholders

Write a placeholder in uppercase, in italic code, and say what it stands for
where it first appears: _`X.Y.Z`_ is a Hugo version, _`REF`_ is a tag or a
commit's hash.
