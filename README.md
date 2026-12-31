# Rho Observer project site

The public introduction to [Rho Observer](https://github.com/rhovision-org/rho-observer) opens with the current read-only Testnet observation. It refreshes the public Observer report every 15 seconds while visible and labels old or unavailable reports instead of presenting them as current.

Dan Connolly describes the underlying lightweight watcher pattern in his [pinned Rholo deployment note](https://git.inference.coop/dckc/mad-skills/src/commit/bb9265c90fc9b39c21ee6e3164cad52eb8be2563/rholo-node-cloudflare/SKILL.md): a Worker polling the HTTP status and last-finalized-block endpoints without a Container. The existing Observer service already polls those endpoints. The Pages UI displays its aggregate report and does not run a node, submit transactions, certify consensus, or select a read anchor.

- `index.html` — live reports, six distinct local scenarios, architecture and source links.
- `site.f421bd923cbd63df.css` — responsive, reduced-motion presentation.
- `live.0dc2bae5828d0fb7.mjs` — strict report classification, expiry and bounded read-only refresh.
- `instrument.bc5303cc5865a943.mjs` — local illustrative decisions, independent of live data.
- `test.mjs` and `test-live.mjs` — scenario and live-report tests.

Run `node test.mjs` and `node --test test-live.mjs`; serve locally via a static HTTP server for interactive browser checks. The only runtime request goes to the published Observer JSON endpoint over HTTPS, with omitted credentials and no redirects. This branch is separate from `main` and does not change the Observer service or its release artifacts.

HTML references content-addressed static assets. On changes, use a new SHA-256-derived filename and update the HTML in the same commit; retain old filenames for already-cached documents. See LICENSE and NOTICE.
