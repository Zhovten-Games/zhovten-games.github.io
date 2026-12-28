# Zhovten Games

Public studio site and multilingual publication archive for Zhovten Games.

Current release line: `v0.5.1`.

The author directory follows the reviewed Master-CV projections and lists
Oksana first. Public policies cover AI use, licensing, privacy, and terms in
all four locales; the social preview uses the studio logo.

Additional verification commands: `npm run typecheck` (browser and Worker
targets) and `npm run audit:production`. The full dependency-audit findings and
governance review are recorded in
`governance/reviews/2026-09-28-profiles-policies.md`.

Public source projection: [Zhovten-Games/zhovten-games.github.io/site](https://github.com/Zhovten-Games/zhovten-games.github.io/tree/main/site).

The first publication restores the verified LinkedIn history, preserves source
dates and authorship, classifies durable materials as announcements, notes,
research notes, development logs, cases, or external articles, and publishes
complete English, Ukrainian, Russian, and Japanese editions.

## Site structure

- English: `/`
- Ukrainian: `/uk/`
- Russian: `/ru/`
- Japanese: `/ja/`
- sitemap index: `/sitemap.xml`
- locale maps: `/sitemaps/{en|uk|ru|ja}.xml`
- recommendations: `/{locale}/reviews/` and `/{locale}/reviews/{review-id}/`
- governance hub: `/{locale}/governance/`
- public policies: `/{locale}/governance/{ai-policy,licensing,privacy-policy,terms-of-use}/`

English is the canonical editorial source for this revision. Ukrainian is the
`x-default` public edition. Every published item has the same slug, source date,
authorship, and external-reference identity across all four locales.

## Content inventory

The archive contains 16 publications, 13 project records, 2 author records, and 5 professional recommendations.
The two recovered external wrappers preserve the Canon Horror DOI corpus and
Oksana Dubinetska's Inrium article. The temporary January postponement notice is
kept in the source history and deliberately excluded from the public archive.
The previously unnamed external project is published under the public-safe title
Untitled Science-Fiction Comic Project; its confidential name and URL remain
withheld. QUOKKA / ADDUCATES retains its NDA-limited contract record. These two
records may be absent from other CV and profile projections.

Project cards always come from the shared catalogue. Joint project descriptions
synthesize both founders’ current Master CV and LinkedIn records, with explicit
role attribution and public-safe scope. Personal recommendations have a shared
source entity, source dates, original English text, explicitly marked translations,
and linked project cards only where relevant. Reviews may cover non-game work.
The decision and all publication dates are recorded in
`governance/content-publication-register.json`.

## Governance

The Code Constitution is connected at `.constitution/` and pinned to
`220dc9c286ae06f8b6ed60cdda75112eed0408ed`.

The shared repository licensing policy is connected at `.licensing-policy/`
and pinned to `6e4c2627717c079827ed4aa9044a5346b3ea3ddb` (`v1.0.0`).

Project-specific candidate acts:

- `governance/PROFILE.md` — completed P01–P18 Founding Profile;
- `governance/legislation/DEVELOPMENT.md` — optimized website development and
  publication regulation;
- `governance/acts.json` — candidate act registry;
- `LICENSE.md` — scoped licensing declaration.

These acts remain candidates until the named human founders ratify a frozen
revision. Automated creation, successful tests, and publication do not replace
human ratification.

## Development

Requirements: Node.js 22.13 or later and npm.

```bash
git submodule update --init --recursive
npm ci
npm test
```

`npm test` builds the Vinext site and verifies rendered routes, locale parity,
SEO and sitemap isolation, valid HTML document boundaries, public-source build
identity, content decisions, licensing, and submodule pins. `npm run lint`
provides the separate lint gate. The Zhovten Games site has no adopted WARDEN
command; its procedural status is recorded as `N/A`. Implementation changes
use the complete local suite. Small content/documentation changes use the
proportionate checks in Development Regulation ZG-R02a, without reopening
unchanged Constitution or legislation reviews. Licence, public-policy,
governance, and system changes are outside that content-only shortcut.

## Licensing

The repository uses a scoped licensing map:

- original editorial materials and non-brand documentation: CC BY-SA 4.0;
- original code, tests, schemas, configuration, and reusable templates: MIT;
- names, logos, trademarks, and visual identity: all rights reserved;
- third-party materials: their upstream terms.

See `LICENSE.md` and the pinned `.licensing-policy/` submodule.
