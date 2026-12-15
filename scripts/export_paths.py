"""Shared source configuration for the standalone website's exporters."""
import json
from pathlib import Path

CONFIG_NAME = 'export-settings.json'


def add_export_paths(parser, site_root: Path) -> None:
    parser.add_argument('--game-root', type=Path,
                        help='Path to the Essentials game containing PBS and Graphics; saves it for future exports.')
    parser.add_argument('--site-root', type=Path, default=site_root,
                        help='Destination site folder (defaults to this site).')


def valid_game_root(root: Path) -> bool:
    return (root / 'PBS').is_dir() and (root / 'Graphics').is_dir()


def save_game_root(site_root: Path, root: Path) -> None:
    (site_root / CONFIG_NAME).write_text(
        json.dumps({'game_root': str(root)}, indent=2) + '\n', encoding='utf-8')


def resolve_game_root(parser, game_root: Path | None, site_root: Path,
                      *, prompt: bool = False) -> Path:
    if game_root is not None:
        root = game_root.expanduser().resolve()
        if not valid_game_root(root):
            parser.error('The Essentials game folder must contain both PBS and Graphics.')
        save_game_root(site_root, root)
        return root

    config = site_root / CONFIG_NAME
    if config.exists():
        try:
            saved = json.loads(config.read_text(encoding='utf-8'))['game_root']
            if not isinstance(saved, str) or not saved.strip():
                raise ValueError('Empty game path')
            root = Path(saved).expanduser().resolve()
            if valid_game_root(root):
                return root
            print(f'The saved Essentials game folder is no longer available: {root}')
        except (OSError, ValueError, KeyError, TypeError) as error:
            print(f'Could not read {CONFIG_NAME}: {error}')

    if not prompt:
        parser.error('Run Export All first to save the Essentials game folder, or pass --game-root.')

    while True:
        try:
            entered = input('Essentials game folder (containing PBS and Graphics): ').strip().strip('"').strip("'")
        except (EOFError, KeyboardInterrupt):
            parser.error('No game folder selected. Run Export All interactively or pass --game-root.')
        if not entered:
            print('Enter the full path to the Essentials game folder.')
            continue
        root = Path(entered).expanduser().resolve()
        if not valid_game_root(root):
            print('That folder must contain both PBS and Graphics. Please try again.')
            continue
        save_game_root(site_root, root)
        print(f'Saved Essentials game folder in {config}')
        return root
