from __future__ import annotations

import argparse
import json
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path


DEFAULT_TYPE_INPUTS = [
    "PBS/trainer_types.txt",
    "PBS/trainer_types_rivals.txt",
    "PBS/trainer_types_protagonists.txt",
    "PBS/trainer_types_leaders.txt",
    "PBS/trainer_types_eliteFour.txt",
]

SOURCE_INFO = {
    "trainer_types.txt": {
        "categoryId": "classes",
        "label": "Trainer Classes",
        "description": "Core trainer classes and reusable trainer-type variants.",
        "order": 0,
    },
    "trainer_types_rivals.txt": {
        "categoryId": "rivals",
        "label": "Rivals",
        "description": "Rival class families and special rival trainer variants.",
        "order": 1,
    },
    "trainer_types_protagonists.txt": {
        "categoryId": "protagonists",
        "label": "Protagonists",
        "description": "Player trainer classes and champion-class protagonist variants.",
        "order": 2,
    },
    "trainer_types_leaders.txt": {
        "categoryId": "leaders",
        "label": "Gym Leaders",
        "description": "Gym leader class variants and badge-battle specialists.",
        "order": 3,
    },
    "trainer_types_eliteFour.txt": {
        "categoryId": "elitefour",
        "label": "Elite Four & Champions",
        "description": "Elite Four lineups and champion-class league variants.",
        "order": 4,
    },
}

NON_NAME_SUFFIXES = {"M", "F", "MALE", "FEMALE"}


def parse_trainer_type_file(path: Path) -> list[dict]:
    entries: list[dict] = []
    current_trainer_type_id = None
    current_fields: dict[str, str] = {}

    with path.open("r", encoding="utf-8-sig") as handle:
        for line_number, raw_line in enumerate(handle, start=1):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("[") and line.endswith("]"):
                if current_trainer_type_id is not None:
                    entries.append(
                        {
                            "trainerTypeId": current_trainer_type_id,
                            "fields": current_fields,
                            "sourceFile": path.name,
                        }
                    )
                current_trainer_type_id = line[1:-1].strip()
                current_fields = {}
                continue
            if current_trainer_type_id is None:
                continue
            if "=" not in line:
                raise ValueError(
                    f"{path}:{line_number} has invalid PBS syntax: {raw_line.rstrip()}"
                )
            key, value = line.split("=", 1)
            current_fields[key.strip()] = value.strip()

    if current_trainer_type_id is not None:
        entries.append(
            {
                "trainerTypeId": current_trainer_type_id,
                "fields": current_fields,
                "sourceFile": path.name,
            }
        )

    return entries


def parse_trainer_battle_file(path: Path) -> list[dict]:
    entries: list[dict] = []
    current_entry = None

    with path.open("r", encoding="utf-8-sig") as handle:
        for line_number, raw_line in enumerate(handle, start=1):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("[") and line.endswith("]"):
                if current_entry is not None:
                    current_entry["pokemonSpeciesIds"] = sorted(
                        current_entry["pokemonSpeciesIds"]
                    )
                    entries.append(current_entry)

                header_parts = [part.strip() for part in line[1:-1].split(",")]
                trainer_type_id = header_parts[0] if header_parts else ""
                trainer_name = header_parts[1] if len(header_parts) > 1 else ""
                current_entry = {
                    "trainerTypeId": trainer_type_id,
                    "trainerName": trainer_name,
                    "sourceFile": path.name,
                    "pokemonSpeciesIds": set(),
                }
                continue

            if current_entry is None or "=" not in line:
                continue

            key, value = line.split("=", 1)
            if key.strip() != "Pokemon":
                continue

            species_id = value.split(",", 1)[0].strip().upper()
            if not species_id:
                raise ValueError(
                    f"{path}:{line_number} has invalid Pokemon PBS syntax: {raw_line.rstrip()}"
                )
            current_entry["pokemonSpeciesIds"].add(species_id)

    if current_entry is not None:
        current_entry["pokemonSpeciesIds"] = sorted(current_entry["pokemonSpeciesIds"])
        entries.append(current_entry)

    return entries


