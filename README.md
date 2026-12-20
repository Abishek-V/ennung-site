# ennung-site

The landing page for [EnNunG](https://github.com/Abishek-V/ennung-dev): voice control for your
Mac, fully local. One static page, built with Astro and served by GitHub Pages.

The idea: the page's top edge is a MacBook screen's top edge. EnNunG's capsule grows out of the
notch when you hold Right Option (or the on-screen key) and replays one of four real commands,
following the app's own design plan (`ennung-ui-design-plan.md`): system fonts, macOS system
colours, and nothing that moves until you do something.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321/ennung-site/
npm run build      # type-checks, then writes dist/
```

## Where things are

- `src/components/Hero.astro`: the screen, notch, capsule, approval panel and desktop windows
- `src/scripts/demo.ts`: the replay (listening, heard, planning, run / ask / hold / blocked,
  working, result), keyboard and pointer input, the 30 s timeout and the level-4 hold
- `src/lib/commands.ts`: the four commands, taken from real spoken commands in EnNunG's logs
- `src/lib/levels.ts`: levels, modes and `decide()`, mirroring `src/ennung/safety/levels.py`
- `src/components/`: Install, Offline (Wi-Fi switch), Modes (segmented control), Numbers, Screens,
  Footer
- `src/styles/tokens.css`: the only file with colour values (macOS dark-appearance system
  colours under their AppKit names), the 4 pt grid and the spring curve

## Screenshots

Capture these with `ennung ui-demo` in the tool's repo, at 2x, and save them as PNGs in
`src/assets/screens/`. The section appears on its own once one exists; captions come from the
file names.

1. `01-listening.png`: the capsule listening, in the notch
2. `02-approval-panel.png`: a level-3 panel (a terminal command) on Balanced
3. `03-level-4-hold.png`: the level-4 panel with the hold ring part filled
4. `04-whole-plan.png`: a multi-step plan in one panel
5. `05-on-screen-card.png`: the menu bar's On screen card

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds with `withastro/action` and
publishes to Pages. In the repo's settings, set Pages → Source to "GitHub Actions".

Without a custom domain the site is at `https://abishek-v.github.io/ennung-site/`.

### Adding the custom domain

1. Buy the domain (for example `ennung.in`).
2. Add `public/CNAME` containing only the domain, such as `ennung.in`.
3. In the repo, Settings → Secrets and variables → Actions → Variables, add
   `SITE_URL` = `https://ennung.in` and `BASE` = `/`.
4. At the registrar, add four A records for `@`: `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153`, `185.199.111.153`, and a CNAME for `www` pointing to
   `abishek-v.github.io`.
5. Settings → Pages: enter the domain, wait for the check, then turn on Enforce HTTPS. Also verify
   the domain under your account's Settings → Pages, so nobody else can claim it.

## Updating the numbers

`src/components/Numbers.astro` holds the eval results. Copy them from `docs/eval-results.md` in
the tool's repo after each `ennung eval` run.

## Licence

Apache 2.0, like EnNunG.
