# 0001. No comments in code; decisions live in ADRs

Status: Accepted

## Context

The codebase had grown a heavy prose comment style: doc comments above most functions and constants, plus JSX `{/* */}` notes. An audit found about 760 comments on roughly 1,440 comment-only lines. Most of them repeated what the code already said or had drifted from it. The few that mattered, the non-obvious decisions, were buried among the rest and scattered across files.

## Decision

- Code carries no comments. The local ESLint rule `local/no-comments` (`eslint-rules/no-comments.mjs`) reports every comment except tool directives: `eslint-*`, `@ts-*`, `prettier-ignore`, triple-slash references, `#__PURE__`/`#__NO_SIDE_EFFECTS__`, bundler magic comments such as `webpackIgnore`, coverage ignores and JSX pragmas.
- A decision the code can't show goes into an ADR here. Everything else is said with names and structure, or not at all.
- Hacky code doesn't get an apologetic comment. It gets a GitHub issue labelled `tech debt`.
- Existing comments sit behind a ratchet: ESLint bulk suppressions in `eslint-suppressions.json`. It records how many `local/no-comments` errors each file is allowed. New comments fail lint. When comments are deleted, `npx eslint --prune-suppressions` lowers the counts. Unpruned suppressions also fail lint, so a count can never quietly go back up.
- The `/delete-comment` skill (`.claude/skills/delete-comment/`) repeats the audit: classify, delete, file issues, write ADRs and prune the ratchet.

## Consequences

- JSDoc on the exported API of `registry/toolbelt/**` (component props, exported hooks and types) shows in the editors of people who install the toolbar through the shadcn CLI. Deleting it makes their experience worse. For now, such JSDoc is kept when it says something the name and type don't, and it stays under the ratchet. Whether to drop it for good, or to let the rule allow JSDoc on exports in `registry/`, is an open question.
- ESLint doesn't lint CSS, so the rule doesn't cover `app/globals.css` or `app/demo/demo.css`. Comments there are checked by hand in `/delete-comment`.
- Suppressions are counted per file, not per comment. Within a file that is still under its count, an old comment can be swapped for a new one without lint noticing.

## Where

`eslint-rules/no-comments.mjs`, `eslint.config.mjs`, `eslint-suppressions.json`, `.claude/skills/delete-comment/`.
