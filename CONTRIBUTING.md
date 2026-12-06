# Contributing

Thanks for helping. Bug fixes, docs, new payment providers and better tests are all welcome.

## Before you start

- For anything bigger than a small fix, open an issue first so we can agree on the approach.
- Search existing issues and pull requests to avoid doing the same work twice.

## Set up

Follow the [Quick start](README.md#-quick-start) in the README. You need Node 24, pnpm 11 and
Docker.

## Making a change

1. Fork the repo and create a branch from `main`.
2. Keep the change focused: one fix or feature per pull request.
3. If you change the API, run `pnpm openapi` so the committed spec and SDK types stay in sync.
4. Add or update tests where it makes sense (`pnpm test`, `pnpm test:e2e`).
5. Run `pnpm check` (format, lint, typecheck, test and build). CI runs the same thing.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org), for example
`fix(checkout): keep the coupon when the cart changes`. Husky and commitlint check this for you.

## Code style

- TypeScript is strict everywhere, with `noUncheckedIndexedAccess`.
- React Server Components by default; client components only for interaction or motion.
- Secrets only in `.env` files. Never commit a real key.

## Licence

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
