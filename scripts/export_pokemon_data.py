from __future__ import annotations

import argparse
import json
import re
from datetime import datetime, timezone
from pathlib import Path


DEFAULT_INPUTS = [
    "PBS/pokemon.txt",
    "PBS/pokemon_base_Gen_9_Pack.txt",
    "PBS/pokemon_dragonscale_hybrids.txt",
    "PBS/pokemon_dragonscale.txt",
    "PBS/Plugins/[DBK] SOS Battles/pokemon.txt",
    "PBS/Plugins/[DBK] SOS Battles/pokemon_base_Gen_9_Pack.txt",
]

DEFAULT_FORM_INPUTS = [
    "PBS/pokemon_forms.txt",
    "PBS/pokemon_forms_pikachu_caps.txt",
    "PBS/pokemon_forms_gmax.txt",
    "PBS/pokemon_forms_Gen_9_Pack.txt",
    "PBS/pokemon_forms_dragonscale.txt",
    "PBS/Plugins/[DBK] SOS Battles/pokemon_forms.txt",
    "PBS/Plugins/[DBK] SOS Battles/pokemon_forms_Gen_9_Pack.txt",
]

DEFAULT_INNATE_INPUT = "PBS/innate_sets.txt"


def parse_sectioned_file(path: Path) -> list[dict]:
    entries = []
    current_header = None
    current_fields: dict[str, str] = {}

    with path.open("r", encoding="utf-8-sig") as handle:
        for line_number, raw_line in enumerate(handle, start=1):
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("[") and line.endswith("]"):
                if current_header is not None:
                    entries.append(
                        {
                            "header": current_header,
                            "fields": current_fields,
                            "sourceFile": path.name,
                        }
                    )
                current_header = line[1:-1].strip()
                current_fields = {}
                continue
            if current_header is None:
                continue
            if "=" not in line:
                raise ValueError(
                    f"{path}:{line_number} has invalid PBS syntax: {raw_line.rstrip()}"
                )
            key, value = line.split("=", 1)
            current_fields[key.strip()] = value.strip()

    if current_header is not None:
        entries.append(
            {
                "header": current_header,
                "fields": current_fields,
                "sourceFile": path.name,
            }
        )

    return entries


def parse_species_file(path: Path) -> list[dict]:
    entries = []
    for parsed_entry in parse_sectioned_file(path):
        entries.append(
            {
                "speciesId": parsed_entry["header"],
                "fields": parsed_entry["fields"],
                "sourceFile": parsed_entry["sourceFile"],
            }
        )
    return entries


def parse_form_header(header: str, path: Path) -> tuple[str, int]:
    parts = [part.strip() for part in header.split(",")]
    if len(parts) != 2:
        raise ValueError(f"{path} has invalid form header: [{header}]")
    species_id = parts[0]
    try:
        raw_form_index = int(parts[1])
    except ValueError as exc:
        raise ValueError(f"{path} has invalid form index in header: [{header}]") from exc
    return species_id, raw_form_index


def parse_form_file(path: Path) -> list[dict]:
    entries = []
    for parsed_entry in parse_sectioned_file(path):
        species_id, raw_form_index = parse_form_header(parsed_entry["header"], path)
        entries.append(
            {
                "speciesId": species_id,
                "rawFormIndex": raw_form_index,
                "fields": parsed_entry["fields"],
                "sourceFile": parsed_entry["sourceFile"],
            }
        )
    return entries


def parse_innate_header(header: str) -> tuple[str, int]:
    species_id = header.strip()
    raw_form_index = 0
    if "_" in species_id:
        base_id, maybe_form_index = species_id.rsplit("_", 1)
        if maybe_form_index.isdigit():
            species_id = base_id
            raw_form_index = int(maybe_form_index)
    return species_id, raw_form_index


def parse_innate_file(path: Path) -> dict[tuple[str, int], dict[int, list[str]]]:
    def parse_innates_list(value: str | None) -> list[str]:
        return [innate.strip() for innate in str(value or "").split(",") if innate.strip()]

    innate_map: dict[tuple[str, int], dict[int, list[str]]] = {}
    for parsed_entry in parse_sectioned_file(path):
        species_id, raw_form_index = parse_innate_header(parsed_entry["header"])
        fields = parsed_entry["fields"]
        innate_sets: dict[int, list[str]] = {}
        innates = parse_innates_list(fields.get("Innates"))
        if innates:
            innate_sets[1] = innates

        for key, raw_value in fields.items():
            match = re.fullmatch(r"Innates(\d+)", key, re.IGNORECASE)
            if not match:
                continue
            set_index = int(match.group(1))
            set_innates = parse_innates_list(raw_value)
            if set_innates:
                innate_sets[set_index] = set_innates

        innate_map[(species_id, raw_form_index)] = innate_sets
    return innate_map


