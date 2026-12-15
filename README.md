# Mainline Pokémon data branch

This branch keeps the standalone documentation site and tools, but replaces Dragonscale gameplay data with a frozen canonical baseline through Pokémon Legends: Z-A and Mega Dimension.

- All 1,025 official species retain their Essentials species IDs. Canonical raw form indices are preserved; custom species, forms, types, moves, abilities, egg groups, innates, hybrid rules and egg-group combat bonuses are excluded.
- Each species/form uses its newest available mainline game's stats and learnsets; earlier games provide species absent from newer games. Z-A Reminder-only moves are marked Reminder. Form differences and cosmetic forms are retained from clean canonical records.
- New Z-A Mega forms without an official ability have no assigned ability. Historical Mega abilities remain available. The move table uses Gen 9 turn-based values; the site does not simulate Z-A cooldown mechanics.
- There are 18 standard types plus Stellar, whose Tera behavior is special. Eggs use the 15 standard egg groups, with no combat effects.
- Regional lists are official dex membership, including DLC dexes; membership does not establish wild encounter availability.
- Bespoke Dragonscale trainer blueprints are cleared. The reusable Essentials trainer classes remain; this branch does not claim to reproduce every official game's trainer teams.
- Existing graphics are kept as assets. Newly documented forms may need their official sprites added separately.

## Refreshing this branch

Run `Export Commands/export_all.cmd`, or `python scripts/export_all.py`. Export All and individual data exporters use `scripts/canonical/default-data.json.gz` and do not read the Essentials game or prompt for its path. They therefore cannot accidentally restore custom Dragonscale PBS data. Export All also resets trainer blueprints to empty. `--site-root` and individual `--output` remain supported. Re-exporting restores this frozen baseline, including replacing manual edits to generated data.

The bundled snapshot is self-contained and works offline. Its checksum, source URLs, source-file hashes, and baseline policies are in `scripts/canonical/sources.json`. See `scripts/canonical/README.md` for provenance and verification.

## Editor drafts

The Pokémon Editor remains available only in Developer Mode. This branch uses a separate browser draft key so saved Dragonscale drafts are not loaded into the canonical editor automatically. Downloaded draft JSON can still be imported explicitly. Unity import is a separate integration step.

## Running the site

Serve this folder with `python -m http.server 8000` (or `python3`) and open http://localhost:8000. Hosting requires only the site's static files; export scripts run separately.
