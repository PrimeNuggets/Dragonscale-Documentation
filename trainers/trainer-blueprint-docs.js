(function () {
  var TRAINER_SPRITE_PATH = "../assets/graphics/Trainers/";
  var ITEM_ICON_PATH = "../assets/graphics/Items/";
  var POKEMON_FRONT_SPRITE_PATH = "../assets/graphics/Pokemon/Front/";
  var POKEMON_SHINY_FRONT_SPRITE_PATH = "../assets/graphics/Pokemon/Front shiny/";
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];
  var trainerTypeLookupCache = null;
  var trainerTypeLookupSource = null;
  var PAGE_INFO = {
    league: {
      label: "League",
      eyebrow: "Trainers / League",
      fileName: "league.html"
    },
    rivals: {
      label: "Rivals",
      eyebrow: "Trainers / Rivals",
      fileName: "rivals.html"
    },
    "battle-facility": {
      label: "Battle Facility",
      eyebrow: "Trainers / Battle Facility",
      fileName: "battle-facility.html"
    },
    enemies: {
      label: "Enemies",
      eyebrow: "Trainers / Enemies",
      fileName: "enemies.html"
    },
    protagonists: {
      label: "Protagonists",
      eyebrow: "Trainers / Protagonists",
      fileName: "protagonists.html"
    }
  };

  function asString(value) {
    if (value === null || value === undefined) return null;
    var text = String(value).trim();
    return text || null;
  }

  function asNumber(value, fallback) {
    var number = Number(value);
    if (Number.isFinite(number)) {
      return number;
    }
    return fallback === undefined ? 0 : fallback;
  }

  function createElement(tagName, className, textContent) {
    var element = document.createElement(tagName);
    if (className) element.className = className;
    if (textContent !== undefined) element.textContent = textContent;
    return element;
  }

  function formatIdText(value) {
    return String(value || "")
      .replace(/_/g, " ")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/([A-Za-z])([0-9])/g, "$1 $2")
      .replace(/([0-9])([A-Za-z])/g, "$1 $2")
      .toLowerCase()
      .replace(/(^|[\s/-])([a-z])/g, function (match, prefix, letter) {
        return prefix + letter.toUpperCase();
      })
      .replace(/\bPokemon\b/g, "Pokemon")
      .trim();
  }

  function formatCount(value, noun) {
    var count = asNumber(value, 0);
    return String(count) + " " + noun + (count === 1 ? "" : "s");
  }

  function getPageInfo(pageKey) {
    var normalizedKey = String(pageKey || "").trim().toLowerCase();
    return PAGE_INFO[normalizedKey] || {
      label: formatIdText(normalizedKey || "trainers"),
      eyebrow: "Trainers",
      fileName: "trainers.html"
    };
  }

  function getBlueprintLoader() {
    return window.dragonscaleTrainerBlueprintLoader || null;
  }

  function getBlueprintEntries(pageKey) {
    var loader = getBlueprintLoader();
    if (!loader || typeof loader.getByPageKey !== "function") {
      return [];
    }
    return loader.getByPageKey(pageKey);
  }

  function getBlueprintByKey(trainerKey) {
    var loader = getBlueprintLoader();
    if (!loader || typeof loader.getByKey !== "function") {
      return null;
    }
    return loader.getByKey(trainerKey);
  }

  function getTrainerTypeIndex() {
    return window.dragonscaleData &&
      window.dragonscaleData.trainerTypeIndex &&
      Array.isArray(window.dragonscaleData.trainerTypeIndex.trainerTypes)
      ? window.dragonscaleData.trainerTypeIndex
      : null;
  }

  function getTrainerClassRecord(trainerTypeId) {
    var typeIndex = getTrainerTypeIndex();
    var normalizedId = asString(trainerTypeId);
    if (!typeIndex || !normalizedId) return null;

    var byId = typeIndex.trainerTypesByTrainerTypeId || {};
    if (trainerTypeLookupSource !== byId) {
      trainerTypeLookupSource = byId;
      trainerTypeLookupCache = {};
      Object.keys(byId).forEach(function (key) {
        trainerTypeLookupCache[String(key).toUpperCase()] = byId[key];
      });
    }

    var position = byId[normalizedId];
    if (position === undefined || position === null) {
      position = trainerTypeLookupCache[String(normalizedId).toUpperCase()];
    }
    if (position === undefined || position === null) return null;
    return typeIndex.trainerTypes[position] || null;
  }

  function getTypeData(typeId) {
    var typeIndex = window.dragonscaleData &&
      window.dragonscaleData.typeIndex &&
      Array.isArray(window.dragonscaleData.typeIndex.types)
      ? window.dragonscaleData.typeIndex
      : null;
    if (!typeIndex) return null;

    var normalizedId = asString(typeId);
    if (!normalizedId) return null;
    normalizedId = normalizedId.toUpperCase();

    var byId = typeIndex.typesByTypeId || {};
    var position = byId[normalizedId];
    if (position === undefined || position === null) return null;
    return typeIndex.types[position] || null;
  }

  function getTypeSheetColumn(typeCount) {
    if (typeCount <= 2) return TYPE_SHEET_COLUMNS[0];
    if (typeCount <= 4) return TYPE_SHEET_COLUMNS[1];
    return TYPE_SHEET_COLUMNS[2];
  }

  function buildTypeBadge(typeId, typeCount) {
    var normalizedId = asString(typeId);
    if (!normalizedId) {
      return createElement("span", "type-badge", "Unknown");
    }

    var typeData = getTypeData(normalizedId);
    if (typeData && Number.isInteger(typeData.iconPosition)) {
      var sprite = createElement("span", "type-sprite");
      var column = getTypeSheetColumn(asNumber(typeCount, 1));
      sprite.setAttribute("role", "img");
      sprite.setAttribute("aria-label", formatIdText(normalizedId) + " type");
      sprite.style.width = column.width + "px";
      sprite.style.height = TYPE_SHEET_ROW_HEIGHT + "px";
      sprite.style.backgroundImage = "url('" + TYPE_SHEET_PATH + "')";
      sprite.style.backgroundPosition =
        "-" + column.x + "px -" + (typeData.iconPosition * TYPE_SHEET_ROW_HEIGHT) + "px";
      return sprite;
    }

    return createElement("span", "type-badge", formatIdText(normalizedId));
  }

  function buildTrainerDetailUrl(trainerKey) {
    return "details.html?trainerKey=" + encodeURIComponent(String(trainerKey || "").trim());
  }

  function buildTrainerPageUrl(pageKey) {
    return getPageInfo(pageKey).fileName;
  }

  function buildPokemonUrl(speciesId) {
    return "../pokemon/details.html?speciesId=" +
      encodeURIComponent(String(speciesId || "").trim().toUpperCase());
  }

  function buildTypeUrl(typeId) {
    return "../pokemon/types.html#" +
      encodeURIComponent(String(typeId || "").trim().toUpperCase());
  }

  function buildTrainerSpriteUrl(spriteFile) {
    var normalizedPath = asString(spriteFile);
    return normalizedPath ? TRAINER_SPRITE_PATH + encodeURIComponent(normalizedPath) : "";
  }

  function normalizeFormIndex(value) {
    var number = Number(value);
    if (Number.isFinite(number) && number > 0) {
      return Math.floor(number);
    }
    return 0;
  }

  function getPokemonRawFormIndex(pokemon) {
    if (pokemon && pokemon.form && pokemon.form.rawFormIndex !== undefined) {
      return normalizeFormIndex(pokemon.form.rawFormIndex);
    }
    return normalizeFormIndex(pokemon && pokemon.rawFormIndex);
  }

  function getFormSpriteId(speciesId, rawFormIndex) {
    var normalizedSpeciesId = asString(speciesId);
    if (!normalizedSpeciesId) return "";
    var normalizedForm = normalizeFormIndex(rawFormIndex);
    normalizedSpeciesId = normalizedSpeciesId.toUpperCase();
    if (normalizedForm <= 0) return normalizedSpeciesId;
    return normalizedSpeciesId + "_" + String(normalizedForm);
  }

  function normalizePokemonSpriteGender(value) {
    return String(value || "").trim().toLowerCase() === "female" ? "female" : "base";
  }

  function buildPokemonSpriteAssetUrl(speciesId, rawFormIndex, isShiny, gender, isShadowAsset) {
    var spriteId = getFormSpriteId(speciesId, rawFormIndex);
    if (!spriteId) return "";

    if (normalizePokemonSpriteGender(gender) === "female") {
      spriteId += "_female";
    }
    if (isShadowAsset) {
      spriteId += "_shadow";
    }

    return (
      (isShiny ? POKEMON_SHINY_FRONT_SPRITE_PATH : POKEMON_FRONT_SPRITE_PATH) +
      encodeURIComponent(spriteId) +
      ".png"
    );
  }

  function buildPokemonSpriteCandidates(pokemon) {
    var speciesId = asString(pokemon && pokemon.speciesId);
    if (!speciesId) return [];

    var candidates = [];
    var seenPaths = {};
    var requestedFormIndex = getPokemonRawFormIndex(pokemon);
    var formIndices = requestedFormIndex > 0 ? [requestedFormIndex, 0] : [0];
    var genderCandidates = normalizePokemonSpriteGender(pokemon && pokemon.gender) === "female"
      ? ["female", "base"]
      : ["base"];
    var shinyCandidates = pokemon && pokemon.shiny ? [true, false] : [false];
    var requestedShadow = !!(pokemon && pokemon.isShadowPokemon);

    formIndices.forEach(function (rawFormIndex) {
      shinyCandidates.forEach(function (isShiny) {
        genderCandidates.forEach(function (candidateGender) {
          if (requestedShadow) {
            [
              { isShadowAsset: true, shadowTint: false },
              { isShadowAsset: false, shadowTint: true }
            ].forEach(function (variant) {
              var shadowPath = buildPokemonSpriteAssetUrl(
                speciesId,
                rawFormIndex,
                isShiny,
                candidateGender,
                variant.isShadowAsset
              );
              if (!shadowPath || seenPaths[shadowPath]) return;
              seenPaths[shadowPath] = true;
              candidates.push({
                path: shadowPath,
                isShiny: isShiny,
                gender: candidateGender,
                shadowTint: variant.shadowTint
              });
            });
            return;
          }

          var path = buildPokemonSpriteAssetUrl(
            speciesId,
            rawFormIndex,
            isShiny,
            candidateGender,
            false
          );
          if (!path || seenPaths[path]) return;
          seenPaths[path] = true;
          candidates.push({
            path: path,
            isShiny: isShiny,
            gender: candidateGender,
            shadowTint: false
          });
        });
      });
    });

    return candidates;
  }

  function buildPokemonSpriteUrl(pokemon) {
    var candidates = buildPokemonSpriteCandidates(pokemon);
    return candidates.length ? candidates[0].path : "";
  }

  function buildItemIconUrl(itemId) {
    var normalizedId = asString(itemId);
    return normalizedId ? ITEM_ICON_PATH + encodeURIComponent(normalizedId.toUpperCase()) + ".png" : "";
  }

  function collectPokemon(entry) {
    var pokemon = [];

    (entry && entry.pcBoxes || []).forEach(function (box) {
      (box && box.pokemon || []).forEach(function (boxPokemon) {
        pokemon.push(boxPokemon);
      });
    });

    return pokemon;
  }

  function collectSpeciesPreview(entry, limit) {
    var normalizedLimit = Math.max(1, asNumber(limit, 4));
    var seen = {};
    var species = [];

    collectPokemon(entry).forEach(function (pokemon) {
      var speciesId = asString(pokemon && pokemon.speciesId);
      if (!speciesId || seen[speciesId]) return;
      seen[speciesId] = true;
      species.push({
        speciesId: speciesId,
        name: asString(pokemon && pokemon.name) || formatIdText(speciesId)
      });
    });

    return species.slice(0, normalizedLimit);
  }

  window.dragonscaleTrainerBlueprintDocs = {
    asNumber: asNumber,
    asString: asString,
    createElement: createElement,
    formatCount: formatCount,
    formatIdText: formatIdText,
    getPageInfo: getPageInfo,
    getBlueprintEntries: getBlueprintEntries,
    getBlueprintByKey: getBlueprintByKey,
    getTrainerClassRecord: getTrainerClassRecord,
    buildTypeBadge: buildTypeBadge,
    buildTrainerDetailUrl: buildTrainerDetailUrl,
    buildTrainerPageUrl: buildTrainerPageUrl,
    buildPokemonUrl: buildPokemonUrl,
    buildTypeUrl: buildTypeUrl,
    buildTrainerSpriteUrl: buildTrainerSpriteUrl,
    buildPokemonSpriteCandidates: buildPokemonSpriteCandidates,
    buildPokemonSpriteUrl: buildPokemonSpriteUrl,
    buildItemIconUrl: buildItemIconUrl,
    collectPokemon: collectPokemon,
    collectSpeciesPreview: collectSpeciesPreview
  };
})();
