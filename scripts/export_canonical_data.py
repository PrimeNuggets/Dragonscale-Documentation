"""Re-export this branch's frozen mainline baseline without reading game PBS files."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path

KEYS = {'pokemon': 'pokemonIndex', 'move': 'moveIndex', 'ability': 'abilityIndex',
        'item': 'itemIndex', 'type': 'typeIndex', 'regional-dex': 'regionalDexIndex',
        'trainer-type': 'trainerTypeIndex'}


def is_mainline(site_root: Path) -> bool:
    return (site_root / 'scripts/canonical/default-data.json.gz').is_file()


def export_snapshot(site_root: Path, destination: Path, kind: str | None = None,
                    output: str | None = None) -> None:
    snapshot = site_root / 'scripts/canonical/default-data.json.gz'
    manifest = json.loads((snapshot.parent / 'sources.json').read_text(encoding='utf-8'))
    if hashlib.sha256(snapshot.read_bytes()).hexdigest() != manifest['snapshotSha256']:
        raise ValueError('Canonical snapshot checksum mismatch; restore the snapshot and manifest together.')
    payloads = json.loads(gzip.decompress(snapshot.read_bytes()).decode('utf-8'))
    for name in ([kind] if kind else KEYS):
        path = destination / (output or f'data/{name}-data.js')
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text('window.dragonscaleData = window.dragonscaleData || {};\n'
                        f'window.dragonscaleData.{KEYS[name]} = '
                        + json.dumps(payloads[name], indent=2, ensure_ascii=False) + ';\n',
                        encoding='utf-8', newline='\n')
        print(f'Exported canonical {name} data to {path}')
    if kind is None:
        path = destination / 'data/trainer-blueprint-exports.js'
        path.write_text('window.dragonscaleData = window.dragonscaleData || {};\n'
                        'window.dragonscaleData.trainerBlueprintExports = [];\n', encoding='utf-8')


def run_if_mainline(kind: str | None = None) -> bool:
    source = Path(__file__).resolve().parents[1]
    if not is_mainline(source):
        return False
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site-root', type=Path, default=source)
    parser.add_argument('--game-root', help='Accepted for launcher compatibility; unused for mainline exports.')
    if kind:
        parser.add_argument('--output', help='Output path relative to --site-root, or absolute.')
    args = parser.parse_args()
    export_snapshot(source, args.site_root, kind, getattr(args, 'output', None))
    return True


if __name__ == '__main__':
    run_if_mainline()
