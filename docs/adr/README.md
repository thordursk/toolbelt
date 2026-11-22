# Architecture decision records

toolbelt keeps no comments in code; the `local/no-comments` lint rule enforces it. A decision that the code can't show on its own is written down here instead. Each record covers one topic and groups the decisions that belong to it.

## Index

- [0001. No comments in code; decisions live in ADRs](0001-no-comments-in-code.md)
- [0002. The toolbelt's UI stays out of the host page](0002-toolbelt-ui-stays-out-of-the-host-page.md)
- [0003. The Viewport tool frames the app in a same-origin iframe](0003-viewport-frames-the-app-in-a-same-origin-iframe.md)
- [0004. The dock is only as long as its content, and never shifts](0004-the-dock-is-only-as-long-as-its-content.md)
- [0005. Windows persist, popovers pass, and tooltips are timed by the toolbelt](0005-windows-popovers-and-tooltips.md)
- [0006. Persisted state goes through useSyncExternalStore with stable snapshots](0006-persisted-state-through-use-sync-external-store.md)
- [0007. Performance is measured in-page, without app code, and rated against published thresholds](0007-performance-monitoring.md)
- [0008. Design tokens are read from the rendered page, not from config](0008-design-tokens-are-read-from-the-page.md)
- [0009. Screenshots redraw the DOM with modern-screenshot](0009-screenshots-redraw-the-dom.md)
- [0010. Icons are placeholders that the shadcn CLI swaps on install](0010-icon-placeholders-swapped-by-the-shadcn-cli.md)
- [0011. The toolbelt follows the project's shadcn theme tokens](0011-follow-the-projects-shadcn-theme.md)
- [0012. The site draws the toolbelt in close-up and runs it for real only in frames](0012-the-site-shows-the-toolbelt.md)

## Format

Name each record `NNNN-kebab-title.md`, numbered in order. When a decision changes, update its record rather than adding a contradicting one; a record that no longer holds is marked superseded.

```markdown
# NNNN. Title

Status: Accepted

## Context

What forces are at play, and what makes the obvious approach wrong here.

## Decision

What we do, and the rules that follow from it.

## Consequences

What this costs, and what to keep in mind when changing the code.

## Where

Files and symbols the decision lives in.
```
