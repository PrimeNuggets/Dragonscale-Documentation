"""Refresh all website data and graphics from the original game project."""
import argparse
from pathlib import Path
import subprocess
import sys
from export_paths import add_export_paths, resolve_game_root


def main() -> int:
    from export_canonical_data import run_if_mainline
    if run_if_mainline():
        return 0
    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    add_export_paths(parser, site_root)
    args = parser.parse_args()
    game_root = resolve_game_root(parser, args.game_root, site_root, prompt=True)
    scripts = Path(__file__).resolve().parent
    for script in sorted(scripts.glob('export_*_data.py')) + [scripts / 'sync_assets.py']:
        subprocess.run([sys.executable, str(script), '--game-root', str(game_root),
                        '--site-root', str(args.site_root.resolve())], check=True)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
