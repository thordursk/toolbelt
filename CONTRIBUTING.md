# Contributing to toolbelt

Thanks for helping out. Bug reports, ideas for tools and pull requests are all welcome.

## Before you start

- For a bug, open an issue with what you did, what you expected and what happened. A link to a repo or a short snippet helps a lot.
- For a new built-in tool or a bigger change, open an issue first so we can agree on the shape before you write the code.
- Small fixes (typos, docs, obvious bugs) can go straight to a pull request.

## Setup

You need Node.js 22 or later and pnpm 10.

```bash
pnpm install
pnpm dev
```

The site runs on http://localhost:3000, with `/docs`, `/demo` and `/playground`. While it runs, you can install any registry item into another project to try it there:

```bash
pnpm dlx shadcn@latest add http://localhost:3000/r/<name>.json
```

## Where things live

- `registry/toolbelt/`: the source of everything people install. Each item is listed in `registry.json`.
- `app/`: the site, docs, demo and playground.
- `docs/adr/`: architecture decision records.
- `eslint-rules/`: the project's own lint rules.

## Conventions

- **No comments in code.** The `local/no-comments` lint rule fails on new ones. Say it with names and structure. If a decision can't be read from the code, write it down in an ADR in `docs/adr/` instead. See [ADR 0001](docs/adr/0001-no-comments-in-code.md).
- **Record decisions.** If your change makes or changes a design decision, add or update an ADR. The [ADR README](docs/adr/README.md) has the format.
- **Mark the toolbelt's own UI.** Anything it draws, including portalled pieces, carries `data-toolbelt-ui`, so tools like Screenshot and Performance leave it out. Use the toolbelt's own primitives, not the project's `components/ui`. See [ADR 0002](docs/adr/0002-toolbelt-ui-stays-out-of-the-host-page.md).
- **Add a test** when you fix a bug or add behaviour that can be tested.
- Prettier formats the code: run `pnpm format`.

## Before you open a pull request

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

CI runs the same checks on every pull request. Keep each pull request to one change, and say in the description what it does and how you checked it. A screenshot or short recording helps for anything visual.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
