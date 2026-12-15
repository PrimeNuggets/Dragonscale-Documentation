(function () {
  var EXPORT_SOURCE_KEYS = [
    "trainerBlueprintExports",
    "trainerCreatorExports",
    "trainerBlueprints"
  ];
  var INDEX_KEY = "trainerBlueprintIndex";

  function getDataRoot() {
    window.dragonscaleData = window.dragonscaleData || {};
    return window.dragonscaleData;
  }

  function asString(value) {
    if (value === null || value === undefined) return null;
    var text = String(value).trim();
    return text || null;
  }

  function asLowerKey(value) {
    var text = asString(value);
    return text ? text.toLowerCase() : null;
  }

  function asUpperKey(value) {
    var text = asString(value);
    return text ? text.toUpperCase() : null;
  }

  function asPositiveInteger(value, fallback) {
    if (value === null || value === undefined || value === "") return fallback;
    var number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(0, Math.trunc(number));
  }

  function toArray(value) {
    return Array.isArray(value) ? value.slice() : [];
  }

  function pushUnique(list, value) {
    var normalized = asLowerKey(value);
    if (!normalized || list.indexOf(normalized) !== -1) return;
    list.push(normalized);
  }

  function slugify(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function unwrapPayload(rawEntry) {
    if (
      rawEntry &&
      typeof rawEntry === "object" &&
      !Array.isArray(rawEntry) &&
      rawEntry.payload &&
      typeof rawEntry.payload === "object" &&
      !Array.isArray(rawEntry.payload)
    ) {
      return rawEntry.payload;
    }

    return rawEntry;
  }

  function getRawExportSource(explicitSource) {
    var dataRoot = getDataRoot();
    var source = explicitSource;

    if (source !== undefined) {
      return source;
    }

    for (var index = 0; index < EXPORT_SOURCE_KEYS.length; index += 1) {
      if (dataRoot[EXPORT_SOURCE_KEYS[index]] !== undefined) {
        return dataRoot[EXPORT_SOURCE_KEYS[index]];
      }
    }

    return [];
  }

  function toRawEntryArray(source) {
    if (Array.isArray(source)) {
      return source.slice();
    }

    if (!source || typeof source !== "object") {
      return [];
    }

    if (Array.isArray(source.entries)) return source.entries.slice();
    if (Array.isArray(source.trainers)) return source.trainers.slice();
    if (Array.isArray(source.blueprints)) return source.blueprints.slice();
    if (
      source.payload ||
      source.pcBoxes ||
      source.boxes ||
      source.trainerClass ||
      source.trainerTypeId ||
      source.pageKey ||
      source.pageKeys ||
      source.pages
    ) {
      return [source];
    }

    return Object.keys(source).map(function (key) {
      return source[key];
    });
  }

  function sanitizeTrainerClass(rawTrainerClass) {
    if (!rawTrainerClass || typeof rawTrainerClass !== "object" || Array.isArray(rawTrainerClass)) {
      return null;
    }

    var trainerTypeId = asString(rawTrainerClass.trainerTypeId);
    if (!trainerTypeId) return null;

    return {
      trainerTypeId: trainerTypeId,
      label: asString(rawTrainerClass.label) || trainerTypeId,
      categoryId: asLowerKey(rawTrainerClass.categoryId),
      categoryLabel: asString(rawTrainerClass.categoryLabel)
    };
  }

  function sanitizeAbility(rawAbility) {
    if (!rawAbility || typeof rawAbility !== "object" || Array.isArray(rawAbility)) {
      return null;
    }

    var abilityId = asUpperKey(rawAbility.abilityId);
    if (!abilityId) return null;

    return {
      abilityId: abilityId,
      name: asString(rawAbility.name) || abilityId,
      group: asString(rawAbility.group)
    };
  }

  function sanitizeMove(rawMove) {
    if (!rawMove || typeof rawMove !== "object" || Array.isArray(rawMove)) {
      return null;
    }

    var moveId = asUpperKey(rawMove.moveId);
    if (!moveId) return null;

    return {
      moveId: moveId,
      name: asString(rawMove.name) || moveId,
      type: asString(rawMove.type),
      category: asString(rawMove.category)
    };
  }

  function sanitizeTeraType(rawTeraType) {
    if (!rawTeraType || typeof rawTeraType !== "object" || Array.isArray(rawTeraType)) {
      return null;
    }

    var typeId = asUpperKey(rawTeraType.typeId);
    if (!typeId) return null;

    return {
      typeId: typeId,
      name: asString(rawTeraType.name) || typeId
    };
  }

  function sanitizeForm(rawForm, fallbackName) {
    if (!rawForm || typeof rawForm !== "object" || Array.isArray(rawForm)) {
      return {
        rawFormIndex: 0,
        name: fallbackName || "Base"
      };
    }

    return {
      rawFormIndex: asPositiveInteger(rawForm.rawFormIndex, 0),
      name: asString(rawForm.name) || fallbackName || "Base"
    };
  }

  function sanitizePokemon(rawPokemon, boxIndex, pokemonIndex) {
    if (!rawPokemon || typeof rawPokemon !== "object" || Array.isArray(rawPokemon)) {
      return null;
    }

    var speciesId = asUpperKey(rawPokemon.speciesId);
    if (!speciesId) return null;

    var formName = asString(rawPokemon.formName) ||
      asString(rawPokemon.form && rawPokemon.form.name) ||
      "Base";
    var form = sanitizeForm(rawPokemon.form, formName);
    var types = toArray(rawPokemon.types)
      .map(asString)
      .filter(Boolean);
    var moves = toArray(rawPokemon.moves)
      .map(sanitizeMove)
      .filter(Boolean);

    return {
      key: speciesId + ":" + String(form.rawFormIndex) + ":" + String(boxIndex + 1) + ":" + String(pokemonIndex + 1),
      slotIndex: pokemonIndex,
      speciesId: speciesId,
      name: asString(rawPokemon.name) || speciesId,
      nationalDex: asPositiveInteger(rawPokemon.nationalDex, null),
      formName: form.name,
      form: form,
      types: types,
      ability: sanitizeAbility(rawPokemon.ability),
      moves: moves,
      gender: asString(rawPokemon.gender),
      shiny: rawPokemon.shiny === true,
      isShadowPokemon: rawPokemon.isShadowPokemon === true,
      teraType: sanitizeTeraType(rawPokemon.teraType),
      canGmax: rawPokemon.canGmax === true,
      gmaxFormName: asString(rawPokemon.gmaxFormName)
    };
  }

  function sanitizeBox(rawBox, boxIndex) {
    var boxName = asString(rawBox && rawBox.name) || ("Box " + String(boxIndex + 1));
    var pokemon = toArray(rawBox && rawBox.pokemon)
      .map(function (entry, pokemonIndex) {
        return sanitizePokemon(entry, boxIndex, pokemonIndex);
      })
      .filter(Boolean);

    return {
      index: boxIndex,
      name: boxName,
      pokemon: pokemon,
      summary: {
        pokemonCount: pokemon.length
      }
    };
  }

  function sanitizeBagEntry(rawBagEntry, bagIndex) {
    if (!rawBagEntry || typeof rawBagEntry !== "object" || Array.isArray(rawBagEntry)) {
      return null;
    }

    var itemId = asUpperKey(rawBagEntry.itemId);
    if (!itemId) return null;

    return {
      slotIndex: bagIndex,
      itemId: itemId,
      name: asString(rawBagEntry.name) || itemId,
      quantity: Math.max(1, asPositiveInteger(rawBagEntry.quantity, 1)),
      category: asString(rawBagEntry.category),
      note: asString(rawBagEntry.note)
    };
  }

  function sanitizeInterestedPokemonEntry(rawEntry) {
    var speciesId = null;
    var name = null;

    if (typeof rawEntry === "string") {
      speciesId = asUpperKey(rawEntry);
    } else if (rawEntry && typeof rawEntry === "object" && !Array.isArray(rawEntry)) {
      speciesId = asUpperKey(rawEntry.speciesId);
      name = asString(rawEntry.name);
    }

    if (!speciesId) return null;

    return {
      speciesId: speciesId,
      name: name || speciesId
    };
  }

  function sanitizeRules(rawRules) {
    return {
      onlyFinalStageSpecies: !rawRules || rawRules.onlyFinalStageSpecies !== false,
      scalesOnInitialization: !rawRules || rawRules.scalesOnInitialization !== false,
      evolvesThroughBattlesOrTime: !rawRules || rawRules.evolvesThroughBattlesOrTime !== false
    };
  }

  function sanitizePageKeys(payload) {
    var pageKeys = [];
    pushUnique(pageKeys, payload && payload.pageKey);
    toArray(payload && payload.pageKeys).forEach(function (pageKey) {
      pushUnique(pageKeys, pageKey);
    });
    toArray(payload && payload.pages).forEach(function (page) {
      if (typeof page === "string") {
        pushUnique(pageKeys, page);
      } else if (page && typeof page === "object" && !Array.isArray(page)) {
        pushUnique(pageKeys, page.pageKey || page.key || page.id);
      }
    });
    return pageKeys;
  }

  function sanitizeFactionEntry(rawFaction, fallbackPageKey) {
    var pageKey = fallbackPageKey;
    var label = null;
    var id = null;

    if (typeof rawFaction === "string") {
      label = asString(rawFaction);
    } else if (rawFaction && typeof rawFaction === "object" && !Array.isArray(rawFaction)) {
      pageKey = asLowerKey(rawFaction.pageKey || rawFaction.key || rawFaction.page);
      label = asString(rawFaction.label || rawFaction.name || rawFaction.faction);
      id = asLowerKey(rawFaction.id || rawFaction.factionId);
    }

    if (!label && !id) return null;
    label = label || id;

    return {
      pageKey: asLowerKey(pageKey),
      factionId: id || slugify(label),
      label: label
    };
  }

  function sanitizeFactions(payload, pageKeys) {
    var factions = [];
    var byPageKey = {};

    function addFaction(rawFaction, fallbackPageKey) {
      var faction = sanitizeFactionEntry(rawFaction, fallbackPageKey);
      if (!faction || !faction.pageKey) return;
      factions.push(faction);
      byPageKey[faction.pageKey] = faction;
      pushUnique(pageKeys, faction.pageKey);
    }

    toArray(payload && payload.factions).forEach(function (rawFaction) {
      addFaction(rawFaction, null);
    });

    if (payload && payload.factionByPageKey && typeof payload.factionByPageKey === "object") {
      Object.keys(payload.factionByPageKey).forEach(function (pageKey) {
        addFaction(payload.factionByPageKey[pageKey], pageKey);
      });
    }

    if (payload && payload.faction) {
      var fallbackPageKey = pageKeys[0] || asLowerKey(payload.pageKey);
      addFaction(payload.faction, fallbackPageKey);
    }

    return {
      factions: factions,
      factionByPageKey: byPageKey
    };
  }

  function buildTrainerKey(entry, sourceIndex) {
    if (entry.internalKey) {
      return entry.internalKey;
    }

    if (entry.pageKey && entry.trainerClass && entry.trainerClass.trainerTypeId) {
      return entry.pageKey + ":" + entry.trainerClass.trainerTypeId + ":" + String(sourceIndex + 1);
    }

    if (entry.trainerLabel) {
      return slugify(entry.trainerLabel) || ("trainer-" + String(sourceIndex + 1));
    }

    return "trainer-" + String(sourceIndex + 1);
  }

  function normalizeTrainerBlueprint(rawEntry, sourceIndex) {
    var payload = unwrapPayload(rawEntry);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return null;
    }

    var trainerClass = sanitizeTrainerClass(payload.trainerClass) ||
      sanitizeTrainerClass({
        trainerTypeId: payload.trainerTypeId,
        label: payload.trainerTypeId
      });
    var pcBoxes = toArray(payload.pcBoxes || payload.boxes)
      .map(function (box, boxIndex) {
        return sanitizeBox(box, boxIndex);
      });
    var bag = toArray(payload.bag)
      .map(function (entry, bagIndex) {
        return sanitizeBagEntry(entry, bagIndex);
      })
      .filter(Boolean);
    var interestedPokemonBySpeciesId = {};
    var interestedPokemon = toArray(payload.interestedPokemon || payload.legendaryInterests)
      .map(sanitizeInterestedPokemonEntry)
      .filter(function (entry) {
        if (!entry || interestedPokemonBySpeciesId[entry.speciesId]) return false;
        interestedPokemonBySpeciesId[entry.speciesId] = true;
        return true;
      });
    var pokemonCount = pcBoxes.reduce(function (total, box) {
      return total + box.pokemon.length;
    }, 0);
    var bagItemCount = bag.reduce(function (total, entry) {
      return total + entry.quantity;
    }, 0);

    var pageKeys = sanitizePageKeys(payload);
    var factionData = sanitizeFactions(payload, pageKeys);

    var normalized = {
      sourceIndex: sourceIndex,
      pageKey: pageKeys[0] || asLowerKey(payload.pageKey),
      pageKeys: pageKeys,
      factions: factionData.factions,
      factionByPageKey: factionData.factionByPageKey,
      trainerLabel: asString(payload.trainerLabel),
      internalKey: asString(payload.internalKey),
      trainerClass: trainerClass,
      trainerTypeId: trainerClass ? trainerClass.trainerTypeId : asString(payload.trainerTypeId),
      pcBoxes: pcBoxes,
      bag: bag,
      interestedPokemon: interestedPokemon,
      notes: asString(payload.notes),
      rules: sanitizeRules(payload.rules)
    };

    normalized.key = buildTrainerKey(normalized, sourceIndex);
    normalized.displayName = normalized.trainerLabel ||
      normalized.internalKey ||
      (trainerClass && trainerClass.label) ||
      ("Trainer " + String(sourceIndex + 1));
    normalized.summary = {
      boxCount: pcBoxes.length,
      pokemonCount: pokemonCount,
      bagEntryCount: bag.length,
      bagItemCount: bagItemCount,
      interestedPokemonCount: interestedPokemon.length
    };

    return normalized;
  }

  function pushGroupedEntry(map, key, entry) {
    if (!key) return;
    if (!map[key]) {
      map[key] = [];
    }
    map[key].push(entry);
  }

  function buildIndex(entries) {
    var warnings = [];
    var entriesByKey = {};
    var entriesByInternalKey = {};
    var entriesByTrainerTypeId = {};
    var entriesByPageKey = {};
    var entriesByInterestedSpeciesId = {};

    entries.forEach(function (entry) {
      if (entriesByKey[entry.key]) {
        warnings.push("Duplicate trainer key \"" + entry.key + "\" detected. Keeping the later entry.");
      }
      entriesByKey[entry.key] = entry;

      if (entry.internalKey && entriesByInternalKey[entry.internalKey]) {
        warnings.push("Duplicate internalKey \"" + entry.internalKey + "\" detected. Keeping the later entry.");
      }
      if (entry.internalKey) {
        entriesByInternalKey[entry.internalKey] = entry;
      }

      pushGroupedEntry(entriesByTrainerTypeId, entry.trainerTypeId, entry);
      (entry.pageKeys && entry.pageKeys.length ? entry.pageKeys : [entry.pageKey]).forEach(function (pageKey) {
        pushGroupedEntry(entriesByPageKey, pageKey, entry);
      });
      (entry.interestedPokemon || []).forEach(function (interest) {
        pushGroupedEntry(entriesByInterestedSpeciesId, interest.speciesId, entry);
      });
    });

    return {
      generatedAtUtc: new Date().toISOString(),
      trainerCount: entries.length,
      entries: entries,
      entriesByKey: entriesByKey,
      entriesByInternalKey: entriesByInternalKey,
      entriesByTrainerTypeId: entriesByTrainerTypeId,
      entriesByPageKey: entriesByPageKey,
      entriesByInterestedSpeciesId: entriesByInterestedSpeciesId,
      warnings: warnings
    };
  }

  function loadTrainerBlueprints(explicitSource) {
    var dataRoot = getDataRoot();
    var rawEntries = toRawEntryArray(getRawExportSource(explicitSource));
    var entries = rawEntries
      .map(function (rawEntry, sourceIndex) {
        return normalizeTrainerBlueprint(rawEntry, sourceIndex);
      })
      .filter(Boolean);
    var index = buildIndex(entries);
    var invalidCount = rawEntries.length - entries.length;

    if (invalidCount > 0) {
      index.warnings.push(
        "Skipped " + String(invalidCount) + " invalid trainer export " +
        (invalidCount === 1 ? "entry." : "entries.")
      );
    }

    dataRoot[INDEX_KEY] = index;
    return index;
  }

  function registerTrainerBlueprint(rawEntry) {
    var dataRoot = getDataRoot();
    if (!Array.isArray(dataRoot.trainerBlueprintExports)) {
      dataRoot.trainerBlueprintExports = [];
    }

    dataRoot.trainerBlueprintExports.push(rawEntry);
    return loadTrainerBlueprints(dataRoot.trainerBlueprintExports);
  }

  function getIndex() {
    var dataRoot = getDataRoot();
    return dataRoot[INDEX_KEY] || loadTrainerBlueprints();
  }

  function getAll() {
    return getIndex().entries.slice();
  }

  function getByKey(key) {
    var index = getIndex();
    return index.entriesByKey[String(key || "").trim()] || null;
  }

  function getByInternalKey(internalKey) {
    var index = getIndex();
    return index.entriesByInternalKey[String(internalKey || "").trim()] || null;
  }

  function getByTrainerTypeId(trainerTypeId) {
    var index = getIndex();
    var normalizedId = asUpperKey(trainerTypeId);
    return normalizedId && index.entriesByTrainerTypeId[normalizedId]
      ? index.entriesByTrainerTypeId[normalizedId].slice()
      : [];
  }

  function getByPageKey(pageKey) {
    var index = getIndex();
    var normalizedKey = asLowerKey(pageKey);
    return normalizedKey && index.entriesByPageKey[normalizedKey]
      ? index.entriesByPageKey[normalizedKey].slice()
      : [];
  }

  function getByInterestedSpeciesId(speciesId) {
    var index = getIndex();
    var normalizedId = asUpperKey(speciesId);
    return normalizedId && index.entriesByInterestedSpeciesId[normalizedId]
      ? index.entriesByInterestedSpeciesId[normalizedId].slice()
      : [];
  }

  window.dragonscaleTrainerBlueprintLoader = {
    load: loadTrainerBlueprints,
    refresh: loadTrainerBlueprints,
    register: registerTrainerBlueprint,
    normalize: normalizeTrainerBlueprint,
    unwrapPayload: unwrapPayload,
    getIndex: getIndex,
    getAll: getAll,
    getByKey: getByKey,
    getByInternalKey: getByInternalKey,
    getByTrainerTypeId: getByTrainerTypeId,
    getByPageKey: getByPageKey,
    getByInterestedSpeciesId: getByInterestedSpeciesId
  };

  loadTrainerBlueprints();
})();
