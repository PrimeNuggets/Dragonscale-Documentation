from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path


DEFAULT_INPUTS = [
    "PBS/moves.txt",
    "PBS/moves_zpower.txt",
    "PBS/moves_dynamax.txt",
    "PBS/moves_Gen_9_Pack.txt",
    "PBS/moves_terastal.txt",
    "PBS/moves_MAG.txt",
    "PBS/moves_dragonscale.txt",
]

SOURCE_LABELS = {
    "moves.txt": "Core",
    "moves_zpower.txt": "Z-Power",
    "moves_dynamax.txt": "Dynamax",
    "moves_Gen_9_Pack.txt": "Gen 9 Pack",
    "moves_terastal.txt": "Terastal",
    "moves_MAG.txt": "MAG",
    "moves_dragonscale.txt": "Dragonscale",
}


def parse_move_file(path: Path) -> list[dict]:
    entries: list[dict] = []
    current_move_id = None
    current_fields: dict[str, str] = {}

    with path.open("r", encoding="utf-8-sig") as handle:
        for line_number, raw_line in enumerate(handle, start=1):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("[") and line.endswith("]"):
                if current_move_id is not None:
                    entries.append(
                        {
                            "moveId": current_move_id,
                            "fields": current_fields,
                            "sourceFile": path.name,
                        }
                    )
                current_move_id = line[1:-1].strip()
                current_fields = {}
                continue
            if current_move_id is None:
                continue
            if "=" not in line:
                raise ValueError(
                    f"{path}:{line_number} has invalid PBS syntax: {raw_line.rstrip()}"
                )
            key, value = line.split("=", 1)
            current_fields[key.strip()] = value.strip()

    if current_move_id is not None:
        entries.append(
            {
                "moveId": current_move_id,
                "fields": current_fields,
                "sourceFile": path.name,
            }
        )

    return entries


def parse_flags(value: str | None) -> list[str]:
    if not value:
        return []
    return [flag.strip() for flag in value.split(",") if flag.strip()]


def parse_int(value: str | None) -> int | None:
    if value is None or value == "":
        return None
    try:
        return int(value)
    except ValueError:
        return None


def build_meta(entry: dict) -> dict:
    return {
        "sourceLabels": [
            SOURCE_LABELS.get(source_file, source_file)
            for source_file in entry["sourceFiles"]
        ]
    }


def merge_move_files(paths: list[Path]) -> list[dict]:
    merged_entries: list[dict] = []
    entries_by_move: dict[str, dict] = {}

    for path in paths:
        for parsed_entry in parse_move_file(path):
            move_id = parsed_entry["moveId"]
            existing = entries_by_move.get(move_id)
            if existing is None:
                merged_entry = {
                    "index": len(merged_entries),
                    "moveId": move_id,
                    "name": parsed_entry["fields"].get("Name", move_id.title()),
                    "sourceFiles": [parsed_entry["sourceFile"]],
                    "fields": dict(parsed_entry["fields"]),
                }
                merged_entries.append(merged_entry)
                entries_by_move[move_id] = merged_entry
                continue
            existing["fields"].update(parsed_entry["fields"])
            existing["name"] = existing["fields"].get("Name", existing["name"])
            if parsed_entry["sourceFile"] not in existing["sourceFiles"]:
                existing["sourceFiles"].append(parsed_entry["sourceFile"])

    merged_entries.sort(key=lambda entry: (entry["name"].lower(), entry["moveId"]))

    for index, entry in enumerate(merged_entries):
        entry["index"] = index
        fields = entry["fields"]
        entry["flags"] = parse_flags(fields.get("Flags"))
        entry["power"] = parse_int(fields.get("Power"))
        entry["accuracy"] = parse_int(fields.get("Accuracy"))
        entry["totalPP"] = parse_int(fields.get("TotalPP"))
        entry["priority"] = parse_int(fields.get("Priority"))
        entry["effectChance"] = parse_int(fields.get("EffectChance"))
        entry["category"] = fields.get("Category")
        entry["type"] = fields.get("Type")
        entry["target"] = fields.get("Target")
        entry["functionCode"] = fields.get("FunctionCode")
        entry["meta"] = build_meta(entry)

    return merged_entries


def build_output_payload(source_paths: list[Path]) -> dict:
    move_entries = merge_move_files(source_paths)
    return {
        "generatedAtUtc": datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "sourceFiles": [path.as_posix() for path in source_paths],
        "moveCount": len(move_entries),
        "movesByMoveId": {entry["moveId"]: entry["index"] for entry in move_entries},
        "moves": move_entries,
    }


def write_javascript(payload: dict, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    content = (
        "window.dragonscaleData = window.dragonscaleData || {};\n"
        f"window.dragonscaleData.moveIndex = {json.dumps(payload, indent=2)};\n"
    )
    output_path.write_text(content, encoding="utf-8", newline="\n")


def main() -> int:
    from export_canonical_data import run_if_mainline
    if run_if_mainline('move'):
        return 0
    from export_paths import add_export_paths, resolve_game_root

    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Export Dragonscale PBS move data into a JavaScript file."
    )
    parser.add_argument(
        "--input",
        action="append",
        dest="inputs",
        default=[],
        help="Relative path to an input PBS file. Can be repeated.",
    )
    parser.add_argument(
        "--output",
        default="data/move-data.js",
        help="Output path relative to --site-root, or an absolute path.",
    )
    add_export_paths(parser, site_root)
    args = parser.parse_args()
    repo_root = resolve_game_root(parser, args.game_root, site_root)

    input_paths = [repo_root / path for path in (args.inputs or DEFAULT_INPUTS)]
    missing = [path for path in input_paths if not path.is_file()]
    if missing:
        missing_paths = ", ".join(path.as_posix() for path in missing)
        raise FileNotFoundError(f"Missing input PBS file(s): {missing_paths}")

    payload = build_output_payload(input_paths)
    output_path = args.site_root / args.output
    write_javascript(payload, output_path)
    print(f"Exported {payload['moveCount']} move entries to {output_path.as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
