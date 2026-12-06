<div align="center">

<a href="https://shimanto.xyz"><img src=".github/assets/banner.jpg" alt="shimanto: build your own brand HQ. Website, store, admin panel, customer portal and an AI that runs the shop." width="100%"></a>

<h3>The open-source code behind <a href="https://shimanto.xyz">shimanto.xyz</a>.<br>Fork it and build your own.</h3>

<p>
A personal website, a Gumroad-style store you own, an admin panel, a customer portal<br>
and an MCP server so any AI can run the shop. One TypeScript monorepo, MIT licensed.
</p>

<p>
<a href="https://shimanto.xyz"><b>Live site</b></a> ·
<a href="#-what-you-can-build"><b>Features</b></a> ·
<a href="#-quick-start"><b>Quick start</b></a> ·
<a href="#-make-it-yours"><b>Make it yours</b></a> ·
<a href="docs/DEPLOY.md"><b>Deploy</b></a>
</p>

<p>
<a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-8fd464?style=flat-square&labelColor=0e0f0c"></a>
<a href="https://github.com/shimentosh/shimanto/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/shimentosh/shimanto/ci.yml?branch=main&style=flat-square&labelColor=0e0f0c&label=CI"></a>
<img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-2e9bf7?style=flat-square&labelColor=0e0f0c&logo=typescript&logoColor=white">
<img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-f3efe4?style=flat-square&labelColor=0e0f0c&logo=nextdotjs&logoColor=white">
<img alt="NestJS" src="https://img.shields.io/badge/NestJS-API-ff7059?style=flat-square&labelColor=0e0f0c&logo=nestjs&logoColor=white">
<img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-f4e311?style=flat-square&labelColor=0e0f0c">
</p>

</div>

---

## Why this exists

Social platforms are rented. Your site, your store and your customer list are owned. This repo is
everything I use to run my own corner of the internet: the site people read, the store they buy
from, the portal where they download what they bought, and the admin where I run it all. It's not
a template or a demo. It's the real production code, and now it's yours to build on.

**Good fit if you are:**

- a **creator or founder** who sells software, ebooks, templates, courses or source code and wants to keep the customer relationship;
- a **developer or agency** who needs a solid starting point for a site plus store plus admin, without paying per sale;
- **learning** how a production TypeScript monorepo fits together: payments, webhooks, jobs, auth, emails, tests and Docker.

## ✨ What you can build

<table>
<tr>
<td width="50%" valign="top">

### 🌐 A website that's fully yours

- Home, work and case studies, blog, playbooks and a tools directory
- Product sales pages, including long-form landing pages in two languages (English and Bangla)
- Site search, RSS feed, sitemap, light and dark themes
- Pages and copy live in code (TSX), so there's no CMS to host or pay for
- Next.js 16 App Router with Server Components by default

</td>
<td width="50%" valign="top">

### 🛒 A store with no platform fees

- Sell **software, digital products, source code, ebooks, templates and courses**
- Cart checkout, sale prices and coupons
- **Automatic offers** like "first 100 buyers pay $9", with a live "7 of 100 left" count
- Free products, 100% coupons and free-access links all use the same order pipeline
- Reviews, held for your approval before they go live

</td>
</tr>
<tr>
<td valign="top">

### 💳 Get paid your way

- **Stripe** for cards and **PayPal**, both confirmed by verified webhooks
- **Manual methods** such as bKash or bank transfer, confirmed by you in the admin
- Prices in more than one currency (for example USD and BDT)
- An order is only marked paid by a verified webhook or an admin, never by the success page

</td>
<td valign="top">

### 📦 Deliver automatically

- Private files from Cloudflare R2 (or any S3) through **5-minute signed download links**
- **Sell access to private GitHub repos**: a GitHub App sends the invitation
- Manual deliveries for licence keys or installs
- A refund or cancellation takes the access back

</td>
</tr>
<tr>
<td valign="top">

### 👤 A customer portal

- Orders, downloads and GitHub connection in one place
- Support tickets with email replies
- Sign in with a password or a one-time email link
- 20+ branded transactional emails through Resend, each logged and sent only once

</td>
<td valign="top">

### 🧭 An admin to run everything

- Dashboard, orders, products, customers, files, coupons and reviews
- **Leads**: a kanban for enquiries from the contact form, plus follow-ups for people who ordered but never paid
- Analytics and sales reports, with GA4, GTM and Meta Pixel plus Conversions API behind cookie consent
- Roles, API keys, an email log and an audit log

</td>
</tr>
<tr>
<td colspan="2" valign="top">

### 🤖 Let an AI run the store

A built-in **MCP server** lets Claude, ChatGPT, Cursor, n8n or your own bot work with the store
through the admin API: create products, set discounts, make payment links, check orders, answer
tickets, follow up leads and pull sales reports. Use it hosted at `/mcp` with nothing to install,
or locally over stdio. Every key has an access level (**full**, **sales & support** or
**read-only**), so a support bot can't touch your prices. Setup: [`apps/mcp/README.md`](apps/mcp/README.md).

</td>
</tr>
</table>

