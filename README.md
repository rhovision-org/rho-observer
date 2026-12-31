# Rho Observer project site

This static site is the public introduction to [Rho Observer](https://github.com/rhovision-org/rho-observer). The instrument presents six local hypothetical cases. It does not query nodes or the Observer service, and is not a replacement for the actual Rust implementation. The public read-only observation endpoint is linked separately.

- `index.html` — accessible explanatory page and initial missing-source example.
- `site.d7ff827133c5ceec.css` — responsive, reduced-motion presentation.
- `instrument.bc5303cc5865a943.mjs` — local scenario descriptions and interaction.
- `test.mjs` — six expected illustrative decisions and unknown fixture rejection.

Validate using `node test.mjs`. Serve locally via a static HTTP server to exercise the controls. The site uses no remote assets or runtime network calls; document links navigate only on reader action. Its design citation is pinned to Dan Connolly's original commit.

The Pages branch is separate from `main` and does not change the Observer service, tests or release artifacts. See LICENSE and NOTICE.

HTML references content-addressed static assets. On changes, give the modified asset a new SHA-256-derived filename and update HTML and the test import in the same commit; retain old filenames for already-cached documents.
