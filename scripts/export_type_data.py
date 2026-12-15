from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path


DEFAULT_INPUTS = [
    "PBS/types.txt",
    "PBS/types_stellar.txt",
    "PBS/types_dragonscale.txt",
]

LIST_FIELDS = {"Weaknesses", "Resistances", "Immunities"}


def parse_type_file(path: Path) -> list[dict]:
    entries = []
    current_type = None
    current_fields: dict[str, str] = {}

    with path.open("r", encoding="utf-8-sig") as handle:
        for line_number, raw_line in enumerate(handle, start=1):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("[") and line.endswith("]"):
                if current_type:
                    entries.append(
                        {
                            "typeId": current_type,
                            "fields": current_fields,
                            "sourceFile": path.name,
                        }
                    )
                current_type = line[1:-1].strip()
                current_fields = {}
                continue
            if current_type is None:
                continue
            if "=" not in line:
                raise ValueError(
                    f"{path}:{line_number} has invalid PBS syntax: {raw_line.rstrip()}"
                )
            key, value = line.split("=", 1)
            current_fields[key.strip()] = value.strip()

    if current_type:
        entries.append(
            {
                "typeId": current_type,
                "fields": current_fields,
                "sourceFile": path.name,
            }
        )
    return entries


def parse_list_field(value: str | None) -> list[str]:
    if not value:
        return []
    return [part.strip() for part in value.split(",") if part.strip()]


def merge_type_files(paths: list[Path]) -> list[dict]:
    merged_entries: list[dict] = []
    entries_by_type: dict[str, dict] = {}

    for path in paths:
        for parsed_entry in parse_type_file(path):
            type_id = parsed_entry["typeId"]
            existing = entries_by_type.get(type_id)
            if existing is None:
                merged_entry = {
                    "index": len(merged_entries),
                    "typeId": type_id,
                    "name": parsed_entry["fields"].get("Name", type_id.title()),
                    "sourceFiles": [parsed_entry["sourceFile"]],
                    "fields": dict(parsed_entry["fields"]),
                }
                merged_entries.append(merged_entry)
                entries_by_type[type_id] = merged_entry
                continue
            existing["fields"].update(parsed_entry["fields"])
            existing["name"] = existing["fields"].get("Name", existing["name"])
            if parsed_entry["sourceFile"] not in existing["sourceFiles"]:
                existing["sourceFiles"].append(parsed_entry["sourceFile"])

    for entry in merged_entries:
        fields = entry["fields"]
        entry["iconPosition"] = int(fields["IconPosition"]) if fields.get("IconPosition") else None
        entry["isPseudoType"] = fields.get("IsPseudoType", "").lower() == "true"
        entry["isSpecialType"] = fields.get("IsSpecialType", "").lower() == "true"
        for list_field in LIST_FIELDS:
            entry[list_field[0].lower() + list_field[1:]] = parse_list_field(fields.get(list_field))

    return merged_entries


def build_output_payload(source_paths: list[Path]) -> dict:
    type_entries = merge_type_files(source_paths)
    return {
        "generatedAtUtc": datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "sourceFiles": [path.as_posix() for path in source_paths],
        "typeCount": len(type_entries),
        "typesByTypeId": {entry["typeId"]: entry["index"] for entry in type_entries},
        "types": type_entries,
    }


def write_javascript(payload: dict, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    content = (
        "window.dragonscaleData = window.dragonscaleData || {};\n"
        f"window.dragonscaleData.typeIndex = {json.dumps(payload, indent=2)};\n"
    )
    output_path.write_text(content, encoding="utf-8", newline="\n")


def main() -> int:
    from export_canonical_data import run_if_mainline
    if run_if_mainline('type'):
        return 0
    from export_paths import add_export_paths, resolve_game_root

    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Export Dragonscale PBS type data into a JavaScript file."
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
        default="data/type-data.js",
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
    print(f"Exported {payload['typeCount']} type entries to {output_path.as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