def humanize_identifier(value: str | None) -> str:
    text = str(value or "").strip().replace("_", " ")
    text = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", text)
    text = re.sub(r"(?<=[A-Za-z])(?=[0-9])", " ", text)
    text = re.sub(r"(?<=[0-9])(?=[A-Za-z])", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def parse_int(value: str | None) -> int | None:
    if value is None:
        return None
    stripped = value.strip()
    if not stripped:
        return None
    try:
        return int(stripped)
    except ValueError:
        return None


def normalize_trainer_name(value: str | None) -> str:
    return re.sub(r"\s+", " ", str(value or "").strip()).lower()


def has_meaningful_variant_suffix(value: str | None) -> bool:
    normalized = humanize_identifier(value)
    if not normalized:
        return False
    if normalized.isdigit():
        return False
    if normalized.upper() in NON_NAME_SUFFIXES:
        return False
    return len(normalized) > 1


def split_trainer_type_family(trainer_type_id: str) -> tuple[str, str | None, bool]:
    if "_" not in trainer_type_id:
        return trainer_type_id, None, False
    family_id, suffix = trainer_type_id.split("_", 1)
    if not has_meaningful_variant_suffix(suffix):
        return trainer_type_id, None, False
    return family_id, humanize_identifier(suffix), True


def list_default_trainer_inputs(repo_root: Path) -> list[Path]:
    pbs_dir = repo_root / "PBS"
    return sorted(
        path
        for path in pbs_dir.glob("trainers*.txt")
        if path.is_file() and not path.name.startswith("trainer_types")
    )


def build_graphics_lookup(repo_root: Path) -> dict[str, str]:
    graphics_dir = repo_root / "Graphics" / "Trainers"
    lookup: dict[str, str] = {}
    if not graphics_dir.is_dir():
        return lookup

    for path in graphics_dir.glob("*.png"):
        lookup[path.name.lower()] = path.name
    return lookup


def resolve_sprite_file(
    identifier: str, graphics_lookup: dict[str, str]
) -> str | None:
    exact_name = f"{identifier}.png".lower()
    if exact_name in graphics_lookup:
        return graphics_lookup[exact_name]

    numbered_matches = sorted(
        original_name
        for lower_name, original_name in graphics_lookup.items()
        if re.fullmatch(
            rf"{re.escape(identifier.lower())}\d+\.png",
            lower_name,
        )
    )
    if numbered_matches:
        return numbered_matches[0]
    return None


def build_usage_lookup(
    trainer_paths: list[Path], known_trainer_type_ids: set[str]
) -> dict[str, dict]:
    trainer_species_by_type: dict[str, dict[str, set[str]]] = defaultdict(
        lambda: defaultdict(set)
    )

    for path in trainer_paths:
        for trainer_entry in parse_trainer_battle_file(path):
            trainer_type_id = trainer_entry["trainerTypeId"]
            if trainer_type_id not in known_trainer_type_ids:
                continue

            trainer_key = "|".join(
                [
                    trainer_type_id,
                    normalize_trainer_name(trainer_entry["trainerName"]) or "unnamed",
                ]
            )
            trainer_species_by_type[trainer_type_id][trainer_key].update(
                trainer_entry["pokemonSpeciesIds"]
            )

    usage_lookup: dict[str, dict] = {}
    for trainer_type_id, trainer_map in trainer_species_by_type.items():
        pokemon_counter: Counter[str] = Counter()
        for species_ids in trainer_map.values():
            pokemon_counter.update(species_ids)

        usage_lookup[trainer_type_id] = {
            "trainerCount": len(trainer_map),
            "pokemonCounts": [
                {"speciesId": species_id, "trainerCount": trainer_count}
                for species_id, trainer_count in sorted(
                    pokemon_counter.items(), key=lambda item: (-item[1], item[0])
                )
            ],
        }

    return usage_lookup


def build_entry(
    parsed_entry: dict,
    source_order: int,
    class_name_lookup: dict[str, str],
    usage_lookup: dict[str, dict],
    graphics_lookup: dict[str, str],
) -> dict:
    source_file = parsed_entry["sourceFile"]
    source_info = SOURCE_INFO.get(
        source_file,
        {
            "categoryId": "other",
            "label": source_file,
            "description": "Trainer type data.",
            "order": 99,
        },
    )
    trainer_type_id = parsed_entry["trainerTypeId"]
    fields = dict(parsed_entry["fields"])

    class_name = fields.get("Name", "").strip() or humanize_identifier(trainer_type_id)
    family_id, variant_name, is_named_variant = split_trainer_type_family(trainer_type_id)
    family_display_name = (
        class_name_lookup.get(family_id) or class_name or humanize_identifier(family_id)
    )
    display_name = variant_name if is_named_variant and variant_name else class_name

    return {
        "trainerTypeId": trainer_type_id,
        "displayName": display_name,
        "className": class_name,
        "familyId": family_id,
        "familyDisplayName": family_display_name,
        "isNamedVariant": is_named_variant,
        "variantName": variant_name,
        "roleLabel": (
            class_name if is_named_variant and class_name != family_display_name else None
        ),
        "sourceFile": source_file,
        "categoryId": source_info["categoryId"],
        "categoryLabel": source_info["label"],
        "categoryDescription": source_info["description"],
        "categoryOrder": source_info["order"],
        "sourceOrder": source_order,
        "spriteFile": resolve_sprite_file(trainer_type_id, graphics_lookup),
        "familySpriteFile": resolve_sprite_file(family_id, graphics_lookup),
        "fields": fields,
        "meta": {
            "gender": fields.get("Gender"),
            "baseMoney": parse_int(fields.get("BaseMoney")),
            "skillLevel": parse_int(fields.get("SkillLevel")),
            "favoriteType": (fields.get("FavType") or "").strip().upper() or None,
            "battleBgm": fields.get("BattleBGM"),
            "victoryBgm": fields.get("VictoryBGM"),
            "age": fields.get("Age"),
            "height": fields.get("Height"),
            "weight": fields.get("Weight"),
            "nature": fields.get("Nature"),
            "fear": fields.get("Fear"),
        },
        "usage": usage_lookup.get(
            trainer_type_id, {"trainerCount": 0, "pokemonCounts": []}
        ),
    }


def build_output_payload(
    repo_root: Path, type_paths: list[Path], trainer_paths: list[Path]
) -> dict:
    raw_entries: list[dict] = []
    source_order = 0
    for path in type_paths:
        for parsed_entry in parse_trainer_type_file(path):
            parsed_entry["sourceOrder"] = source_order
            raw_entries.append(parsed_entry)
            source_order += 1

    class_name_lookup = {
        entry["trainerTypeId"]: (
            entry["fields"].get("Name", "").strip()
            or humanize_identifier(entry["trainerTypeId"])
        )
        for entry in raw_entries
    }

    trainer_type_ids = {entry["trainerTypeId"] for entry in raw_entries}
    graphics_lookup = build_graphics_lookup(repo_root)
    usage_lookup = build_usage_lookup(trainer_paths, trainer_type_ids)

    trainer_entries = [
        build_entry(
            parsed_entry=parsed_entry,
            source_order=parsed_entry["sourceOrder"],
            class_name_lookup=class_name_lookup,
            usage_lookup=usage_lookup,
            graphics_lookup=graphics_lookup,
        )
        for parsed_entry in raw_entries
    ]

    for index, entry in enumerate(trainer_entries):
        entry["index"] = index

    categories = []
    for source_file, info in sorted(
        SOURCE_INFO.items(), key=lambda item: item[1]["order"]
    ):
        category_entries = [
            entry for entry in trainer_entries if entry["categoryId"] == info["categoryId"]
        ]
        categories.append(
            {
                "categoryId": info["categoryId"],
                "label": info["label"],
                "description": info["description"],
                "sourceFile": source_file,
                "entryCount": len(category_entries),
            }
        )

    return {
        "generatedAtUtc": datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "sourceFiles": [path.as_posix() for path in type_paths],
        "trainerBattleSourceFiles": [path.as_posix() for path in trainer_paths],
        "trainerTypeCount": len(trainer_entries),
        "trainerTypesByTrainerTypeId": {
            entry["trainerTypeId"]: entry["index"] for entry in trainer_entries
        },
        "categories": categories,
        "trainerTypes": trainer_entries,
    }


def write_javascript(payload: dict, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    content = (
        "window.dragonscaleData = window.dragonscaleData || {};\n"
        f"window.dragonscaleData.trainerTypeIndex = {json.dumps(payload, indent=2)};\n"
    )
    output_path.write_text(content, encoding="utf-8", newline="\n")


def main() -> int:
    from export_canonical_data import run_if_mainline
    if run_if_mainline('trainer-type'):
        return 0
    from export_paths import add_export_paths, resolve_game_root

    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Export Dragonscale trainer type PBS data into a JavaScript file."
    )
    parser.add_argument(
        "--input",
        action="append",
        dest="inputs",
        default=[],
        help="Relative path to a trainer type PBS file. Can be repeated.",
    )
    parser.add_argument(
        "--trainer-input",
        action="append",
        dest="trainer_inputs",
        default=[],
        help="Relative path to a trainer battle PBS file. Can be repeated.",
    )
    parser.add_argument(
        "--output",
        default="data/trainer-type-data.js",
        help="Output path relative to --site-root, or an absolute path.",
    )
    add_export_paths(parser, site_root)
    args = parser.parse_args()
    repo_root = resolve_game_root(parser, args.game_root, site_root)

    type_paths = [repo_root / path for path in (args.inputs or DEFAULT_TYPE_INPUTS)]
    default_trainer_paths = list_default_trainer_inputs(repo_root)
    trainer_paths = (
        [repo_root / path for path in args.trainer_inputs]
        if args.trainer_inputs
        else default_trainer_paths
    )

    missing = [path for path in type_paths + trainer_paths if not path.is_file()]
    if missing:
        missing_paths = ", ".join(path.as_posix() for path in missing)
        raise FileNotFoundError(f"Missing input PBS file(s): {missing_paths}")

    payload = build_output_payload(repo_root, type_paths, trainer_paths)
    output_path = args.site_root / args.output
    write_javascript(payload, output_path)
    print(
        f"Exported {payload['trainerTypeCount']} trainer types to {output_path.as_posix()}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
