---
name: delete-comment
description: Audit and delete code comments in toolbelt. Classifies each comment as tautology, excuse, stale or decision record, deletes it, files GitHub issues for excuses, moves decisions into docs/adr, and prunes the no-comments lint ratchet. Use when asked to clean up or pay down comments, when `local/no-comments` suppressions should shrink, or on /delete-comment.
argument-hint: "[paths...]"
---

# Delete comments

toolbelt bans comments with the `local/no-comments` ESLint rule (`eslint-rules/no-comments.mjs`). Comments that were already there are allowed by a ratchet: ESLint bulk suppressions in `eslint-suppressions.json`, which records how many `local/no-comments` errors each file may have. The counts can only go down. This skill pays them down.

## 1. Scope

Work on the paths given as arguments. With no arguments, work on every file listed under `local/no-comments` in `eslint-suppressions.json`, plus CSS files (ESLint does not lint CSS, so check them by hand).

List the comments ESLint is currently suppressing:

```bash
f=$(mktemp) && echo '{}' > "$f" && npx eslint --suppressions-location "$f" <paths>
```

## 2. Estimate

Before deleting anything, count the lines that hold only a comment. These are whole-line comments, multi-line blocks and JSX `{/* */}` lines. A trailing comment after code removes no lines.

```bash
node .claude/skills/delete-comment/count-comment-lines.mjs [paths...]
```

Note the total and the per-directory breakdown for the report.

## 3. Classify every comment

Read the code around each comment before deciding. Pick exactly one category:

- **Tautology:** repeats what the names, types or values already say.
- **Excuse:** lets a hacky implementation get by, such as a workaround, a "for now", a magic number explained away, or duplicated logic justified.
- **Stale:** describes code or behaviour that no longer matches. Check this against the code; don't assume.
- **Decision record:** an important, non-obvious decision. Examples: why this approach beat the obvious one, a browser quirk worked around on purpose, or a constraint that comes from users' projects.

Never touch functional comments: `eslint-disable*`, `@ts-expect-error`, `@ts-ignore`, `prettier-ignore`, triple-slash references, `#__PURE__`, `webpackIgnore` and the like. The rule already lets these through (see `FUNCTIONAL` in the rule).

For files under `registry/toolbelt/**`, keep in mind that they ship into users' projects through the shadcn CLI. JSDoc on the exported API (props of exported components, exported hooks, functions and types) shows in users' editors. Keep it when it tells a user something the name and type don't. Delete it when it is tautological or stale. Report what you kept and why.

Where to draw the line:

- **Keep** JSDoc on a prop, field or hook that users set or read, when it gives a unit, an order, a default, what `null` means or how two props relate. Examples: `width` in px, `toolOrder` listing ids not in it after the rest, `defaultFrame` having to match the readout's.
- **Delete** a component's or constant's overview paragraph. Its behaviour belongs in the README and `/docs`, and its decisions in an ADR. Move any decision that no ADR has yet before deleting it.
- Check each kept comment against the code. A kept comment that no longer matches is stale.

## 4. Act

- **Tautology or stale:** delete it.
- **Excuse:** delete it and file an issue with `gh issue create --label "tech debt"`. Group related excuses into one issue. In the body, name the file and symbol (line numbers drift), quote the deleted comment, say what is hacky and suggest a fix.
- **Decision record:** delete it and move its content into an ADR under `docs/adr/`. First look for an existing ADR on the same topic and extend that one. Otherwise add `docs/adr/NNNN-kebab-title.md` using the next free number and the format in `docs/adr/README.md`, then add it to the index there. Group related decisions; save ADRs for decisions that really matter. If a "why" is only local and minor, a clearer name may carry it. If not, list it under an existing ADR's related decisions rather than writing a new ADR.

Change no code beyond removing comments, except to rename something local and trivial when that carries the meaning the comment did.

## 5. Ratchet and checks

```bash
npx eslint --prune-suppressions
```

```bash
npx prettier --write <touched files>
```

```bash
pnpm lint
```

```bash
pnpm typecheck
```

`pnpm lint` fails while suppressions are left over for comments you deleted. Pruning fixes that, so always prune. Never add new suppressions with `--suppress-rule` or `--suppress-all` to make lint pass. A new comment means a new decision for an ADR, a better name, or a deletion.

Run the count script again for the actual lines shed.

## 6. Commit

toolbelt commits straight to `main` with no branches or PRs. Commit the source changes, the ADRs and `eslint-suppressions.json` together, then push.

## 7. Report

- Counts per category: tautology, excuse, stale, decision record, kept public API, functional.
- Lines shed: estimated (step 2) and actual (step 5).
- Issues filed, with links.
- ADRs written or extended.
- Comments left, and why.
