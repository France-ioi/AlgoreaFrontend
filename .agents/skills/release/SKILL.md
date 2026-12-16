---
name: release
description: Cut a new AlgoreaFrontend release - changelog entry from merged PRs, version bump, commit, tag, push and GitHub release. Use when the user wants to release, bump the version, tag, or write a changelog entry.
---

# Release

Run every step in order. Write the changelog, wait for the user's confirmation (step 6), then commit it, push the tag and `master`, and create the GitHub release. Report the version, entries, and release URL when the release exists.

A **stop** ends the run: report the reason, and leave anything not yet committed, pushed, or published as it is.

## 1. Verify state

```bash
git branch --show-current
git status --porcelain
git fetch origin
git rev-list --left-right --count master...origin/master
```

Stop unless: on `master`, empty porcelain output, and the count is `0	0` (local `master` neither ahead of nor behind `origin/master`).

## 2. Read current version

The latest section heading at the top of `CHANGELOG.md`:

```
## [vX.Y.Z](https://github.com/France-ioi/AlgoreaFrontend/compare/vA.B.C...vX.Y.Z) - YYYY-MM-DD
```

Stop if this version differs from `git describe --tags --abbrev=0` (the changelog is out of sync with the tags). The version lives only in the changelog and the tags: `package.json` has none.

## 3. Collect changes

```bash
git log --oneline --merges $(git describe --tags --abbrev=0)..HEAD
git log --oneline $(git describe --tags --abbrev=0)..HEAD
```

Stop if there is no commit since the last tag. For each merged PR, `gh pr view <number> --json title,body` gives the context the merge commit lacks.

Write one entry per meaningful change:

- the **user-facing impact** (what a learner, teacher or content author sees or can do), or the deployment impact (new config key, newer backend required), not the implementation;
- concise plain English, starting with a lowercase verb or noun phrase (`- add ...`, `- fix ...`, `- item parameters: ...`);
- no PR or commit links (older entries have them; new ones do not).

Skip internal-only changes (refactors, CI, tests, dependency bumps) unless they visibly affect reliability or performance. If only internal changes remain, the release is a patch with the single entry `- internal maintenance`.

## 4. Decide the version bump

| Changes | Bump |
|---|---|
| Only fixes, small visual corrections, dependency bumps, internal improvements | patch (x.y.**Z+1**) |
| Any new user-visible feature, page, option or behaviour change, or a new deployment requirement (new config key, newer backend version) | minor (x.**Y+1**.0) |
| A sweeping change that may deserve a major (redesign, dropped feature, incompatible config) | minor, and name that choice in the final summary |

When in doubt between patch and minor, pick minor.

## 5. Update CHANGELOG.md

Insert the new section right after the `# Changelog` header and its subtitle line, before the previous latest section. Exact layout (blank line after the heading and after the bullets):

```
## [vX.Y.Z](https://github.com/France-ioi/AlgoreaFrontend/compare/vA.B.C...vX.Y.Z) - YYYY-MM-DD

- entry one
- entry two

```

Leave the rest of the file untouched. The date is today.

## 6. Get confirmation

Show the user the new version, the bump reason (and any major-bump note from step 4), and the new changelog section, then end the turn and wait for their reply. Nothing is committed, tagged, pushed or published before the user explicitly approves this proposal.

- Approval: continue with step 7.
- Requested changes: edit `CHANGELOG.md` and ask again.
- Refusal: stop, leaving the `CHANGELOG.md` edit uncommitted.

Skip this step only when the user's request explicitly says to release without confirmation (for example "release without asking").

## 7. Commit, tag and push

Run, with the real version:

```bash
VERSION=X.Y.Z; git add CHANGELOG.md && git commit -m "Release $VERSION" && git tag -a -m "Release v$VERSION" v$VERSION && git push origin v$VERSION && git push origin master
```

This commits the changelog, creates the annotated tag, and pushes the tag and `master`. If any part fails, stop and report the output. Leave retries, tag deletion, and force pushes to the user.

Done when `HEAD` is the release commit, `git ls-remote --tags origin vX.Y.Z` shows the tag, and `master` is pushed.

## 8. GitHub release

The tag triggers CI (build, upload of the versioned assets and Sentry sourcemaps, ops notification). CI does not create the GitHub release; this step does, without waiting for CI. Confirm the tag is on `origin`, write the new section's bullets to the notes file, and create the release only when that file is non-empty:

```bash
VERSION=X.Y.Z; git ls-remote --tags origin v$VERSION && awk '/^## /{n++; next} n==1 && NF' CHANGELOG.md > /tmp/release-notes-v$VERSION.md && test -s /tmp/release-notes-v$VERSION.md && gh release create v$VERSION --verify-tag --title "Release $VERSION" --notes-file /tmp/release-notes-v$VERSION.md
```

No assets are attached. `gh` marks the release as the latest. Done when `gh release view vX.Y.Z` returns the release URL and its body is those bullets. End with the version, the entries, the release URL, and any major-bump note from step 4.
