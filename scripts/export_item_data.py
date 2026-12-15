from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path


DEFAULT_INPUTS = [
    "PBS/items.txt",
    "PBS/items_Gen_9_Pack.txt",
    "PBS/items_InnateAbilities.txt",
    "PBS/items_dynamax.txt",
    "PBS/items_mark_charm.txt",
    "PBS/items_terastal.txt",
    "PBS/items_zpower.txt",
    "PBS/items_dragonscale.txt",
]

GIMMICK_SOURCE_FILES = {
    "items_dynamax.txt",
    "items_terastal.txt",
    "items_zpower.txt",
}

GIMMICK_FLAGS = {"MegaStone", "MegaRing", "ZCrystal"}
GIMMICK_FLAG_PREFIXES = ("TeraShard_",)

CATEGORY_ORDER = [
    "general",
    "medicine",
    "battle-items",
    "poke-balls",
    "key-items",
    "gimmick",
]

CATEGORY_LABELS = {
    "general": "General",
    "medicine": "Medicine",
    "battle-items": "Battle Items",
    "poke-balls": "Poke Balls",
    "key-items": "Key Items",
    "gimmick": "Gimmick Items",
}

POCKET_LABELS = {
    1: "Items",
    2: "Medicine",
    3: "Poke Balls",
    4: "TMs & HMs",
    5: "Berries",
    6: "Mail",
    7: "Battle Items",
    8: "Key Items",
    9: "Special Items",
}


def parse_item_file(path: Path) -> list[dict]:
    entries = []
    current_item = None
    current_fields: dict[str, str] = {}

    with path.open("r", encoding="utf-8-sig") as handle:
        for line_number, raw_line in enumerate(handle, start=1):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("[") and line.endswith("]"):
                if current_item:
                    entries.append(
                        {
                            "itemId": current_item,
                            "fields": current_fields,
                            "sourceFile": path.name,
                        }
                    )
                current_item = line[1:-1].strip()
                current_fields = {}
                continue
            if current_item is None:
                continue
            if "=" not in line:
                raise ValueError(
                    f"{path}:{line_number} has invalid PBS syntax: {raw_line.rstrip()}"
                )
            key, value = line.split("=", 1)
            current_fields[key.strip()] = value.strip()

    if current_item:
        entries.append(
            {
                "itemId": current_item,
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


def is_gimmick_item(entry: dict) -> bool:
    if any(source_file in GIMMICK_SOURCE_FILES for source_file in entry["sourceFiles"]):
        return True

    flags = set(entry["flags"])
    if flags & GIMMICK_FLAGS:
        return True

    return any(
        flag.startswith(prefix)
        for prefix in GIMMICK_FLAG_PREFIXES
        for flag in flags
    )


def classify_item(entry: dict) -> str:
    if is_gimmick_item(entry):
        return "gimmick"

    pocket = entry["pocket"]
    flags = set(entry["flags"])

    if pocket == 2:
        return "medicine"
    if pocket == 3:
        return "poke-balls"
    if pocket == 7:
        return "battle-items"
    if pocket in {8, 9} or "KeyItem" in flags:
        return "key-items"
    return "general"


def build_meta(entry: dict) -> dict:
    pocket = entry["pocket"]
    return {
        "pocketLabel": POCKET_LABELS.get(pocket, "Unknown Pocket") if pocket else None,
        "categoryLabel": CATEGORY_LABELS[entry["categoryKey"]],
    }


def merge_item_files(paths: list[Path]) -> list[dict]:
    merged_entries: list[dict] = []
    entries_by_item: dict[str, dict] = {}

    for path in paths:
        for parsed_entry in parse_item_file(path):
            item_id = parsed_entry["itemId"]
            existing = entries_by_item.get(item_id)
            if existing is None:
                merged_entry = {
                    "index": len(merged_entries),
                    "itemId": item_id,
                    "name": parsed_entry["fields"].get("Name", item_id.title()),
                    "sourceFiles": [parsed_entry["sourceFile"]],
                    "fields": dict(parsed_entry["fields"]),
                }
                merged_entries.append(merged_entry)
                entries_by_item[item_id] = merged_entry
                continue
            existing["fields"].update(parsed_entry["fields"])
            existing["name"] = existing["fields"].get("Name", existing["name"])
            if parsed_entry["sourceFile"] not in existing["sourceFiles"]:
                existing["sourceFiles"].append(parsed_entry["sourceFile"])

    for entry in merged_entries:
        fields = entry["fields"]
        entry["flags"] = parse_flags(fields.get("Flags"))
        entry["pocket"] = parse_int(fields.get("Pocket"))
        entry["price"] = parse_int(fields.get("Price"))
        entry["sellPrice"] = parse_int(fields.get("SellPrice"))
        entry["bpPrice"] = parse_int(fields.get("BPPrice"))
        entry["categoryKey"] = classify_item(entry)
        entry["meta"] = build_meta(entry)

    merged_entries.sort(
        key=lambda entry: (
            CATEGORY_ORDER.index(entry["categoryKey"]),
            entry["name"].lower(),
            entry["itemId"],
        )
    )

    for index, entry in enumerate(merged_entries):
        entry["index"] = index

    return merged_entries


def build_output_payload(source_paths: list[Path]) -> dict:
    item_entries = merge_item_files(source_paths)
    return {
        "generatedAtUtc": datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "sourceFiles": [path.as_posix() for path in source_paths],
        "itemCount": len(item_entries),
        "itemsByItemId": {entry["itemId"]: entry["index"] for entry in item_entries},
        "items": item_entries,
    }


def write_javascript(payload: dict, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    content = (
        "window.dragonscaleData = window.dragonscaleData || {};\n"
        f"window.dragonscaleData.itemIndex = {json.dumps(payload, indent=2)};\n"
    )
    output_path.write_text(content, encoding="utf-8", newline="\n")


def main() -> int:
    from export_canonical_data import run_if_mainline
    if run_if_mainline('item'):
        return 0
    from export_paths import add_export_paths, resolve_game_root

    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Export Dragonscale PBS item data into a JavaScript file."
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
        default="data/item-data.js",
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
    print(f"Exported {payload['itemCount']} item entries to {output_path.as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
