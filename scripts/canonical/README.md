# Canonical baseline provenance

`default-data.json.gz` contains the complete generated mainline payloads, keyed by dataset name. `export_canonical_data.py` verifies its SHA-256 against `sources.json` before writing any output. The snapshot is intentional source data, not a cache; commit it with the manifest. It allows all export commands to work without the Essentials project or a network connection.

Sources:

- Scott’s Thoughts Pokémon Data: https://github.com/Scotts-Thoughts/pokemon-data — per-game species stats/learnsets through Legends: Z-A, Gen 9 move definitions, type chart, Mega Stone names, and regional Pokédex lists. Its README documents extraction and verification against games and other data projects.
- Pokémon Showdown: https://github.com/smogon/pokemon-showdown — cross-checking official form identities and metadata.
- Unmodified local Pokémon Essentials / Gen 9 pack backup records — existing IDs, form indices, form-specific descriptions/evolution metadata, abilities, items, and Essentials-compatible fields. The customized active PBS files were not used for species, abilities, or items. Dedicated canonical Gmax, cap Pikachu, Z/Max/Tera move and base trainer-class files supply those special records.

`sources.json` records hashes of the downloaded inputs and the clean backup files. The snapshot is the committed normalized baseline; refreshing upstream sources requires rebuilding and validating it rather than running the old custom-game export pipeline.

The baseline retains canonical IDs, removes ???-type placeholders and internal evolution proxy forms, checks species/form move, ability, item, egg-group, evolution and type references, and keeps core trainer class definitions without custom trainer teams. Mechanics absent from mainline (innates, custom egg-group bonuses, population limits, hybrid breeding) are disabled in the site rendering as well as omitted from the data.

Pokémon names and game data belong to Nintendo, Game Freak, and Creatures. Upstream project attribution is retained here; no ownership of the game data is claimed.