## 🖼️ Screens

<table>
<tr>
<td width="50%"><a href="https://shimanto.xyz"><img src=".github/assets/screen-home.jpg" alt="Home page"></a><p align="center"><sub><b>Home</b>: who you are and what you build</sub></p></td>
<td width="50%"><a href="https://shimanto.xyz/content-os"><img src=".github/assets/screen-contentos.jpg" alt="Product landing page"></a><p align="center"><sub><b>Landing page</b>: a full sales page for one product</sub></p></td>
</tr>
<tr>
<td><a href="https://shimanto.xyz/products"><img src=".github/assets/screen-products.jpg" alt="Store"></a><p align="center"><sub><b>Store</b>: every product, with live prices and offers</sub></p></td>
<td><a href="https://shimanto.xyz/checkout?items=content-os"><img src=".github/assets/screen-checkout.jpg" alt="Checkout"></a><p align="center"><sub><b>Checkout</b>: automatic offers, card, PayPal and manual methods</sub></p></td>
</tr>
<tr>
<td><a href="https://shimanto.xyz/blog"><img src=".github/assets/screen-blog.jpg" alt="Blog"></a><p align="center"><sub><b>Blog</b>: notes written in code, with RSS and search</sub></p></td>
<td><a href="https://shimanto.xyz/tools"><img src=".github/assets/screen-tools.jpg" alt="Tools directory"></a><p align="center"><sub><b>Tools</b>: a directory of the apps and extensions you make</sub></p></td>
</tr>
</table>

## 🧩 How it fits together

<img src=".github/assets/architecture.png" alt="Visitors, buyers, your team and AI bots use four apps (web, portal, admin, mcp). All four talk to one NestJS API, which uses Postgres, Redis, R2, Stripe, PayPal, bKash, Resend, a GitHub App and GA4/Meta." width="100%">

| Path              | What                                                      | Dev URL                               |
| ----------------- | --------------------------------------------------------- | ------------------------------------- |
| `apps/web`        | Public site: Next.js 16 (App Router, RSC), Tailwind v4    | http://localhost:3100                 |
| `apps/api`        | REST API: NestJS (ESM), Prisma, OpenAPI                   | http://localhost:4000 (docs: `/docs`) |
| `apps/admin`      | Store admin panel (Next.js)                               | http://localhost:3101                 |
| `apps/portal`     | Customer portal (Next.js)                                 | http://localhost:3102                 |
| `apps/mcp`        | MCP server for AI clients (stdio; also hosted by the API) |                                       |
| `packages/ui`     | Design tokens, Tailwind theme, shared components          |                                       |
| `packages/types`  | Shared zod schemas and enums                              |                                       |
| `packages/sdk`    | Typed API client, generated from the OpenAPI spec         |                                       |
| `packages/config` | ESLint, TypeScript and Prettier presets                   |                                       |
| `infra/`          | Docker Compose dev services, Dockerfiles                  |                                       |

## 🚀 Quick start

You need **Node 24** (see `.nvmrc`; 22.12 or newer works), **pnpm 11** (`corepack enable` picks up
the pinned version) and **Docker** with Compose v2.

```bash
git clone https://github.com/shimentosh/shimanto.git my-hq && cd my-hq
pnpm i
cp apps/api/.env.example apps/api/.env          # set ADMIN_EMAIL / ADMIN_PASSWORD (12+ chars)
cp apps/web/.env.example apps/web/.env.local
docker compose up -d                             # Postgres, Redis, S3 storage, Mailpit
pnpm db:migrate                                  # create the tables
pnpm db:seed                                     # create the first super admin
pnpm dev:all                                     # web :3100, admin :3101, portal :3102, api :4000
```

Open http://localhost:3100 for the site and http://localhost:3101 for the admin. Every email sent
in development lands in Mailpit at http://localhost:8025.

<details>
<summary><b>Local services and ports</b></summary>

| Service     | Port(s)                                  | Used for                         |
| ----------- | ---------------------------------------- | -------------------------------- |
| Postgres 18 | 5432                                     | Everything the API stores        |
| Redis 8     | 6379                                     | Job queue (emails, revalidation) |
| RustFS (S3) | 9000 (API), 9001 (console)               | File storage                     |
| Mailpit     | 1025 (SMTP), http://localhost:8025 inbox | Every email sent in dev          |

If something on your machine already uses these ports, set `POSTGRES_HOST_PORT`,
`REDIS_HOST_PORT`, `STORAGE_HOST_PORT` or `STORAGE_CONSOLE_HOST_PORT` in a root `.env` (see
`.env.example`) and match the URLs in `apps/api/.env`. The dev ports are pinned to 3100–3102
because 3000–3002 are often taken; change them in each app's `package.json`.

</details>

<details>
<summary><b>Paid checkout in development (optional)</b></summary>

Free products work with no setup. For paid checkout, add Stripe test keys to `apps/api/.env`, or
paste them in **Admin → Settings → Payments**:

```bash
STRIPE_SECRET_KEY=sk_test_...
stripe listen --forward-to localhost:4000/v1/webhooks/stripe   # prints STRIPE_WEBHOOK_SECRET=whsec_...
```

