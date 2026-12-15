"""Copy the graphics referenced by site JavaScript into the standalone site."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import shutil
from export_paths import add_export_paths, resolve_game_root


def main() -> int:
    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    add_export_paths(parser, site_root)
    args = parser.parse_args()
    game_root = resolve_game_root(parser, args.game_root, site_root)
    references = set()
    scripts = list(site_root.glob('*.js'))
    for folder in ('pokemon', 'trainers', 'items', 'game'):
        scripts.extend((site_root / folder).glob('*.js'))
    for script in scripts:
        references.update(re.findall(r'[\'"]\.\./assets/graphics/([^\'"\n]+)', script.read_text(encoding='utf-8')))
    # Check all source paths before copying anything.
    missing = [path for path in references if not (game_root / 'Graphics' / path).exists()]
    if missing:
        parser.error('Missing graphics: ' + ', '.join(sorted(missing)))
    copies = []
    for path in sorted(references):
        source = game_root / 'Graphics' / path
        target = args.site_root / 'assets' / 'graphics' / path
        if source.is_dir():
            copies.extend((file, target / file.relative_to(source))
                          for file in source.rglob('*') if file.is_file())
        else:
            copies.append((source, target))
    for directory in {target.parent for _, target in copies}:
        directory.mkdir(parents=True, exist_ok=True)

    def copy_asset(pair):
        source, target = pair
        shutil.copyfile(source, target)

    print(f"Copying {len(copies)} graphics files...", flush=True)
    with ThreadPoolExecutor(max_workers=16) as executor:
        list(executor.map(copy_asset, copies))
    print(f'Synced {len(references)} graphics paths to {args.site_root / "assets" / "graphics"}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
