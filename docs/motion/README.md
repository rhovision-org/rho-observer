# Evidence before a read

The [live Observer dashboard](https://rhovision-org.github.io/rho-observer/) displays the public read-only testnet reports and separately provides six interactive decision examples. The evidence-flow illustration below uses two hypothetical scenarios, not current network measurements:

1. A and B report block 842, while C is missing. The two comparable responses agree, but only two of three configured sources are covered. Observer withholds a read anchor (HTTP 503).
2. A and B report block 842 and C reports block 841. With full fresh coverage, matching network/shard identity, and a verified justification path through every reported identity, Observer can select block 841 (HTTP 200).

Heights alone do not establish ancestry: the raw justification path must be verified against content hashes and signatures. Conflicting, stale or unresolved observations also withhold the anchor. Read the [full read-anchor rules](../READ-ANCHOR.md).

[Static storyboard](evidence-flow.png) · [SVG source](evidence-flow.svg)

The self-contained SVG uses a short decorative evidence pulse; all decision text is visible when animation is unsupported, and reduced-motion settings disable the pulse. The animation lasts at most 4.4 seconds. The static PNG is rendered from that SVG:

```sh
inkscape evidence-flow.svg --export-type=png --export-filename=evidence-flow.png --export-width=800
```

The original radar study (`overview.gif`, `overview.png`, `render.py`) remains in the repository as a separate historical illustration. It is not used by the current README.