def merge_species_files(paths: list[Path]) -> tuple[list[dict], dict[str, dict]]:
    merged_entries: list[dict] = []
    entries_by_species: dict[str, dict] = {}

    for path in paths:
        for parsed_entry in parse_species_file(path):
            species_id = parsed_entry["speciesId"]
            existing = entries_by_species.get(species_id)
            if existing is None:
                merged_entry = {
                    "nationalDex": len(merged_entries) + 1,
                    "speciesId": species_id,
                    "name": parsed_entry["fields"].get("Name", species_id.title()),
                    "sourceFiles": [parsed_entry["sourceFile"]],
                    "fields": dict(parsed_entry["fields"]),
                }
                merged_entries.append(merged_entry)
                entries_by_species[species_id] = merged_entry
                continue
            existing["fields"].update(parsed_entry["fields"])
            existing["name"] = existing["fields"].get("Name", existing["name"])
            if parsed_entry["sourceFile"] not in existing["sourceFiles"]:
                existing["sourceFiles"].append(parsed_entry["sourceFile"])

    return merged_entries, entries_by_species


def resolve_pokedex_form(fields: dict[str, str], raw_form_index: int) -> int:
    value = fields.get("PokedexForm")
    if value is None or value == "":
        return raw_form_index
    try:
        return int(value)
    except ValueError:
        return raw_form_index


def get_default_innates(innate_sets: dict[int, list[str]]) -> list[str]:
    if not innate_sets:
        return []
    if 1 in innate_sets:
        return list(innate_sets[1])
    first_set_index = min(innate_sets.keys())
    return list(innate_sets[first_set_index])


def apply_innates_to_fields(fields: dict[str, str], innates: list[str]) -> dict[str, str]:
    updated_fields = dict(fields)
    if innates:
        updated_fields["Innates"] = ",".join(innates)
    else:
        updated_fields.pop("Innates", None)
    return updated_fields


def parse_flag_list(value: str | None) -> list[str]:
    return [flag.strip() for flag in str(value or "").split(",") if flag.strip()]


def parse_explicit_wild_population(flags_value: str | None) -> dict | None:
    flags = parse_flag_list(flags_value)
    if any(flag.lower() == "extinct" for flag in flags):
        return {"kind": "extinct", "count": 0}
    for flag in flags:
        match = re.fullmatch(r"FormPopulation_(\d+)", flag, re.IGNORECASE)
        if match:
            return {"kind": "finite", "count": int(match.group(1))}
    return None


def attach_wild_populations(species_entries: list[dict]) -> None:
    for entry in species_entries:
        resolved_population = None
        for form_entry in entry.get("forms", []):
            explicit_population = parse_explicit_wild_population(
                form_entry.pop("_populationFlags", None)
            )
            if explicit_population is not None:
                resolved_population = explicit_population
            elif resolved_population is None:
                resolved_population = {"kind": "infinite"}
            form_entry["wildPopulation"] = dict(resolved_population)

        if entry.get("forms"):
            entry["wildPopulation"] = dict(entry["forms"][0]["wildPopulation"])
        else:
            entry["wildPopulation"] = {"kind": "infinite"}


