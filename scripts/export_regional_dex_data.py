from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path


DEFAULT_INPUT = "PBS/regional_dexes.txt"
REGION_DEFINITIONS = [
    {"sectionId": 0, "key": "kanto", "name": "Kanto"},
    {"sectionId": 1, "key": "johto", "name": "Johto"},
    {"sectionId": 2, "key": "hoenn", "name": "Hoenn"},
    {"sectionId": 3, "key": "sinnoh", "name": "Sinnoh"},
    {"sectionId": 4, "key": "unova", "name": "Unova"},
    {"sectionId": 5, "key": "kalos", "name": "Kalos"},
    {"sectionId": 6, "key": "alola", "name": "Alola"},
    {"sectionId": 7, "key": "galar", "name": "Galar"},
    {"sectionId": 8, "key": "paldea", "name": "Paldea"},
]


def parse_regional_dex_entry_id(entry_id: str) -> tuple[str, int]:
    raw_entry_id = entry_id.strip()
    if "_" in raw_entry_id:
        species_id, maybe_form_index = raw_entry_id.rsplit("_", 1)
        if maybe_form_index.isdigit():
            return species_id, int(maybe_form_index)
    return raw_entry_id, 0


def parse_regional_dex_file(path: Path) -> dict[int, list[str]]:
    sections: dict[int, list[str]] = {}
    current_section_id: int | None = None

    with path.open("r", encoding="utf-8-sig") as handle:
        for line_number, raw_line in enumerate(handle, start=1):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("[") and line.endswith("]"):
                section_text = line[1:-1].strip()
                try:
                    current_section_id = int(section_text)
                except ValueError as exc:
                    raise ValueError(
                        f"{path}:{line_number} has invalid regional dex section header: {raw_line.rstrip()}"
                    ) from exc
                sections.setdefault(current_section_id, [])
                continue

            if current_section_id is None:
                raise ValueError(
                    f"{path}:{line_number} contains dex entries before any section header."
                )

            sections[current_section_id].extend(
                species_id.strip()
                for species_id in line.split(",")
                if species_id.strip()
            )

    return sections


def build_output_payload(input_path: Path) -> dict:
    parsed_sections = parse_regional_dex_file(input_path)
    regions = []

    for region_definition in REGION_DEFINITIONS:
        species_ids = parsed_sections.get(region_definition["sectionId"], [])
        entries = [
            {
                "regionalDex": index + 1,
                "dexEntryId": species_id,
                "speciesId": parse_regional_dex_entry_id(species_id)[0],
                "rawFormIndex": parse_regional_dex_entry_id(species_id)[1],
            }
            for index, species_id in enumerate(species_ids)
        ]
        regions.append(
            {
                "sectionId": region_definition["sectionId"],
                "key": region_definition["key"],
                "name": region_definition["name"],
                "speciesCount": len(entries),
                "speciesIds": species_ids,
                "entries": entries,
            }
        )

    return {
        "generatedAtUtc": datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "sourceFiles": [input_path.as_posix()],
        "regionCount": len(regions),
        "regionsByKey": {
            region_entry["key"]: index for index, region_entry in enumerate(regions)
        },
        "regions": regions,
    }


def write_javascript(payload: dict, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    content = (
        "window.dragonscaleData = window.dragonscaleData || {};\n"
        f"window.dragonscaleData.regionalDexIndex = {json.dumps(payload, indent=2)};\n"
    )
    output_path.write_text(content, encoding="utf-8", newline="\n")


def main() -> int:
    from export_canonical_data import run_if_mainline
    if run_if_mainline('regional-dex'):
        return 0
    from export_paths import add_export_paths, resolve_game_root

    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Export Dragonscale regional dex data into a JavaScript file."
    )
    parser.add_argument(
        "--input",
        default=DEFAULT_INPUT,
        help="Relative path to the regional dex PBS file.",
    )
    parser.add_argument(
        "--output",
        default="data/regional-dex-data.js",
        help="Output path relative to --site-root, or an absolute path.",
    )
    add_export_paths(parser, site_root)
    args = parser.parse_args()
    repo_root = resolve_game_root(parser, args.game_root, site_root)

    input_path = repo_root / args.input
    if not input_path.is_file():
        raise FileNotFoundError(f"Missing input PBS file: {input_path.as_posix()}")

    payload = build_output_payload(input_path)
    output_path = args.site_root / args.output
    write_javascript(payload, output_path)
    print(
        f"Exported {payload['regionCount']} regional dex entries to {output_path.as_posix()}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
