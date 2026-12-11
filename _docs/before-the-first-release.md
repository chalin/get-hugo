# Before the first release

<!-- FIXME: temporary. Drop this page, and its line in README.md, once a version
is tagged and pushed. -->

How a project on the same machine uses the package while the repository has no
pushed tag: from a local clone, by local tags.

## Name the clone in the project

In the project's `package.json`, name the clone and a tag. _`PATH_TO_CLONE`_ is
the clone's absolute path, and _`X.Y.Z`_ a Hugo version:

```json
{
  "devDependencies": {
    "@docsy/get-hugo": "git+file://PATH_TO_CLONE#vX.Y.Z"
  }
}
```

The project's lock names a commit's hash, not the tag. `npm ci` installs that
commit, and does not look at the tag again.

## One local tag for each Hugo version

- `v0.160.1` is the base version. It points at the head of the working branch,
  whose manifest says `0.160.1`.
- A tag for another Hugo version points at a commit that only the tag holds:
  that head, plus a change of the version in `package.json` and
  `package-lock.json`.
- The tags are lightweight and local.

## Move the tags

Move them when the project needs newer code of the package, not at each commit.
From the working branch's worktree, for the base version and for `0.166.0`:

```sh
git tag -f v0.160.1 HEAD
git worktree add --detach ../get-hugo-0.166.0 HEAD
cd ../get-hugo-0.166.0
npm version 0.166.0 --no-git-tag-version
git commit -a -m "Set the version to 0.166.0"
git tag -f v0.166.0
cd -
git worktree remove ../get-hugo-0.166.0
```

Then, in the project's lock, change the dependency's hash to the tag's new
commit, and install.

A lock entry written by hand also needs the package's `bin` entry: `npm ci`
links the two commands from the lock, not from the package's manifest.

## Cautions

- **Never push these tags.** A plain `git push` does not send them;
  `git push --tags` does.
- **A clone's tags are shared by all of its worktrees.** Before the first tag,
  check that no other work in the clone uses the same names.
- **A moved tag leaves its old commit unreachable**, for any version but the
  base. A lock that still names that commit may no longer install: change the
  hash in the same step as the move.
- **A lock does not follow a tag.** A project sees newer code of the package
  only once its lock names the new commit.