def attach_forms_and_innates(
    species_entries: list[dict],
    entries_by_species: dict[str, dict],
    form_paths: list[Path],
    innate_map: dict[tuple[str, int], dict[int, list[str]]],
) -> None:
    for entry in species_entries:
        base_innate_sets = innate_map.get((entry["speciesId"], 0), {})
        base_innates = get_default_innates(base_innate_sets)
        entry["fields"] = apply_innates_to_fields(entry["fields"], base_innates)
        base_form = {
            "rawFormIndex": 0,
            "pokedexForm": 0,
            "formName": "Base",
            "fields": dict(entry["fields"]),
            "innateSets": {str(key): value for key, value in sorted(base_innate_sets.items())},
            "sourceFiles": list(entry["sourceFiles"]),
            "_populationFlags": entry["fields"].get("Flags"),
        }
        entry["forms"] = [base_form]
        entry["_formsByPokedexForm"] = {0: base_form}

    for path in form_paths:
        for parsed_form in parse_form_file(path):
            species_entry = entries_by_species.get(parsed_form["speciesId"])
            if species_entry is None:
                continue

            pokedex_form = resolve_pokedex_form(
                parsed_form["fields"], parsed_form["rawFormIndex"]
            )
            existing_form = species_entry["_formsByPokedexForm"].get(pokedex_form)
            if (
                existing_form is not None
                and existing_form["rawFormIndex"] != parsed_form["rawFormIndex"]
            ):
                continue

            form_innate_sets = innate_map.get(
                (parsed_form["speciesId"], parsed_form["rawFormIndex"]),
                innate_map.get((parsed_form["speciesId"], 0), {}),
            )
            form_innates = get_default_innates(form_innate_sets)
            if existing_form is None:
                merged_fields = dict(species_entry["fields"])
                merged_fields.update(parsed_form["fields"])
                merged_fields = apply_innates_to_fields(merged_fields, form_innates)
                form_entry = {
                    "rawFormIndex": parsed_form["rawFormIndex"],
                    "pokedexForm": pokedex_form,
                    "formName": parsed_form["fields"].get(
                        "FormName", f"Form {pokedex_form}"
                    ),
                    "fields": merged_fields,
                    "innateSets": {
                        str(key): value for key, value in sorted(form_innate_sets.items())
                    },
                    "sourceFiles": [parsed_form["sourceFile"]],
                    "_populationFlags": parsed_form["fields"].get("Flags"),
                }
                species_entry["forms"].append(form_entry)
                species_entry["_formsByPokedexForm"][pokedex_form] = form_entry
                continue

            existing_form["fields"].update(parsed_form["fields"])
            existing_form["fields"] = apply_innates_to_fields(
                existing_form["fields"], form_innates
            )
            existing_form["innateSets"] = {
                str(key): value for key, value in sorted(form_innate_sets.items())
            }
            if "FormName" in parsed_form["fields"]:
                existing_form["formName"] = parsed_form["fields"]["FormName"]
            if "Flags" in parsed_form["fields"]:
                existing_form["_populationFlags"] = parsed_form["fields"]["Flags"]
            if parsed_form["sourceFile"] not in existing_form["sourceFiles"]:
                existing_form["sourceFiles"].append(parsed_form["sourceFile"])

    for entry in species_entries:
        entry["forms"].sort(
            key=lambda form_entry: (form_entry["pokedexForm"], form_entry["rawFormIndex"])
        )
        entry.pop("_formsByPokedexForm", None)

    attach_wild_populations(species_entries)


def build_output_payload(
    source_paths: list[Path], form_paths: list[Path], innate_path: Path
) -> dict:
    pokemon_entries, entries_by_species = merge_species_files(source_paths)
    innate_map = parse_innate_file(innate_path) if innate_path.is_file() else {}
    attach_forms_and_innates(pokemon_entries, entries_by_species, form_paths, innate_map)
    return {
        "generatedAtUtc": datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "sourceFiles": [path.as_posix() for path in source_paths + form_paths + [innate_path]],
        "pokemonCount": len(pokemon_entries),
        "pokemonBySpeciesId": {
            entry["speciesId"]: entry["nationalDex"] for entry in pokemon_entries
        },
        "pokemon": pokemon_entries,
    }


def write_javascript(payload: dict, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    content = (
        "window.dragonscaleData = window.dragonscaleData || {};\n"
        f"window.dragonscaleData.pokemonIndex = {json.dumps(payload, indent=2)};\n"
    )
    output_path.write_text(content, encoding="utf-8", newline="\n")


def main() -> int:
    from export_canonical_data import run_if_mainline
    if run_if_mainline('pokemon'):
        return 0
    from export_paths import add_export_paths, resolve_game_root

    site_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Export Dragonscale PBS Pokemon data into a JavaScript file."
    )
    parser.add_argument(
        "--input",
        action="append",
        dest="inputs",
        default=[],
        help="Relative path to an input Pokemon PBS file. Can be repeated.",
    )
    parser.add_argument(
        "--form-input",
        action="append",
        dest="form_inputs",
        default=[],
        help="Relative path to an input Pokemon forms PBS file. Can be repeated.",
    )
    parser.add_argument(
        "--innate-input",
        default=DEFAULT_INNATE_INPUT,
        help="Relative path to the innate sets PBS file.",
    )
    parser.add_argument(
        "--output",
        default="data/pokemon-data.js",
        help="Output path relative to --site-root, or an absolute path.",
    )
    add_export_paths(parser, site_root)
    args = parser.parse_args()
    repo_root = resolve_game_root(parser, args.game_root, site_root)

    input_paths = [repo_root / path for path in (args.inputs or DEFAULT_INPUTS)]
    form_paths = [repo_root / path for path in (args.form_inputs or DEFAULT_FORM_INPUTS)]
    innate_path = repo_root / args.innate_input

    missing = [path for path in input_paths + form_paths + [innate_path] if not path.is_file()]
    if missing:
        missing_paths = ", ".join(path.as_posix() for path in missing)
        raise FileNotFoundError(f"Missing input PBS file(s): {missing_paths}")

    payload = build_output_payload(input_paths, form_paths, innate_path)
    output_path = args.site_root / args.output
    write_javascript(payload, output_path)
    print(
        f"Exported {payload['pokemonCount']} Pokemon entries to {output_path.as_posix()}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