PayPal, manual methods, R2, Resend and the GitHub App are covered in [`docs/COMMERCE.md`](docs/COMMERCE.md).

</details>

## 🎨 Make it yours

The code is yours to use. Shimanto's name, logo, photos and personal writing are not, so swap in
your own before you go live. Here's where everything lives:

| To change                   | Edit                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| Words on the pages          | `apps/web/src/content/*.ts`: `home.ts`, `navigation.ts`, `posts.ts`, `case-studies.ts`, `tools.ts` … |
| Pages and layout            | `apps/web/src/app/**`                                                                                |
| Colours, fonts and radius   | `packages/ui/src/styles/tokens.css`                                                                  |
| Logo, icons and photos      | `apps/web/public/brand`, `apps/web/public/me`                                                        |
| Domains and site URL        | `NEXT_PUBLIC_SITE_URL` and friends in each app's `.env` (see the `.env.example` files)               |
| Products, prices and offers | **Admin → Products** and **Admin → Coupons**, no code needed                                         |
| Payment methods             | **Admin → Settings → Payments**                                                                      |
| Tracking (GA4, GTM, Meta)   | **Admin → Settings** plus the `NEXT_PUBLIC_*` IDs, see [`docs/ANALYTICS.md`](docs/ANALYTICS.md)      |

Then ship it: [`docs/DEPLOY.md`](docs/DEPLOY.md) walks through a single-VPS deploy on Dokploy from
[`docker-compose.prod.yml`](docker-compose.prod.yml), with every environment variable explained.

## 🛠️ Scripts

| Command                             | Does                                                              |
| ----------------------------------- | ----------------------------------------------------------------- |
| `pnpm dev`                          | Web and API in watch mode                                         |
| `pnpm dev:all`                      | Every app (web, api, admin, portal)                               |
| `pnpm build`                        | Build everything (Turborepo, cached)                              |
| `pnpm lint` / `pnpm typecheck`      | ESLint / `tsc --noEmit` across the workspace                      |
| `pnpm test`                         | Unit tests (Vitest)                                               |
| `pnpm test:e2e`                     | API e2e tests against a real Postgres (`<db>_test`, auto-created) |
| `pnpm check`                        | Format check, lint, typecheck, test and build (what CI runs)      |
| `pnpm db:migrate` / `pnpm db:seed`  | Prisma migrations / create the first admin                        |
| `pnpm openapi`                      | Regenerate `packages/sdk/openapi.json` and the SDK types          |
| `pnpm format`                       | Prettier write                                                    |
| `pnpm infra:up` / `pnpm infra:down` | Start or stop the Docker services                                 |

<details>
<summary><b>Docker images</b></summary>

```bash
docker build -f infra/docker/api.Dockerfile -t shimanto-api .
docker build -f infra/docker/next.Dockerfile --build-arg APP=web -t shimanto-web .   # or APP=admin / APP=portal
```

All images use `turbo prune` for lean builds, run as a non-root user and have healthchecks. The
API container applies pending migrations on start and creates the first super admin when
`ADMIN_EMAIL` / `ADMIN_PASSWORD` are set.

</details>

## 📚 Docs

| Doc                                              | What's inside                                                              |
| ------------------------------------------------ | -------------------------------------------------------------------------- |
| [`docs/COMMERCE.md`](docs/COMMERCE.md)           | The order pipeline, emails, and setting up Resend, R2, payments and GitHub |
| [`docs/ANALYTICS.md`](docs/ANALYTICS.md)         | Events, attribution, consent, GA4, GTM and Meta                            |
| [`docs/DEPLOY.md`](docs/DEPLOY.md)               | Production on a VPS with Dokploy, domains and every variable               |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Colour, type, shape and components                                         |
| [`docs/DECISIONS.md`](docs/DECISIONS.md)         | Why things are built the way they are                                      |
| [`apps/mcp/README.md`](apps/mcp/README.md)       | Connecting Claude, ChatGPT or any MCP client to the store                  |

## 🤝 Contributing

Issues and pull requests are welcome, from typo fixes to new payment providers. Read
[`CONTRIBUTING.md`](CONTRIBUTING.md) first; the short version:

- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org). Husky runs lint-staged and commitlint for you.
- **TypeScript** is strict everywhere, with `noUncheckedIndexedAccess`.
- **Secrets** live only in `.env` files, which git ignores. Each app ships a `.env.example`.
- **API changes**: run `pnpm openapi` afterwards. A test fails if the committed spec is out of date.
- Run `pnpm check` before you open a PR.

Found a security issue? Please don't open a public issue. See [`SECURITY.md`](SECURITY.md).

## 📄 License

[MIT](LICENSE). Use it, change it, sell what you build with it. A link back to
[shimanto.xyz](https://shimanto.xyz) is appreciated, never required.

<div align="center">
<br>
<sub>Built by <a href="https://shimanto.xyz">Shimanto</a>. If this saves you a few months, a ⭐ helps others find it.</sub>
</div>
