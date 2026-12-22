# Systems Ledger

Keep the technical broadsheet layout, hairlines, condensed Big Shoulders headlines, Newsreader text, Plex Mono marginalia and vermillion accents. Lead with the role over the Oxford rule. The masthead carries the name and has a dedicated fallback for SOURAV.

[render.js](render.js) owns the ledger sections and outcomes band. Follow the [portfolio guide](../../../shared/portfolio/CLAUDE.md) for content, interaction and print. Above 1320px, `--rail` positions the margin notes centred vertically. Run outcomes between the rails, edge to edge without them. Keep solid paper behind the photo stamp for dark-theme legibility.

Newsreader also serves v3 and v4. Generate each `-core.woff2` from its sibling with FontTools `pyftsubset`, the core Unicode range in [portfolio-type.css](../../../shared/portfolio-type.css), `--layout-features=*` and `--flavor=woff2`. Keep subsets disjoint. Check their union and advance widths against the source.
