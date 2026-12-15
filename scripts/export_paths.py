"""Shared paths for exporters; the published site never needs the game project."""
from pathlib import Path


def add_export_paths(parser, site_root: Path) -> None:
    parser.add_argument('--game-root', type=Path,
                        help='Path to the source game project containing PBS and Graphics.')
    parser.add_argument('--site-root', type=Path, default=site_root,
                        help='Destination site folder (defaults to this site).')


def resolve_game_root(parser, game_root: Path | None, site_root: Path) -> Path:
    # Preserve convenient exports while the site still lives inside the old game.
    root = game_root.expanduser().resolve() if game_root else site_root.parent
    if not (root / 'PBS').is_dir():
        parser.error('Game source not found. Pass --game-root "path/to/Pokemon-Dragonscale".')
    return root
