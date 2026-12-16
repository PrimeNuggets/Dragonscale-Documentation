(function () {
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var CATEGORY_SHEET_PATH = "../assets/graphics/UI/category.png";
  var FRONT_SPRITE_PATH = "../assets/graphics/Pokemon/Front/";
  var FRONT_SHINY_SPRITE_PATH = "../assets/graphics/Pokemon/Front shiny/";
  var ICON_SPRITE_PATH = "../assets/graphics/Pokemon/Icons/";
  var ITEM_ICON_PATH = "../assets/graphics/Items/";
  var TRAINER_SPRITE_PATH = "../assets/graphics/Trainers/";
  var BATTLE_UI_PATH = "../assets/graphics/UI/Battle/";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var CATEGORY_ICON_WIDTH = 64;
  var CATEGORY_ICON_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];
  var CATEGORY_ICON_ROWS = {
    Physical: 0,
    Special: 1,
    Status: 2
  };
  var SHAPE_SHEET_PATH = "../assets/graphics/UI/Pokedex/icon_shapes.png";
  var SHAPE_ICON_SIZE = 60;
  var SHAPE_ICON_MAP = {
    Head: 0,
    Serpentine: 1,
    Finned: 2,
    HeadArms: 3,
    HeadBase: 4,
    BipedalTail: 5,
    HeadLegs: 6,
    Quadruped: 7,
    Winged: 8,
    Multiped: 9,
    MultiBody: 10,
    Bipedal: 11,
    MultiWinged: 12,
    Insectoid: 13
  };
  var HABITAT_SHEET_PATH = "../assets/graphics/Plugins/Pokedex Data Page/habitats.png";
  var HABITAT_ICON_WIDTH = 64;
  var HABITAT_ICON_HEIGHT = 48;
  var HABITAT_ICON_MAP = {
    Unknown: 0,
    Grassland: 1,
    Forest: 2,
    WatersEdge: 3,
    Sea: 4,
    Cave: 5,
    Mountain: 6,
    RoughTerrain: 7,
    Urban: 8,
    Rare: 9
  };
  var EGG_GROUP_SHEET_PATH = "../assets/graphics/Plugins/Pokedex Data Page/egg_groups.png";
  var EGG_GROUP_ICON_WIDTH = 62;
  var EGG_GROUP_ICON_HEIGHT = 28;
  var EGG_GROUP_ROWS = [
    "Unknown",
    "Undiscovered",
    "Monster",
    "Water1",
    "Bug",
    "Flying",
    "Field",
    "Fairy",
    "Grass",
    "HumanLike",
    "Water3",
    "Mineral",
    "Amorphous",
    "Water2",
    "Ditto",
    "Dragon",
    "Ancestor",
    "SkyCrest",
    "Bestial",
    "Titan",
    "Overlord",
    "Nebulous",
    "Enchanted",
    "Ultra"
  ];
  var EGG_GROUP_DEFENSIVE_MODIFIERS = {
    water1: [
      { attackingTypeId: "WATER", multiplier: 2 / 3 }
    ],
    water2: [
      { attackingTypeId: "WATER", multiplier: 2 / 3 }
    ],
    water3: [
      { attackingTypeId: "WATER", multiplier: 2 / 3 }
    ],
    flying: [
      { attackingTypeId: "GROUND", immunity: true }
    ],
    overlord: [
      { attackingTypeId: "DRAGON", multiplier: 1 / 1.25 }
    ],
    skycrest: [
      { attackingTypeId: "GROUND", immunity: true }
    ]
  };
  var ABILITY_DEFENSIVE_MODIFIERS = {
    ARCANEMAGE: { attackingTypeId: "POISON", immunity: true },
    COSMICDUST: { attackingTypeId: "LIGHT", immunity: true },
    DRYSKIN: { attackingTypeId: "WATER", immunity: true },
    EARTHEATER: { attackingTypeId: "GROUND", immunity: true },
    FLAMEABSORB: { attackingTypeId: "FIRE", immunity: true },
    FLASHFIRE: { attackingTypeId: "FIRE", immunity: true },
    LEVITATE: { attackingTypeId: "GROUND", immunity: true },
    LIGHTNINGROD: { attackingTypeId: "ELECTRIC", immunity: true },
    MOTORDRIVE: { attackingTypeId: "ELECTRIC", immunity: true },
    MOUNTAINEER: { attackingTypeId: "ROCK", immunity: true },
    POISONABSORB: { attackingTypeId: "POISON", immunity: true },
    POTENTPOISON: { attackingTypeId: "POISON", immunity: true },
    PURIFYINGBARK: { attackingTypeId: "WATER", immunity: true },
    SAPSIPPER: { attackingTypeId: "GRASS", immunity: true },
    STARLIGHT: { attackingTypeId: "LIGHT", immunity: true },
    STORMDRAIN: { attackingTypeId: "WATER", immunity: true },
    THUNDEROUSCRY: { attackingTypeId: "ELECTRIC", immunity: true },
    UNDERWEATHER: { attackingTypeId: "POISON", immunity: true },
    VENGEFULSPIRIT: { attackingTypeId: "POISON", immunity: true },
    VOLCANICROAR: { attackingTypeId: "FIRE", immunity: true },
    VOLTABSORB: { attackingTypeId: "ELECTRIC", immunity: true },
    WATERABSORB: { attackingTypeId: "WATER", immunity: true },
    WELLBAKEDBODY: { attackingTypeId: "FIRE", immunity: true }
  };
  var FOOTPRINTS_PATH = "../assets/graphics/Pokemon/Footprints/";
  var ULTRA_ICON_PATH = "../assets/graphics/Plugins/Z-Power/icon_ultra.png";
  var HYBRID_BRANCH_STORAGE_KEY = "dragonscale-hybrid-branch-overrides";
  var HYBRID_FILTER_STORAGE_KEY = "dragonscale-hybrid-ranking-filter";
  var TERA_TYPE_SHEET_PATH = "../assets/graphics/Plugins/Terastallization/tera_types.png";
  var TERA_TYPE_ICON_SIZE = 32;
  var POKEMON_ICON_FRAME_SIZE = 64;
  var FORM_MARKER_ICONS = {
    mega: BATTLE_UI_PATH + "icon_mega.png",
    primalKyogre: BATTLE_UI_PATH + "icon_primal_Kyogre.png",
    primalGroudon: BATTLE_UI_PATH + "icon_primal_Groudon.png",
    gmax: "../assets/graphics/Plugins/Dynamax/gmax_factor.png",
    ultra: ULTRA_ICON_PATH
  };
  var BASE_STAT_LABELS = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];
  var BASE_STAT_CLASS_NAMES = ["hp", "attack", "defense", "sp-atk", "sp-def", "speed"];
  var EV_STAT_ORDER = [
    { key: "HP", label: "HP", className: "hp" },
    { key: "ATTACK", label: "Atk", className: "attack" },
    { key: "DEFENSE", label: "Def", className: "defense" },
    { key: "SPECIAL_ATTACK", label: "Sp.Atk", className: "sp-atk" },
    { key: "SPECIAL_DEFENSE", label: "Sp.Def", className: "sp-def" },
    { key: "SPEED", label: "Speed", className: "speed" }
  ];
  var WILD_ITEM_RARITIES = [
    { suffix: "Common", label: "Common" },
    { suffix: "Uncommon", label: "Uncommon" },
    { suffix: "Rare", label: "Rare" }
  ];
  var GENDER_RATIO_MAP = {
    AlwaysMale: { male: 100, female: 0, label: "100% male" },
    AlwaysFemale: { male: 0, female: 100, label: "100% female" },
    Genderless: { male: 0, female: 0, label: "Genderless", genderless: true },
    FemaleOneEighth: { male: 87.5, female: 12.5 },
    Female25Percent: { male: 75, female: 25 },
    Female50Percent: { male: 50, female: 50 },
    Female75Percent: { male: 25, female: 75 },
    FemaleSevenEighths: { male: 12.5, female: 87.5 }
  };
  var POKEMON_COLOR_MAP = {
    Black: {
      background: "linear-gradient(180deg, rgba(58, 58, 66, 0.9), rgba(28, 28, 34, 0.88))",
      border: "rgba(14, 14, 18, 0.45)"
    },
    Blue: {
      background: "linear-gradient(180deg, rgba(121, 181, 248, 0.72), rgba(56, 119, 202, 0.6))",
      border: "rgba(42, 94, 168, 0.34)"
    },
    Brown: {
      background: "linear-gradient(180deg, rgba(203, 162, 118, 0.72), rgba(148, 101, 62, 0.6))",
      border: "rgba(120, 76, 43, 0.34)"
    },
    Gray: {
      background: "linear-gradient(180deg, rgba(215, 218, 226, 0.82), rgba(154, 160, 173, 0.62))",
      border: "rgba(109, 114, 126, 0.3)"
    },
    Green: {
      background: "linear-gradient(180deg, rgba(162, 225, 127, 0.74), rgba(91, 164, 71, 0.6))",
      border: "rgba(66, 125, 52, 0.34)"
    },
    Pink: {
      background: "linear-gradient(180deg, rgba(249, 190, 214, 0.82), rgba(225, 124, 167, 0.56))",
      border: "rgba(189, 97, 136, 0.3)"
    },
    Purple: {
      background: "linear-gradient(180deg, rgba(202, 166, 242, 0.76), rgba(131, 88, 191, 0.58))",
      border: "rgba(101, 63, 155, 0.32)"
    },
    Red: {
      background: "linear-gradient(180deg, rgba(247, 159, 150, 0.8), rgba(220, 88, 72, 0.58))",
      border: "rgba(177, 56, 44, 0.34)"
    },
    White: {
      background: "linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(228, 232, 236, 0.74))",
      border: "rgba(176, 183, 193, 0.34)"
    },
    Yellow: {
      background: "linear-gradient(180deg, rgba(255, 236, 136, 0.84), rgba(233, 192, 62, 0.62))",
      border: "rgba(191, 152, 38, 0.34)"
    }
  };
  var PRIORITY_FIELDS = [
    "Types",
    "Abilities",
    "HiddenAbilities",
    "BaseStats",
    "GenderRatio",
    "GrowthRate",
    "BaseExp",
    "CatchRate",
    "Happiness",
    "EggGroups",
    "HatchSteps",
    "Height",
    "Weight",
    "Color",
    "Shape",
    "Habitat",
    "EVs",
    "Evolutions",
    "Moves",
    "TutorMoves",
    "EggMoves",
    "Pokedex"
  ];
  var FULL_WIDTH_FIELDS = {
    Pokedex: true,
    Moves: true,
    TutorMoves: true,
    EggMoves: true,
    Evolutions: true
  };
  var HIDDEN_DETAIL_FIELDS = {
    Abilities: true,
    HiddenAbilities: true,
    Innates: true,
    Category: true,
    Generation: true,
    Habitat: true,
    EVs: true,
    EggGroups: true,
    HatchSteps: true,
    Moves: true,
    TutorMoves: true,
    EggMoves: true,
    RivalSpecies: true,
    SpeciesSOS: true,
    ConditionalSOS: true,
    CallRateSOS: true,
    WildDropCommon: true,
    WildDropUncommon: true,
    WildDropRare: true,
    WildItemCommon: true,
    WildItemUncommon: true,
    WildItemRare: true,
    FormName: true,
    PokedexForm: true
  };
  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });
  var evolutionGraphCache = new Map();
  var trainerTypeLookupCache = null;
  var trainerTypeLookupSource = null;

  function toDisplayName(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/(^|[\s/-])([a-z])/g, function (match, prefix, letter) {
        return prefix + letter.toUpperCase();
      });
  }

  function formatTypes(typesValue) {
    if (!typesValue) return [];
    return String(typesValue)
      .split(",")
      .map(function (type) {
        return type.trim();
      })
      .filter(Boolean);
  }

  function hasTypeId(typeIds, targetTypeId) {
    var normalizedTarget = String(targetTypeId || "").trim().toUpperCase();
    return (typeIds || []).some(function (typeId) {
      return String(typeId || "").trim().toUpperCase() === normalizedTarget;
    });
  }

  function normalizeSpeciesId(value) {
    return String(value || "").trim();
  }

  function getTypeData(typeId) {
    var typeIndex =
      window.dragonscaleData &&
      window.dragonscaleData.typeIndex &&
      Array.isArray(window.dragonscaleData.typeIndex.types)
        ? window.dragonscaleData.typeIndex
        : null;
    if (!typeIndex) return null;
    var typeLookup = typeIndex.typesByTypeId || {};
    var typePosition = typeLookup[typeId];
    if (typePosition === undefined || typePosition === null) return null;
    return typeIndex.types[typePosition] || null;
  }

  function getAllTypes() {
    return window.dragonscaleData &&
      window.dragonscaleData.typeIndex &&
      Array.isArray(window.dragonscaleData.typeIndex.types)
      ? window.dragonscaleData.typeIndex.types.slice()
      : [];
  }

  function getTrainerBlueprintLoader() {
    return window.dragonscaleTrainerBlueprintLoader || null;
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
    var normalizedId = String(trainerTypeId || "").trim();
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

  function buildTrainerSpriteUrl(spriteFile) {
    var normalizedPath = String(spriteFile || "").trim();
    return normalizedPath ? TRAINER_SPRITE_PATH + encodeURIComponent(normalizedPath) : "";
  }

  function getTypeSheetColumn(typeCount) {
    if (typeCount <= 2) return TYPE_SHEET_COLUMNS[0];
    if (typeCount <= 4) return TYPE_SHEET_COLUMNS[1];
    return TYPE_SHEET_COLUMNS[2];
  }

  function parseFlagList(value) {
    return String(value || "")
      .split(",")
      .map(function (flag) {
        return flag.trim();
      })
      .filter(Boolean);
  }

  function hasFlagValue(flagsValue, targetFlag) {
    var normalizedTarget = String(targetFlag || "").trim().toUpperCase();
    if (!normalizedTarget) return false;

    return parseFlagList(flagsValue).some(function (flag) {
      return String(flag || "").trim().toUpperCase() === normalizedTarget;
    });
  }

  function buildTrainerDetailsUrl(trainerKey) {
    return "../trainers/details.html?trainerKey=" +
      encodeURIComponent(String(trainerKey || "").trim());
  }

  function formatTrainerSectionLabel(pageKey) {
    var normalizedPageKey = String(pageKey || "").trim().replace(/-/g, " ");
    return normalizedPageKey ? toDisplayName(normalizedPageKey) : "Trainers";
  }

  function isLegendaryOrMythicalSpecies(entry) {
    if (!entry) return false;

    var speciesEntry = findPokemonEntry(entry.speciesId);
    var flagValues = [];

    if (entry.fields && entry.fields.Flags) {
      flagValues.push(entry.fields.Flags);
    }
    if (speciesEntry && speciesEntry.fields && speciesEntry.fields.Flags) {
      flagValues.push(speciesEntry.fields.Flags);
    }

    return flagValues.some(function (flagsValue) {
      return hasFlagValue(flagsValue, "LEGENDARY") || hasFlagValue(flagsValue, "MYTHICAL");
    });
  }

  function getInterestedTrainerEntries(speciesId) {
    var loader = getTrainerBlueprintLoader();
    if (!loader || typeof loader.getByInterestedSpeciesId !== "function") {
      return [];
    }

    return loader.getByInterestedSpeciesId(speciesId).slice().sort(function (left, right) {
      var nameComparison = collator.compare(
        String(left && left.displayName || ""),
        String(right && right.displayName || "")
      );
      if (nameComparison !== 0) {
        return nameComparison;
      }

      return collator.compare(
        String(left && left.pageKey || ""),
        String(right && right.pageKey || "")
      );
    });
  }

  function buildInterestedTrainerCard(trainerEntry) {
    var trainerClass = getTrainerClassRecord(trainerEntry.trainerTypeId);
    var displayName = trainerEntry.displayName || trainerEntry.trainerLabel || "Trainer";
    var card = document.createElement("a");
    card.className = "pokemon-detail__trainer-interest-card";
    card.href = buildTrainerDetailsUrl(trainerEntry.key);

    var media = document.createElement("span");
    media.className = "pokemon-detail__trainer-interest-media";

    if (trainerClass && trainerClass.spriteFile) {
      var image = document.createElement("img");
      image.className = "pokemon-detail__trainer-interest-image";
      image.src = buildTrainerSpriteUrl(trainerClass.spriteFile);
      image.alt = "";
      image.loading = "lazy";
      media.appendChild(image);
    } else {
      var fallback = document.createElement("span");
      fallback.className = "pokemon-detail__trainer-interest-fallback";
      fallback.textContent = displayName;
      media.appendChild(fallback);
    }

    var copy = document.createElement("span");
    copy.className = "pokemon-detail__trainer-interest-copy";

    var name = document.createElement("span");
    name.className = "pokemon-detail__trainer-interest-name";
    name.textContent = displayName;
    copy.appendChild(name);

    var meta = document.createElement("span");
    meta.className = "pokemon-detail__trainer-interest-meta";
    meta.textContent =
      trainerEntry.trainerClass && trainerEntry.trainerClass.label ||
      trainerEntry.trainerTypeId ||
      formatTrainerSectionLabel(trainerEntry.pageKey);
    copy.appendChild(meta);

    var detailParts = [];
    if (trainerEntry.trainerClass && trainerEntry.trainerClass.label) {
      detailParts.push(trainerEntry.trainerClass.label);
    }
    if (trainerEntry.pageKey) {
      detailParts.push(formatTrainerSectionLabel(trainerEntry.pageKey));
    }
    if (detailParts.length) {
      card.title = detailParts.join(" | ");
    }

    card.appendChild(media);
    card.appendChild(copy);
    return card;
  }

  function buildInterestedTrainersSection(entry) {
    if (!entry || !isLegendaryOrMythicalSpecies(entry)) {
      return null;
    }

    var interestedTrainers = getInterestedTrainerEntries(entry.speciesId);
    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Interested Trainers";

    var note = document.createElement("p");
    note.className = "pokemon-detail__section-note";
    note.textContent =
      "Trainer blueprints can mark legendary and mythical Pokemon as active interests.";

    var groups = document.createElement("div");
    groups.className = "pokemon-detail__info-grid";

    var countCard = document.createElement("article");
    countCard.className = "pokemon-detail__info-card";

    var countLabel = document.createElement("h3");
    countLabel.className = "pokemon-detail__subsection-title";
    countLabel.textContent = "Tracked Count";

    var countValue = document.createElement("p");
    countValue.className = "pokemon-detail__location-value";
    countValue.textContent = interestedTrainers.length === 1
      ? "1 trainer"
      : String(interestedTrainers.length) + " trainers";

    var countNote = document.createElement("p");
    countNote.className = "pokemon-detail__location-note";
    countNote.textContent = interestedTrainers.length
      ? "Documented in the current trainer blueprint export."
      : "No trainer blueprints currently list this species.";

    countCard.appendChild(countLabel);
    countCard.appendChild(countValue);
    countCard.appendChild(countNote);
    groups.appendChild(countCard);

    var listCard = document.createElement("article");
    listCard.className = "pokemon-detail__info-card";

    var listLabel = document.createElement("h3");
    listLabel.className = "pokemon-detail__subsection-title";
    listLabel.textContent = "Trainer List";
    listCard.appendChild(listLabel);

    if (interestedTrainers.length) {
      var trainerList = document.createElement("div");
      trainerList.className = "pokemon-detail__trainer-interest-list";
      interestedTrainers.forEach(function (trainerEntry) {
        trainerList.appendChild(buildInterestedTrainerCard(trainerEntry));
      });
      listCard.appendChild(trainerList);
    } else {
      var emptyState = document.createElement("p");
      emptyState.className = "pokemon-detail__empty-value";
      emptyState.textContent = "No trainers have this species listed as an interest yet.";
      listCard.appendChild(emptyState);
    }

    groups.appendChild(listCard);

    section.appendChild(title);
    section.appendChild(note);
    section.appendChild(groups);
    return section;
  }

  function getTeraTypeFromFlags(flagsValue) {
    var flags = parseFlagList(flagsValue);
    for (var i = 0; i < flags.length; i += 1) {
      var match = flags[i].match(/^TeraType_(.+)$/i);
      if (match) {
        return String(match[1] || "").trim().toUpperCase();
      }
    }
    return null;
  }

  function buildTypeBadge(typeId, typeCount) {
    var typeData = getTypeData(typeId);
    if (typeData && Number.isInteger(typeData.iconPosition)) {
      var sprite = document.createElement("span");
      var column = getTypeSheetColumn(typeCount);
      sprite.className = "type-sprite";
      sprite.setAttribute("role", "img");
      sprite.setAttribute("aria-label", toDisplayName(typeId) + " type");
      sprite.style.width = column.width + "px";
      sprite.style.height = TYPE_SHEET_ROW_HEIGHT + "px";
      sprite.style.backgroundImage = "url('" + TYPE_SHEET_PATH + "')";
      sprite.style.backgroundPosition =
        "-" + column.x + "px -" + (typeData.iconPosition * TYPE_SHEET_ROW_HEIGHT) + "px";
      return sprite;
    }

    var badge = document.createElement("span");
    badge.className = "type-badge";
    badge.textContent = toDisplayName(typeId);
    return badge;
  }

  function buildTypesUrl(typeId) {
    var normalizedTypeId = String(typeId || "").trim().toUpperCase();
    if (!normalizedTypeId) return "types.html";
    return "types.html#" + encodeURIComponent(normalizedTypeId);
  }

  function buildLinkedTypeBadge(typeId, typeCount) {
    var link = document.createElement("a");
    link.className = "pokemon-detail__type-link";
    link.href = buildTypesUrl(typeId);
    link.title = toDisplayName(typeId) + " type";
    link.appendChild(buildTypeBadge(typeId, typeCount));
    return link;
  }

  function getDexData() {
    return window.dragonscaleData &&
      window.dragonscaleData.pokemonIndex &&
      Array.isArray(window.dragonscaleData.pokemonIndex.pokemon)
      ? window.dragonscaleData.pokemonIndex.pokemon
      : [];
  }

  function getRegionalDexIndexData() {
    return window.dragonscaleData &&
      window.dragonscaleData.regionalDexIndex &&
      Array.isArray(window.dragonscaleData.regionalDexIndex.regions)
      ? window.dragonscaleData.regionalDexIndex
      : null;
  }

  function getSpeciesDexIndex(speciesId) {
    var targetId = normalizeSpeciesId(speciesId).toUpperCase();
    if (!targetId) return -1;
    return getDexData().findIndex(function (entry) {
      return String(entry.speciesId || "").toUpperCase() === targetId;
    });
  }

  function getItemData() {
    return window.dragonscaleData &&
      window.dragonscaleData.itemIndex &&
      Array.isArray(window.dragonscaleData.itemIndex.items)
      ? window.dragonscaleData.itemIndex.items
      : [];
  }

  function getAbilityData() {
    return window.dragonscaleData &&
      window.dragonscaleData.abilityIndex &&
      Array.isArray(window.dragonscaleData.abilityIndex.abilities)
      ? window.dragonscaleData.abilityIndex.abilities
      : [];
  }

  function getRequestedSpeciesId() {
    var params = new URLSearchParams(window.location.search);
    var speciesId = params.get("speciesId");
    if (speciesId) return normalizeSpeciesId(speciesId);
    return normalizeSpeciesId(window.location.hash.replace(/^#/, ""));
  }

  function getRequestedDexKey() {
    var params = new URLSearchParams(window.location.search);
    var dexKey = String(params.get("dex") || "").trim().toLowerCase();
    return dexKey || null;
  }

  function normalizeFormIndex(value) {
    var formIndex = Number(value);
    if (!Number.isInteger(formIndex) || formIndex < 0) return 0;
    return formIndex;
  }

  function getRequestedFormIndex() {
    var params = new URLSearchParams(window.location.search);
    return normalizeFormIndex(params.get("form"));
  }

  function getRegionalDexRegion(regionKey) {
    var regionalDexIndex = getRegionalDexIndexData();
    var normalizedKey = String(regionKey || "").trim().toLowerCase();
    if (!regionalDexIndex || !normalizedKey) return null;
    var regionPosition = regionalDexIndex.regionsByKey
      ? regionalDexIndex.regionsByKey[normalizedKey]
      : undefined;
    if (regionPosition === undefined || regionPosition === null) return null;
    return regionalDexIndex.regions[regionPosition] || null;
  }

  function findPokemonEntry(speciesId) {
    var targetId = normalizeSpeciesId(speciesId).toUpperCase();
    if (!targetId) return null;
    return (
      getDexData().find(function (entry) {
        return String(entry.speciesId || "").toUpperCase() === targetId;
      }) || null
    );
  }

  function findItemEntry(itemId) {
    var targetId = String(itemId || "").trim().toUpperCase();
    if (!targetId) return null;
    return (
      getItemData().find(function (entry) {
        return String(entry.itemId || "").toUpperCase() === targetId;
      }) || null
    );
  }

  function getItemDisplayName(itemId) {
    var entry = findItemEntry(itemId);
    return entry ? entry.name : String(itemId || "").trim();
  }

  function findAbilityEntry(abilityId) {
    var targetId = String(abilityId || "").trim().toUpperCase();
    if (!targetId) return null;
    return (
      getAbilityData().find(function (entry) {
        return String(entry.abilityId || "").toUpperCase() === targetId;
      }) || null
    );
  }

  function getAbilityDisplayName(abilityId) {
    var entry = findAbilityEntry(abilityId);
    return entry ? entry.name : formatFieldValue(abilityId);
  }

  function buildAbilitiesUrl(abilityId) {
    var normalizedId = String(abilityId || "").trim().toUpperCase();
    if (!normalizedId) return "abilities.html";
    return "abilities.html#" + encodeURIComponent(normalizedId);
  }

  function getFormEntries(entry) {
    if (entry && Array.isArray(entry.forms) && entry.forms.length) {
      return entry.forms.slice().sort(function (left, right) {
        if (left.pokedexForm !== right.pokedexForm) {
          return left.pokedexForm - right.pokedexForm;
        }
        return left.rawFormIndex - right.rawFormIndex;
      });
    }

    return [{
      rawFormIndex: 0,
      pokedexForm: 0,
      formName: "Base",
      fields: entry && entry.fields ? entry.fields : {},
      innateSets: entry && entry.innateSets ? entry.innateSets : {},
      sourceFiles: entry && entry.sourceFiles ? entry.sourceFiles : [],
      wildPopulation: entry && entry.wildPopulation ? entry.wildPopulation : null
    }];
  }

  function findFormEntry(entry, pokedexForm) {
    var targetForm = normalizeFormIndex(pokedexForm);
    var forms = getFormEntries(entry);
    return (
      forms.find(function (formEntry) {
        return normalizeFormIndex(formEntry.pokedexForm) === targetForm;
      }) || forms[0] || null
    );
  }

  function findFormEntryByRawIndex(entry, rawFormIndex) {
    var targetRawForm = normalizeFormIndex(rawFormIndex);
    var forms = getFormEntries(entry);
    return (
      forms.find(function (formEntry) {
        return normalizeFormIndex(formEntry.rawFormIndex) === targetRawForm;
      }) || forms[0] || null
    );
  }

  function getFormDisplayName(formEntry) {
    if (!formEntry) {
      return "Base";
    }

    var normalizedForm = normalizeFormIndex(formEntry.pokedexForm);
    var fieldFormName = formEntry.fields && formEntry.fields.FormName
      ? String(formEntry.fields.FormName).trim()
      : "";
    var explicitFormName = formEntry.formName ? String(formEntry.formName).trim() : "";

    if (normalizedForm === 0) {
      if (explicitFormName && explicitFormName !== "Base") {
        return explicitFormName;
      }
      if (fieldFormName) {
        return fieldFormName;
      }
      return "Base";
    }

    return explicitFormName || fieldFormName || ("Form " + String(normalizedForm));
  }

  function buildDisplayEntry(speciesEntry, requestedFormIndex) {
    if (!speciesEntry) return null;

    var formEntry = findFormEntry(speciesEntry, requestedFormIndex);
    if (!formEntry) return null;

    return {
      nationalDex: speciesEntry.nationalDex,
      speciesId: speciesEntry.speciesId,
      name: speciesEntry.name,
      fields: formEntry.fields || speciesEntry.fields || {},
      forms: getFormEntries(speciesEntry),
      innateSets: formEntry.innateSets || {},
      sourceFiles: formEntry.sourceFiles || speciesEntry.sourceFiles || [],
      rawFormIndex: normalizeFormIndex(formEntry.rawFormIndex),
      pokedexForm: normalizeFormIndex(formEntry.pokedexForm),
      formName: getFormDisplayName(formEntry),
      wildPopulation: formEntry.wildPopulation || speciesEntry.wildPopulation || null
    };
  }

  function normalizeInnateSetIndex(value) {
    var parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 1) return 1;
    return Math.floor(parsed);
  }

  function getInnateSets(entry) {
    var sets = {};
    var source = entry && entry.innateSets && typeof entry.innateSets === "object"
      ? entry.innateSets
      : {};

    Object.keys(source).forEach(function (key) {
      var setIndex = normalizeInnateSetIndex(key);
      var list = Array.isArray(source[key])
        ? source[key].slice()
        : parseIdList(source[key]);
      if (list.length) {
        sets[setIndex] = list;
      }
    });

    if (!sets[1]) {
      var currentInnates = parseIdList(entry && entry.fields && entry.fields.Innates);
      if (currentInnates.length) {
        sets[1] = currentInnates;
      }
    }

    return sets;
  }

  function getInnatesForSet(entry, setIndex) {
    var sets = getInnateSets(entry);
    var normalizedSet = normalizeInnateSetIndex(setIndex);
    if (sets[normalizedSet]) return sets[normalizedSet].slice();
    if (sets[1]) return sets[1].slice();
    var available = Object.keys(sets)
      .map(function (key) { return normalizeInnateSetIndex(key); })
      .sort(function (left, right) { return left - right; });
    if (available.length) return sets[available[0]].slice();
    return [];
  }

  function applyInnateSetToEntry(entry, setIndex) {
    var nextFields = Object.assign({}, entry && entry.fields);
    var innates = getInnatesForSet(entry, setIndex);
    if (innates.length) {
      nextFields.Innates = innates.join(",");
    } else {
      delete nextFields.Innates;
    }
    return Object.assign({}, entry, { fields: nextFields });
  }

  function getBaseFormTypes(speciesId) {
    var speciesEntry = findPokemonEntry(speciesId);
    if (!speciesEntry) return [];
    var baseEntry = buildDisplayEntry(speciesEntry, 0) || buildDisplayEntry(speciesEntry, null);
    return formatTypes(baseEntry && baseEntry.fields && baseEntry.fields.Types);
  }

  function getShadowToggleState(entry) {
    var currentTypes = formatTypes(entry && entry.fields && entry.fields.Types);
    if (!hasTypeId(currentTypes, "SHADOW")) {
      return {
        eligible: true,
        reason: "Add Shadow typing and preview the shadow sprite."
      };
    }

    var baseTypes = getBaseFormTypes(entry && entry.speciesId);
    if (hasTypeId(baseTypes, "SHADOW")) {
      return {
        eligible: false,
        reason: "This Pokemon is already inherently shadow-typed."
      };
    }

    return {
      eligible: true,
      reason: "This shadow-typed form can still be flagged as a Shadow Pokemon."
    };
  }

  function buildDetailsUrl(speciesId, pokedexForm, dexKey) {
    var url = "details.html?speciesId=" + encodeURIComponent(speciesId);
    var normalizedForm = normalizeFormIndex(pokedexForm);
    if (normalizedForm > 0) {
      url += "&form=" + encodeURIComponent(String(normalizedForm));
    }
    var resolvedDexKey = dexKey;
    if (resolvedDexKey === undefined) {
      resolvedDexKey = getRequestedDexKey();
    }
    if (resolvedDexKey) {
      url += "&dex=" + encodeURIComponent(String(resolvedDexKey));
    }
    return url;
  }

  function formatDexNumber(number, dexKind, totalCount) {
    var width = dexKind === "national"
      ? 4
      : Math.max(3, String(totalCount || 0).length);
    return "#" + String(number).padStart(width, "0");
  }

  function getNationalDexContext(entry) {
    var dexData = getDexData();
    var currentIndex = getSpeciesDexIndex(entry.speciesId);
    if (currentIndex < 0) return null;
    return {
      kind: "national",
      key: null,
      name: "National",
      label: "National Dex",
      totalCount: dexData.length,
      currentIndex: currentIndex,
      currentNumber: entry.nationalDex,
      backHref: "national-dex.html",
      backText: "Back to National Dex",
      entries: dexData.map(function (speciesEntry) {
        return {
          speciesEntry: speciesEntry,
          dexNumber: speciesEntry.nationalDex
        };
      })
    };
  }

  function buildRegionalDexNavigationEntry(regionalEntry) {
    if (!regionalEntry) return null;
    var speciesEntry = findPokemonEntry(regionalEntry.speciesId);
    if (!speciesEntry) return null;

    var formEntry = findFormEntryByRawIndex(speciesEntry, regionalEntry.rawFormIndex);
    var targetPokedexForm = formEntry
      ? normalizeFormIndex(formEntry.pokedexForm)
      : 0;

    return {
      speciesEntry: speciesEntry,
      dexNumber: regionalEntry.regionalDex,
      pokedexForm: targetPokedexForm,
      rawFormIndex: formEntry ? normalizeFormIndex(formEntry.rawFormIndex) : 0
    };
  }

  function getRegionalDexContext(entry) {
    var requestedDexKey = getRequestedDexKey();
    if (!requestedDexKey) return null;

    var region = getRegionalDexRegion(requestedDexKey);
    if (!region || !Array.isArray(region.entries) || !region.entries.length) {
      return null;
    }

    var entries = region.entries
      .map(buildRegionalDexNavigationEntry)
      .filter(Boolean);

    var currentIndex = entries.findIndex(function (regionalEntry) {
      return regionalEntry.speciesEntry.speciesId === entry.speciesId &&
        normalizeFormIndex(regionalEntry.pokedexForm) === normalizeFormIndex(entry.pokedexForm);
    });
    if (currentIndex < 0) return null;

    return {
      kind: "regional",
      key: region.key,
      name: region.name,
      label: region.name + " Dex",
      totalCount: entries.length,
      currentIndex: currentIndex,
      currentNumber: entries[currentIndex].dexNumber,
      backHref: "../game/locations.html#region-" + region.key,
      backText: "Back to " + region.name + " Dex",
      entries: entries
    };
  }

  function getDexContext(entry) {
    return getRegionalDexContext(entry) || getNationalDexContext(entry);
  }

  function normalizePokemonSearchText(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
  }

  function findPokemonSearchMatch(searchValue) {
    var rawSearch = String(searchValue || "").trim();
    var dexOptionMatch = rawSearch.match(/^#?0*(\d+)\s+(.+)$/);
    var normalizedSearch = normalizePokemonSearchText(
      dexOptionMatch ? dexOptionMatch[2] : rawSearch
    );
    var numericSearch = dexOptionMatch
      ? String(Number(dexOptionMatch[1]))
      : String(Number(rawSearch.replace(/^#/, "")));
    if (!normalizedSearch) return null;

    return getDexData().find(function (speciesEntry) {
      return normalizePokemonSearchText(speciesEntry.name) === normalizedSearch ||
        normalizePokemonSearchText(speciesEntry.speciesId) === normalizedSearch ||
        String(speciesEntry.nationalDex || "") === normalizedSearch ||
        (
          numericSearch !== "NaN" &&
          String(speciesEntry.nationalDex || "") === numericSearch
        );
    }) || getDexData().find(function (speciesEntry) {
      return normalizePokemonSearchText(speciesEntry.name).indexOf(normalizedSearch) !== -1 ||
        normalizePokemonSearchText(speciesEntry.speciesId).indexOf(normalizedSearch) !== -1;
    }) || null;
  }

  function formatPokemonSearchOption(speciesEntry) {
    return formatDexNumber(speciesEntry.nationalDex, "national", 0) + " " + speciesEntry.name;
  }

  function buildPokemonDetailSearch(dexContext) {
    var form = document.createElement("form");
    form.className = "pokemon-detail__search";
    form.setAttribute("role", "search");

    var datalistId = "pokemon-detail-search-options";
    var input = document.createElement("input");
    input.className = "pokemon-detail__search-input";
    input.type = "search";
    input.placeholder = "Search Pokemon";
    input.setAttribute("aria-label", "Search Pokemon");
    input.setAttribute("list", datalistId);

    var datalist = document.createElement("datalist");
    datalist.id = datalistId;
    getDexData().forEach(function (speciesEntry) {
      var option = document.createElement("option");
      option.value = formatPokemonSearchOption(speciesEntry);
      option.label = speciesEntry.speciesId;
      datalist.appendChild(option);
    });

    var button = document.createElement("button");
    button.className = "pokemon-detail__search-button";
    button.type = "submit";
    button.textContent = "Go";

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var match = findPokemonSearchMatch(input.value);
      if (!match) {
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
        return;
      }

      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      window.location.href = buildDetailsUrl(match.speciesId, 0, dexContext && dexContext.key);
    });

    input.addEventListener("input", function () {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
    });

    form.appendChild(input);
    form.appendChild(button);
    form.appendChild(datalist);
    return form;
  }

  function getWildPopulation(entry) {
    if (entry && entry.wildPopulation && entry.wildPopulation.kind) {
      return entry.wildPopulation;
    }
    return { kind: "infinite" };
  }

  function formatWildPopulationValue(wildPopulation) {
    var resolvedPopulation = wildPopulation && wildPopulation.kind
      ? wildPopulation
      : { kind: "infinite" };
    if (resolvedPopulation.kind === "extinct") {
      return "Extinct in the wild";
    }
    if (resolvedPopulation.kind === "finite") {
      var count = Number(resolvedPopulation.count || 0);
      var specimenLabel = count === 1 ? "specimen" : "specimens";
      return count.toLocaleString() + " known wild " + specimenLabel;
    }
    return "Theoretically infinite";
  }

  function formatWildPopulationNote(wildPopulation) {
    var resolvedPopulation = wildPopulation && wildPopulation.kind
      ? wildPopulation
      : { kind: "infinite" };
    if (resolvedPopulation.kind === "extinct") {
      return "No living specimens remain in the wild. Revival only.";
    }
    if (resolvedPopulation.kind === "finite") {
      return "Tracked as a limited wild population.";
    }
    return "No finite wild population marker is defined for this species or form.";
  }

  function getCatchableRegions(entry) {
    var regionalDexIndex = getRegionalDexIndexData();
    var resolvedPopulation = getWildPopulation(entry);
    if (!regionalDexIndex || !Array.isArray(regionalDexIndex.regions)) {
      return null;
    }
    if (resolvedPopulation.kind === "extinct") {
      return [];
    }

    return regionalDexIndex.regions.filter(function (region) {
      return Array.isArray(region.entries) && region.entries.some(function (regionalEntry) {
        var navigationEntry = buildRegionalDexNavigationEntry(regionalEntry);
        return navigationEntry &&
          navigationEntry.speciesEntry &&
          navigationEntry.speciesEntry.speciesId === entry.speciesId &&
          normalizeFormIndex(navigationEntry.pokedexForm) === normalizeFormIndex(entry.pokedexForm);
      });
    });
  }

  function getFormSpriteId(speciesId, rawFormIndex) {
    var normalizedForm = normalizeFormIndex(rawFormIndex);
    if (normalizedForm <= 0) return speciesId;
    return speciesId + "_" + normalizedForm;
  }

  function getIconSpritePath(speciesId, rawFormIndex) {
    return ICON_SPRITE_PATH + getFormSpriteId(speciesId, rawFormIndex) + ".png";
  }

  function getTransformationData(speciesId, formEntry) {
    if (!formEntry || normalizeFormIndex(formEntry.pokedexForm) <= 0) return null;

    var fields = formEntry.fields || {};
    var formName = String(getFormDisplayName(formEntry) || "").trim();
    var teraTypeId = getTeraTypeFromFlags(fields.Flags);

    if (/^Primal\b/i.test(formName)) {
      if (speciesId === "KYOGRE") {
        return {
          kind: "primal",
          label: "Primal Reversion",
          markerIcon: FORM_MARKER_ICONS.primalKyogre,
          markerAlt: "Primal Kyogre icon",
          requiredItemId: "BLUEORB",
          requiredItemName: getItemDisplayName("BLUEORB")
        };
      }
      if (speciesId === "GROUDON") {
        return {
          kind: "primal",
          label: "Primal Reversion",
          markerIcon: FORM_MARKER_ICONS.primalGroudon,
          markerAlt: "Primal Groudon icon",
          requiredItemId: "REDORB",
          requiredItemName: getItemDisplayName("REDORB")
        };
      }
      return null;
    }

    if (/^Mega\b/i.test(formName) || fields.MegaStone || fields.MegaMove) {
      var requiredItemId = fields.MegaStone || null;
      return {
        kind: "mega",
        label: "Mega Evolution",
        markerIcon: FORM_MARKER_ICONS.mega,
        markerAlt: "Mega Evolution icon",
        requiredItemId: requiredItemId,
        requiredItemName: requiredItemId ? getItemDisplayName(requiredItemId) : null
      };
    }

    if (/^Ultra\b/i.test(formName)) {
      return {
        kind: "ultra",
        label: "Ultra Burst",
        markerIcon: FORM_MARKER_ICONS.ultra,
        markerAlt: "Ultra Burst icon",
        requiredItemId: null,
        requiredItemName: null
      };
    }

    if (/^Eternamax\b/i.test(formName)) {
      return {
        kind: "emax",
        label: "Eternamax",
        markerIcon: FORM_MARKER_ICONS.gmax,
        markerAlt: "Eternamax icon",
        requiredItemId: null,
        requiredItemName: null
      };
    }

    if (/^Gigantamax\b/i.test(formName) || fields.GmaxMove) {
      return {
        kind: "gmax",
        label: "Gigantamax",
        markerIcon: FORM_MARKER_ICONS.gmax,
        markerAlt: "Gigantamax icon",
        requiredItemId: null,
        requiredItemName: null
      };
    }

    if (teraTypeId) {
      return {
        kind: "tera",
        label: toDisplayName(teraTypeId) + " Tera Type",
        teraTypeId: teraTypeId,
        markerAlt: toDisplayName(teraTypeId) + " Tera Type icon",
        requiredItemId: null,
        requiredItemName: null
      };
    }

    return null;
  }

  function buildFormAssetIcon(src, altText, className, titleText) {
    var icon = document.createElement("img");
    icon.className = className;
    icon.src = src;
    icon.alt = altText || "";
    if (titleText) {
      icon.title = titleText;
    }
    return icon;
  }

  function buildTeraTypeMarker(typeId, className, titleText) {
    var typeData = getTypeData(typeId);
    if (!typeData || !Number.isInteger(typeData.iconPosition)) {
      return null;
    }

    var marker = document.createElement("span");
    marker.className = className + " pokemon-detail__tera-marker";
    marker.setAttribute("role", "img");
    marker.setAttribute("aria-label", titleText || (toDisplayName(typeId) + " Tera Type icon"));
    if (titleText) {
      marker.title = titleText;
    }
    marker.style.backgroundImage = "url('" + TERA_TYPE_SHEET_PATH + "')";
    marker.style.backgroundPosition = "0 -" + (typeData.iconPosition * 28) + "px";
    marker.style.backgroundSize = "28px auto";
    return marker;
  }

  function buildTransformationMarker(transformation, className) {
    if (!transformation) return null;
    if (transformation.teraTypeId) {
      return buildTeraTypeMarker(
        transformation.teraTypeId,
        className,
        transformation.label
      );
    }
    return buildFormAssetIcon(
      transformation.markerIcon,
      transformation.markerAlt,
      className,
      transformation.label
    );
  }

  function buildTransformationIconGroup(speciesId, formEntry, iconGroupClassName) {
    var transformation = getTransformationData(speciesId, formEntry);
    if (!transformation) return null;

    var iconGroup = document.createElement("span");
    iconGroup.className =
      iconGroupClassName || "pokemon-detail__form-option-icons";

    var marker = buildTransformationMarker(
      transformation,
      "pokemon-detail__form-marker-icon"
    );
    if (marker) {
      iconGroup.appendChild(marker);
    }

    if (transformation.requiredItemId) {
      var itemIcon = buildFormAssetIcon(
        ITEM_ICON_PATH + transformation.requiredItemId + ".png",
        transformation.requiredItemName || transformation.requiredItemId,
        "pokemon-detail__form-item-icon",
        transformation.requiredItemName || transformation.requiredItemId
      );
      itemIcon.addEventListener("error", function () {
        itemIcon.remove();
      });
      iconGroup.appendChild(itemIcon);
    }

    return iconGroup;
  }

  function buildFormChoiceContent(speciesId, formEntry) {
    var content = document.createElement("span");
    content.className = "pokemon-detail__form-choice";

    var iconGroup = buildTransformationIconGroup(
      speciesId,
      formEntry,
      "pokemon-detail__form-choice-icons"
    );
    if (iconGroup) {
      content.appendChild(iconGroup);
    }

    var name = document.createElement("span");
    name.className = "pokemon-detail__form-choice-name";
    name.textContent = getFormDisplayName(formEntry);
    content.appendChild(name);
    return content;
  }

  function buildTransformationPanel(entry) {
    var transformation = getTransformationData(entry.speciesId, entry);
    if (!transformation) return null;

    var panel = document.createElement("div");
    panel.className = "pokemon-detail__transformation-panel";

    var icons = document.createElement("div");
    icons.className = "pokemon-detail__transformation-icons";

    var marker = buildTransformationMarker(
      transformation,
      "pokemon-detail__transformation-marker"
    );
    if (marker) {
      icons.appendChild(marker);
    }

    if (transformation.requiredItemId) {
      var requiredItem = buildFormAssetIcon(
        ITEM_ICON_PATH + transformation.requiredItemId + ".png",
        transformation.requiredItemName || transformation.requiredItemId,
        "pokemon-detail__transformation-item",
        transformation.requiredItemName || transformation.requiredItemId
      );
      requiredItem.addEventListener("error", function () {
        requiredItem.remove();
      });
      icons.appendChild(requiredItem);
    }

    var copy = document.createElement("div");
    copy.className = "pokemon-detail__transformation-copy";

    var label = document.createElement("p");
    label.className = "pokemon-detail__transformation-label";
    label.textContent = transformation.label;

    copy.appendChild(label);

    if (transformation.requiredItemId) {
      var note = document.createElement("p");
      note.className = "pokemon-detail__transformation-note";
      note.textContent = "Requires " +
        (transformation.requiredItemName || transformation.requiredItemId);
      copy.appendChild(note);
    }

    panel.appendChild(icons);
    panel.appendChild(copy);
    return panel;
  }

  function humanizeFieldName(key) {
    return String(key || "")
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2");
  }

  function formatShapeName(shapeValue) {
    return String(shapeValue || "")
      .replace(/([a-z])([A-Z])/g, "$1-$2")
      .trim();
  }

  function formatHabitatName(habitatValue) {
    return String(habitatValue || "")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .trim();
  }

  function normalizeEggGroupKey(eggGroupValue) {
    return String(eggGroupValue || "")
      .replace(/[^a-z0-9]/gi, "")
      .toLowerCase();
  }

  function resolveEggGroupIconData(eggGroupValue) {
    var incomingValue = String(eggGroupValue || "").trim();
    var incomingKey = normalizeEggGroupKey(incomingValue);

    for (var i = 0; i < EGG_GROUP_ROWS.length; i++) {
      var canonicalName = EGG_GROUP_ROWS[i];
      if (normalizeEggGroupKey(canonicalName) !== incomingKey) continue;
      return {
        row: i,
        column: incomingValue === canonicalName ? 0 : 1,
        label: formatHabitatName(canonicalName)
      };
    }

    return {
      row: 0,
      column: 0,
      label: "Unknown"
    };
  }

  function getEggGroupDisplayName(eggGroupValue) {
    return String(resolveEggGroupIconData(eggGroupValue).label || "")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/([A-Za-z])([0-9])/g, "$1 $2")
      .trim();
  }

  function resolveEggGroupKey(eggGroupValue) {
    var incomingValue = String(eggGroupValue || "").trim();
    var incomingKey = normalizeEggGroupKey(incomingValue);

    for (var i = 0; i < EGG_GROUP_ROWS.length; i += 1) {
      var canonicalName = EGG_GROUP_ROWS[i];
      if (normalizeEggGroupKey(canonicalName) === incomingKey) {
        return canonicalName;
      }
    }

    return incomingValue;
  }

  function buildEggGroupsUrl(eggGroupValue) {
    var resolvedKey = resolveEggGroupKey(eggGroupValue);
    if (!resolvedKey) return "eggGroups.html";
    return "eggGroups.html#" + encodeURIComponent(String(resolvedKey));
  }

  function normalizeHabitatKey(habitatValue) {
    var habitatKey = String(habitatValue || "").trim();
    if (HABITAT_ICON_MAP[habitatKey] === undefined) {
      return "Unknown";
    }
    return habitatKey;
  }

  function formatFieldValue(value) {
    if (Array.isArray(value)) return value.join(", ");
    if (value === undefined || value === null || value === "") return "—";
    return String(value).replace(/,/g, ", ");
  }

  function parseBaseStats(value) {
    var parts = String(value || "")
      .split(",")
      .map(function (part) {
        return part.trim();
      })
      .filter(Boolean);
    if (parts.length !== 6) return [];
    // PBS stores HP, Attack, Defense, Speed, Sp. Atk, Sp. Def.
    // Keep the display order HP, Attack, Defense, Sp. Atk, Sp. Def, Speed.
    return [0, 1, 2, 4, 5, 3].map(function (sourceIndex, index) {
      return {
        className: BASE_STAT_CLASS_NAMES[index],
        label: BASE_STAT_LABELS[index],
        value: Number(parts[sourceIndex])
      };
    });
  }

  function parseEVYield(value) {
    var totals = {
      HP: 0,
      ATTACK: 0,
      DEFENSE: 0,
      SPECIAL_ATTACK: 0,
      SPECIAL_DEFENSE: 0,
      SPEED: 0
    };
    var parts = String(value || "")
      .split(",")
      .map(function (part) {
        return part.trim();
      })
      .filter(Boolean);

    for (var i = 0; i < parts.length; i += 2) {
      var statKey = parts[i];
      var amount = Number(parts[i + 1] || 0);
      if (!Object.prototype.hasOwnProperty.call(totals, statKey)) continue;
      if (!Number.isFinite(amount)) continue;
      totals[statKey] = amount;
    }

    var stats = EV_STAT_ORDER.map(function (statInfo) {
      return {
        key: statInfo.key,
        label: statInfo.label,
        className: statInfo.className,
        value: totals[statInfo.key] || 0
      };
    });

    return {
      total: stats.reduce(function (sum, statEntry) {
        return sum + statEntry.value;
      }, 0),
      stats: stats
    };
  }

  function parseIdList(value) {
    return String(value || "")
      .split(",")
      .map(function (part) {
        return part.trim();
      })
      .filter(Boolean);
  }

  function parseLevelUpMoves(value) {
    var parts = String(value || "")
      .split(",")
      .map(function (part) {
        return part.trim();
      })
      .filter(Boolean);
    var learnset = [];

    for (var i = 0; i < parts.length; i += 2) {
      var level = parts[i];
      var moveId = parts[i + 1];
      if (!level || !moveId) continue;
      learnset.push({
        level: level,
        moveId: moveId
      });
    }

    return learnset;
  }

  function parseConditionalSOS(value) {
    var parts = String(value || "")
      .split(",")
      .map(function (part) {
        return part.trim();
      });
    var encounters = [];

    for (var i = 0; i < parts.length; i += 3) {
      var speciesId = parts[i];
      var encounterType = parts[i + 1] || "";
      var extraCondition = parts[i + 2] || "";
      if (!speciesId || !encounterType) continue;
      encounters.push({
        speciesId: speciesId,
        encounterType: encounterType,
        extraCondition: extraCondition
      });
    }

    return encounters;
  }

  function getMoveIndex() {
    return window.dragonscaleData &&
      window.dragonscaleData.moveIndex &&
      Array.isArray(window.dragonscaleData.moveIndex.moves)
      ? window.dragonscaleData.moveIndex
      : null;
  }

  function findMoveEntry(moveId) {
    var moveIndex = getMoveIndex();
    if (!moveIndex || !moveId) return null;
    var lookup = moveIndex.movesByMoveId || {};
    var movePosition = lookup[moveId];
    if (movePosition === undefined || movePosition === null) return null;
    return moveIndex.moves[movePosition] || null;
  }

  function formatMoveDisplayName(value) {
    return String(value || "")
      .replace(/(\d)_(?=\d)/g, "$1,")
      .replace(/_/g, " ")
      .trim();
  }

  function getMoveDisplayName(moveId) {
    var moveEntry = findMoveEntry(moveId);
    if (moveEntry && moveEntry.name) {
      return formatMoveDisplayName(moveEntry.name);
    }
    return formatMoveDisplayName(
      toDisplayName(String(moveId || "").replace(/_/g, " "))
    );
  }

  function formatMoveName(moveId) {
    return getMoveDisplayName(moveId);
  }

  function formatLearnLevel(value) {
    if (String(value) === "0") {
      return {
        text: "Evo",
        title: "Learned on evolution"
      };
    }
    return {
      text: String(value),
      title: null
    };
  }

  function sortMoveIdsByName(values) {
    return values.slice().sort(function (left, right) {
      return formatMoveName(left).localeCompare(formatMoveName(right), undefined, {
        numeric: true
      });
    });
  }

  function buildMoveCategoryBadge(categoryId) {
    var rowIndex = CATEGORY_ICON_ROWS[categoryId];
    if (rowIndex === undefined) {
      var fallback = document.createElement("span");
      fallback.className = "item-chip move-chip--category";
      fallback.textContent = categoryId || "Unknown";
      return fallback;
    }

    var sprite = document.createElement("span");
    sprite.className = "move-category-sprite";
    sprite.setAttribute("role", "img");
    sprite.setAttribute("aria-label", String(categoryId || "Unknown") + " move");
    sprite.title = categoryId || "Unknown";
    sprite.style.width = CATEGORY_ICON_WIDTH + "px";
    sprite.style.height = CATEGORY_ICON_HEIGHT + "px";
    sprite.style.backgroundImage = "url('" + CATEGORY_SHEET_PATH + "')";
    sprite.style.backgroundPosition = "0 -" + (rowIndex * CATEGORY_ICON_HEIGHT) + "px";
    return sprite;
  }

  function buildMoveDisplayContent(moveId) {
    var moveEntry = findMoveEntry(moveId);
    var content = document.createElement("div");
    content.className = "pokemon-detail__move-detail";

    var meta = document.createElement("div");
    meta.className = "pokemon-detail__move-meta";
    if (moveEntry && moveEntry.type) {
      meta.appendChild(buildLinkedTypeBadge(moveEntry.type, 1));
    }
    if (moveEntry && moveEntry.category) {
      meta.appendChild(buildMoveCategoryBadge(moveEntry.category));
    }

    var copy = document.createElement("div");
    copy.className = "pokemon-detail__move-copy";

    var name = document.createElement("p");
    name.className = "pokemon-detail__move-name";
    name.textContent = getMoveDisplayName(moveId);

    var id = document.createElement("p");
    id.className = "pokemon-detail__move-id-text";
    id.textContent = moveId;

    copy.appendChild(name);
    copy.appendChild(id);

    if (meta.childNodes.length) {
      content.appendChild(meta);
    }
    content.appendChild(copy);

    if (moveEntry && moveEntry.fields && moveEntry.fields.Description) {
      content.title = moveEntry.fields.Description;
    }

    return content;
  }

  function buildCompactMoveCard(moveId) {
    var card = document.createElement("article");
    card.className = "pokemon-detail__move-card";
    card.appendChild(buildMoveDisplayContent(moveId));
    return card;
  }

  function parseEvolutionTargets(value) {
    var parts = String(value || "")
      .split(",")
      .map(function (part) {
        return part.trim();
      });
    var results = [];

    for (var i = 0; i < parts.length; i += 3) {
      var speciesId = parts[i];
      var method = parts[i + 1] || "";
      var parameter = parts[i + 2] || "";
      if (!speciesId || !method || method === "None") continue;
      results.push({
        speciesId: speciesId,
        method: method,
        parameter: parameter
      });
    }

    return results;
  }

  function formatEvolutionParameter(value) {
    return toDisplayName(String(value || "").replace(/_/g, " "));
  }

  function formatEvolutionMethod(method, parameter) {
    switch (method) {
    case "Level":
      return parameter ? "Level " + parameter : "Level up";
    case "LevelMale":
      return parameter ? "Level " + parameter + " (male)" : "Level up (male)";
    case "LevelFemale":
      return parameter ? "Level " + parameter + " (female)" : "Level up (female)";
    case "Item":
      return formatEvolutionParameter(parameter);
    case "ItemMale":
      return parameter
        ? "Male: " + formatEvolutionParameter(parameter)
        : "Item (male)";
    case "ItemFemale":
      return parameter
        ? "Female: " + formatEvolutionParameter(parameter)
        : "Item (female)";
    case "Trade":
      return "Trade";
    case "TradeItem":
      return parameter ? "Trade + " + formatEvolutionParameter(parameter) : "Trade";
    case "HoldItem":
      return parameter ? "Hold " + formatEvolutionParameter(parameter) : "Hold item";
    case "Happiness":
      return "High Friendship";
    case "HappinessDay":
      return "Friendship (Day)";
    case "HappinessNight":
      return "Friendship (Night)";
    case "HappinessMoveType":
      return parameter
        ? "Friendship + " + formatEvolutionParameter(parameter) + " move"
        : "Friendship";
    case "HasMove":
      return parameter ? "Know " + formatEvolutionParameter(parameter) : "Know move";
    case "HasInParty":
      return parameter
        ? "With " + formatEvolutionParameter(parameter) + " in party"
        : "With party member";
    case "LocationFlag":
      return parameter ? "At " + formatEvolutionParameter(parameter) : "Location";
    case "LevelUseMoveCount":
      return parameter ? "Use " + formatEvolutionParameter(parameter) : "Use move";
    case "LevelDefeatItsKindWithItem":
      return parameter
        ? "Defeat its kind with " + formatEvolutionParameter(parameter)
        : "Defeat its kind";
    default:
      return humanizeFieldName(method) +
        (parameter ? ": " + formatEvolutionParameter(parameter) : "");
    }
  }

  function getEvolutionMethodDisplay(method, parameter) {
    if (method === "Item" || method === "ItemMale" || method === "ItemFemale") {
      var itemId = String(parameter || "").trim();
      if (itemId) {
        return {
          kind: method === "ItemMale" ? "item-male" :
            method === "ItemFemale" ? "item-female" :
            "item",
          itemId: itemId,
          label: getItemDisplayName(itemId)
        };
      }
    }

    if (method === "HoldItem") {
      var heldItemId = String(parameter || "").trim();
      if (heldItemId) {
        return {
          kind: "hold-item",
          itemId: heldItemId,
          label: getItemDisplayName(heldItemId)
        };
      }
    }

    if (method === "TradeItem") {
      var tradeItemId = String(parameter || "").trim();
      if (tradeItemId) {
        return {
          kind: "trade-item",
          itemId: tradeItemId,
          label: getItemDisplayName(tradeItemId)
        };
      }
    }

    return {
      kind: "text",
      label: formatEvolutionMethod(method, parameter)
    };
  }

  function getSpeciesSortValue(speciesId) {
    var entry = findPokemonEntry(speciesId);
    return entry ? entry.nationalDex : Number.MAX_SAFE_INTEGER;
  }

  function getEvolutionGraph(preferredFormIndex) {
    var normalizedForm = normalizeFormIndex(preferredFormIndex);
    if (evolutionGraphCache.has(normalizedForm)) {
      return evolutionGraphCache.get(normalizedForm);
    }

    var dexData = getDexData();
    var outgoing = new Map();
    var incoming = new Map();

    dexData.forEach(function (entry) {
      if (!outgoing.has(entry.speciesId)) outgoing.set(entry.speciesId, new Map());
      if (!incoming.has(entry.speciesId)) incoming.set(entry.speciesId, new Set());
    });

    dexData.forEach(function (entry) {
      var displayEntry = buildDisplayEntry(entry, normalizedForm);
      parseEvolutionTargets(displayEntry && displayEntry.fields && displayEntry.fields.Evolutions)
        .forEach(function (target) {
        if (!outgoing.has(target.speciesId)) outgoing.set(target.speciesId, new Map());
        if (!incoming.has(target.speciesId)) incoming.set(target.speciesId, new Set());

        var childMap = outgoing.get(entry.speciesId);
        if (!childMap.has(target.speciesId)) {
          childMap.set(target.speciesId, []);
        }

        var methods = childMap.get(target.speciesId);
        var alreadyPresent = methods.some(function (methodData) {
          return methodData.method === target.method &&
            methodData.parameter === target.parameter;
        });
        if (!alreadyPresent) {
          methods.push({
            method: target.method,
            parameter: target.parameter
          });
        }

        incoming.get(target.speciesId).add(entry.speciesId);
        });
    });

    var graph = {
      outgoing: outgoing,
      incoming: incoming
    };
    evolutionGraphCache.set(normalizedForm, graph);
    return graph;
  }

  function getEvolutionComponent(speciesId, preferredFormIndex) {
    var graph = getEvolutionGraph(preferredFormIndex);
    var visited = new Set();
    var queue = [speciesId];

    while (queue.length) {
      var currentId = queue.shift();
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      var children = graph.outgoing.get(currentId);
      if (children) {
        children.forEach(function (_methods, childId) {
          if (!visited.has(childId)) queue.push(childId);
        });
      }

      var parents = graph.incoming.get(currentId);
      if (parents) {
        parents.forEach(function (parentId) {
          if (!visited.has(parentId)) queue.push(parentId);
        });
      }
    }

    return visited;
  }

  function getEvolutionRoots(componentIds, fallbackSpeciesId, preferredFormIndex) {
    var graph = getEvolutionGraph(preferredFormIndex);
    var roots = Array.from(componentIds).filter(function (speciesId) {
      var parents = graph.incoming.get(speciesId);
      if (!parents || !parents.size) return true;
      var hasParentInComponent = false;
      parents.forEach(function (parentId) {
        if (componentIds.has(parentId)) {
          hasParentInComponent = true;
        }
      });
      return !hasParentInComponent;
    });

    if (!roots.length && fallbackSpeciesId) {
      roots.push(fallbackSpeciesId);
    }

    roots.sort(function (left, right) {
      return getSpeciesSortValue(left) - getSpeciesSortValue(right);
    });
    return roots;
  }

  function isFirstEvolutionStage(speciesId, preferredFormIndex) {
    var componentIds = getEvolutionComponent(speciesId, preferredFormIndex);
    var roots = getEvolutionRoots(componentIds, speciesId, preferredFormIndex);
    return roots.indexOf(speciesId) !== -1;
  }

  function getImmediatePreEvolutionEntry(speciesId, preferredFormIndex) {
    var graph = getEvolutionGraph(preferredFormIndex);
    var parents = Array.from(graph.incoming.get(speciesId) || []).sort(function (left, right) {
      return getSpeciesSortValue(left) - getSpeciesSortValue(right);
    });

    for (var i = 0; i < parents.length; i++) {
      var speciesEntry = findPokemonEntry(parents[i]);
      var displayEntry = buildDisplayEntry(speciesEntry, preferredFormIndex) ||
        buildDisplayEntry(speciesEntry, 0);
      if (displayEntry) {
        return displayEntry;
      }
    }

    return null;
  }

  function getBaseEvolutionSpeciesIds(entry) {
    if (!entry) return [];

    var componentIds = getEvolutionComponent(entry.speciesId, entry.pokedexForm);
    return getEvolutionRoots(componentIds, entry.speciesId, entry.pokedexForm)
      .map(function (speciesId) {
        return String(speciesId || "").trim().toUpperCase();
      })
      .filter(Boolean);
  }

  function getEggGroupList(entry) {
    return String(entry && entry.fields && entry.fields.EggGroups || "")
      .split(",")
      .map(function (group) {
        return group.trim();
      })
      .filter(Boolean);
  }

  function getEggGroupSignature(entry) {
    return getEggGroupList(entry)
      .map(function (group) {
        return normalizeEggGroupKey(group);
      })
      .sort()
      .join(",");
  }

  function sharesAnyEggGroup(leftEntry, rightEntry) {
    var rightGroups = new Set(getEggGroupList(rightEntry).map(normalizeEggGroupKey));
    if (!rightGroups.size) return false;

    return getEggGroupList(leftEntry).some(function (group) {
      return rightGroups.has(normalizeEggGroupKey(group));
    });
  }

  function hasAnyEvolutionTarget(entry) {
    return parseEvolutionTargets(entry && entry.fields && entry.fields.Evolutions).length > 0;
  }

  function isFinalEvolutionEntry(entry) {
    return !!entry && !hasAnyEvolutionTarget(entry);
  }

  function shouldShowBreedData(entry) {
    if (!entry || (!entry.fields || (!entry.fields.EggGroups && !entry.fields.HatchSteps))) {
      return false;
    }
    if (isFirstEvolutionStage(entry.speciesId, entry.pokedexForm)) {
      return true;
    }

    var previousEntry = getImmediatePreEvolutionEntry(entry.speciesId, entry.pokedexForm);
    if (!previousEntry) {
      return true;
    }

    return getEggGroupSignature(entry) !== getEggGroupSignature(previousEntry);
  }

  function canShowHybridRanking(entry) {
    return !!entry &&
      !!(entry.fields && entry.fields.EggGroups) &&
      isFinalEvolutionEntry(entry) &&
      !hasPokemonFlag(entry, "DCHYBRID");
  }

  function getHybridBranchEndpoint(entry) {
    return String(entry && entry.speciesId || "").trim().toUpperCase() +
      ":" +
      String(normalizeFormIndex(entry && entry.pokedexForm));
  }

  function getHybridBranchKey(leftEntry, rightEntry) {
    return [getHybridBranchEndpoint(leftEntry), getHybridBranchEndpoint(rightEntry)]
      .sort()
      .join("|");
  }

  function loadHybridBranchOverrides() {
    try {
      var stored = window.localStorage.getItem(HYBRID_BRANCH_STORAGE_KEY);
      if (!stored) return {};
      var parsed = JSON.parse(stored);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function saveHybridBranchOverrides(overrides) {
    try {
      window.localStorage.setItem(
        HYBRID_BRANCH_STORAGE_KEY,
        JSON.stringify(overrides || {})
      );
    } catch (error) {
      // Static-site fallback: if storage is blocked, the checkbox still works for this render.
    }
  }

  function isManualSameBranch(leftEntry, rightEntry) {
    return loadHybridBranchOverrides()[getHybridBranchKey(leftEntry, rightEntry)] === true;
  }

  function setManualSameBranch(leftEntry, rightEntry, value) {
    var overrides = loadHybridBranchOverrides();
    overrides[getHybridBranchKey(leftEntry, rightEntry)] = value === true;
    saveHybridBranchOverrides(overrides);
  }

  function normalizeHybridFilter(rawFilter) {
    var filter = rawFilter && typeof rawFilter === "object" ? rawFilter : {};
    var mode = String(filter.mode || "").trim().toLowerCase();
    var minScore = Number(filter.minScore);

    if (mode !== "all" && mode !== "score") {
      mode = "top25";
    }
    if (!Number.isFinite(minScore)) {
      minScore = 5;
    }

    return {
      mode: mode,
      minScore: minScore
    };
  }

  function loadHybridFilter() {
    try {
      var stored = window.localStorage.getItem(HYBRID_FILTER_STORAGE_KEY);
      if (!stored) return normalizeHybridFilter(null);
      return normalizeHybridFilter(JSON.parse(stored));
    } catch (error) {
      return normalizeHybridFilter(null);
    }
  }

  function saveHybridFilter(filter) {
    try {
      window.localStorage.setItem(
        HYBRID_FILTER_STORAGE_KEY,
        JSON.stringify(normalizeHybridFilter(filter))
      );
    } catch (error) {
      // If local storage is blocked, the selected filter remains active until rerender.
    }
  }

  function getComparableFormEntries(speciesEntry) {
    var seenEggGroups = new Set();
    var results = [];

    getFormEntries(speciesEntry).forEach(function (formEntry) {
      var displayEntry = buildDisplayEntry(speciesEntry, formEntry.pokedexForm);
      var signature = getEggGroupSignature(displayEntry);
      if (!signature) return;
      if (seenEggGroups.has(signature)) return;
      seenEggGroups.add(signature);
      results.push(displayEntry);
    });

    return results;
  }

  function hasPokemonFlag(entry, flagName) {
    var speciesEntry = findPokemonEntry(entry && entry.speciesId);
    var values = [];

    if (entry && entry.fields && entry.fields.Flags) {
      values.push(entry.fields.Flags);
    }
    if (speciesEntry && speciesEntry.fields && speciesEntry.fields.Flags) {
      values.push(speciesEntry.fields.Flags);
    }

    return values.some(function (flagsValue) {
      return hasFlagValue(flagsValue, flagName);
    });
  }

  function getHybridParentEntries(entry) {
    if (!entry || !hasPokemonFlag(entry, "DCHYBRID")) return [];

    var systemFlags = {
      DCFAKEMON: true,
      DCHYBRID: true
    };
    var seen = new Set();
    var entries = [];

    parseFlagList(entry.fields && entry.fields.Flags).forEach(function (flag) {
      var normalizedFlag = String(flag || "").trim().toUpperCase();
      if (!normalizedFlag || systemFlags[normalizedFlag]) return;
      if (seen.has(normalizedFlag)) return;

      var parentEntry = findPokemonEntry(normalizedFlag);
      if (!parentEntry) return;

      seen.add(normalizedFlag);
      entries.push(parentEntry);
    });

    return entries;
  }

  function speciesCanMegaOrGmax(speciesId) {
    var speciesEntry = findPokemonEntry(speciesId);
    if (!speciesEntry) return false;

    return getFormEntries(speciesEntry).some(function (formEntry) {
      var fields = formEntry && formEntry.fields || {};
      var formName = getFormDisplayName(formEntry);
      return !!(
        fields.MegaStone ||
        fields.MegaMove ||
        fields.GmaxMove ||
        /^Mega\b/i.test(formName) ||
        /^Gigantamax\b/i.test(formName)
      );
    });
  }

  function parseEvYieldStats(value) {
    var parts = String(value || "")
      .split(",")
      .map(function (part) {
        return part.trim();
      })
      .filter(Boolean);
    var stats = [];

    for (var i = 0; i < parts.length; i += 2) {
      if (parts[i]) stats.push(parts[i].toUpperCase());
    }

    return stats;
  }

  function hasSharedToken(leftValue, rightValue) {
    var rightTokens = new Set(parseIdList(rightValue).map(function (value) {
      return String(value || "").trim().toUpperCase();
    }));
    if (!rightTokens.size) return false;

    return parseIdList(leftValue).some(function (value) {
      return rightTokens.has(String(value || "").trim().toUpperCase());
    });
  }

  function hasSharedEvYieldStat(leftEntry, rightEntry) {
    var rightStats = new Set(parseEvYieldStats(rightEntry && rightEntry.fields && rightEntry.fields.EVs));
    if (!rightStats.size) return false;

    return parseEvYieldStats(leftEntry && leftEntry.fields && leftEntry.fields.EVs).some(function (stat) {
      return rightStats.has(stat);
    });
  }

  function hasRivalRelationship(leftEntry, rightEntry) {
    var leftId = String(leftEntry && leftEntry.speciesId || "").toUpperCase();
    var rightId = String(rightEntry && rightEntry.speciesId || "").toUpperCase();
    if (!leftId || !rightId) return false;

    return parseIdList(leftEntry && leftEntry.fields && leftEntry.fields.RivalSpecies)
      .map(function (speciesId) { return speciesId.toUpperCase(); })
      .indexOf(rightId) !== -1 ||
      parseIdList(rightEntry && rightEntry.fields && rightEntry.fields.RivalSpecies)
        .map(function (speciesId) { return speciesId.toUpperCase(); })
        .indexOf(leftId) !== -1;
  }

  function getEffectiveOffspringSpeciesIds(entry) {
    var fields = entry && entry.fields || {};
    var hasExplicitOffspring = Object.prototype.hasOwnProperty.call(fields, "Offspring");
    var speciesIds = hasExplicitOffspring
      ? parseIdList(fields.Offspring)
      : getBaseEvolutionSpeciesIds(entry);

    return speciesIds.map(function (speciesId) {
      return String(speciesId || "").trim().toUpperCase();
    }).filter(Boolean);
  }

  function hasSharedSpeciesId(leftIds, rightIds) {
    var rightSet = new Set(rightIds || []);
    if (!rightSet.size) return false;

    return (leftIds || []).some(function (speciesId) {
      return rightSet.has(speciesId);
    });
  }

  function hasOffspringRelationship(leftEntry, rightEntry) {
    return hasSharedSpeciesId(
      getEffectiveOffspringSpeciesIds(leftEntry),
      getBaseEvolutionSpeciesIds(rightEntry)
    ) || hasSharedSpeciesId(
      getEffectiveOffspringSpeciesIds(rightEntry),
      getBaseEvolutionSpeciesIds(leftEntry)
    );
  }

  function getEvolutionLineToEntry(entry) {
    if (!entry) return [];

    var line = [entry];
    var visited = new Set([entry.speciesId]);
    var currentEntry = entry;

    while (currentEntry) {
      var previousEntry = getImmediatePreEvolutionEntry(
        currentEntry.speciesId,
        currentEntry.pokedexForm
      );
      if (!previousEntry || visited.has(previousEntry.speciesId)) break;
      line.unshift(previousEntry);
      visited.add(previousEntry.speciesId);
      currentEntry = previousEntry;
    }

    return line;
  }

  function getAlignedHybridStageEntry(line, stageIndex, stageCount) {
    if (!line.length) return null;
    if (line.length >= stageCount) return line[Math.min(stageIndex, line.length - 1)];

    var offsetIndex = stageIndex - (stageCount - line.length);
    if (offsetIndex < 0) return line[0];
    return line[Math.min(offsetIndex, line.length - 1)];
  }

  function getEvolutionMethodsBetween(parentEntry, childEntry) {
    if (!parentEntry || !childEntry || parentEntry.speciesId === childEntry.speciesId) {
      return [];
    }

    var graph = getEvolutionGraph(parentEntry.pokedexForm);
    var childMap = graph.outgoing.get(parentEntry.speciesId);
    if (!childMap) return [];
    return (childMap.get(childEntry.speciesId) || []).slice();
  }

  function getHybridSpeciesId(leftEntry, rightEntry) {
    return String(leftEntry && leftEntry.speciesId || "").trim().toUpperCase() +
      "_" +
      String(rightEntry && rightEntry.speciesId || "").trim().toUpperCase();
  }

  function uniqueDelimitedValues(values) {
    var seen = new Set();
    var result = [];

    values.forEach(function (value) {
      String(value || "")
        .split(",")
        .map(function (part) { return part.trim(); })
        .filter(Boolean)
        .forEach(function (part) {
          var key = part.toUpperCase();
          if (seen.has(key)) return;
          seen.add(key);
          result.push(part);
        });
    });

    return result.join(",");
  }

  function averageNumberValues(leftValue, rightValue, decimalPlaces) {
    var values = [Number(leftValue), Number(rightValue)].filter(function (value) {
      return Number.isFinite(value);
    });
    if (!values.length) return "";

    var average = values.reduce(function (sum, value) {
      return sum + value;
    }, 0) / values.length;

    if (decimalPlaces > 0) {
      return String(Number(average.toFixed(decimalPlaces)));
    }
    return String(Math.round(average));
  }

  function averageBaseStats(leftValue, rightValue) {
    var leftStats = parseIdList(leftValue).map(Number);
    var rightStats = parseIdList(rightValue).map(Number);
    var statCount = Math.max(leftStats.length, rightStats.length);
    var stats = [];

    for (var i = 0; i < statCount; i++) {
      stats.push(averageNumberValues(leftStats[i], rightStats[i], 0) || "0");
    }

    return stats.join(",");
  }

  function averageOrderedField(leftValue, rightValue, order, genderlessWins) {
    var normalizedOrder = order.map(function (value) { return value.toUpperCase(); });
    var leftKey = String(leftValue || "").trim().toUpperCase();
    var rightKey = String(rightValue || "").trim().toUpperCase();

    if (genderlessWins && (leftKey === "GENDERLESS" || rightKey === "GENDERLESS")) {
      return "Genderless";
    }

    var indexes = [leftKey, rightKey].map(function (key) {
      return normalizedOrder.indexOf(key);
    }).filter(function (index) {
      return index !== -1;
    });
    if (!indexes.length) return "";

    var averageIndex = Math.round(indexes.reduce(function (sum, index) {
      return sum + index;
    }, 0) / indexes.length);
    return order[Math.max(0, Math.min(averageIndex, order.length - 1))];
  }

  function mergeEvYieldValues(leftValue, rightValue) {
    var parts = parseIdList(leftValue).concat(parseIdList(rightValue));
    var seen = new Set();
    var result = [];

    for (var i = 0; i < parts.length; i += 2) {
      var stat = parts[i];
      var amount = parts[i + 1];
      if (!stat || !amount) continue;
      var key = stat.toUpperCase() + ":" + amount;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(stat, amount);
    }

    return result.join(",");
  }

  function mergeLevelMoveValues(leftValue, rightValue) {
    var parts = parseIdList(leftValue).concat(parseIdList(rightValue));
    var seen = new Set();
    var result = [];

    for (var i = 0; i < parts.length; i += 2) {
      var level = parts[i];
      var moveId = parts[i + 1];
      if (!level || !moveId) continue;
      var key = level + ":" + moveId.toUpperCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(level, moveId);
    }

    return result.join(",");
  }

  function getHybridEvolutionValue(stageData, nextStageData) {
    if (!nextStageData) return "";

    var nextSpeciesId = getHybridSpeciesId(nextStageData.leftEntry, nextStageData.rightEntry);
    var result = [];
    var seen = new Set();

    function addMethods(methods) {
      methods.forEach(function (methodData) {
        if (!methodData || !methodData.method) return;
        var key = nextSpeciesId + ":" + methodData.method + ":" + String(methodData.parameter || "");
        if (seen.has(key)) return;
        seen.add(key);
        result.push(nextSpeciesId, methodData.method, methodData.parameter || "");
      });
    }

    addMethods(getEvolutionMethodsBetween(stageData.leftEntry, nextStageData.leftEntry));
    addMethods(getEvolutionMethodsBetween(stageData.rightEntry, nextStageData.rightEntry));
    return result.join(",");
  }

  function buildHybridPbsBlock(stageData, nextStageData, rootLeftEntry, rootRightEntry) {
    var leftFields = stageData.leftEntry.fields || {};
    var rightFields = stageData.rightEntry.fields || {};
    var lines = [];
    var evolutionValue = getHybridEvolutionValue(stageData, nextStageData);
    var growthRates = ["Fast", "Medium", "Slow", "Parabolic", "Erratic", "Fluctuating"];
    var genderRatios = [
      "AlwaysMale",
      "FemaleOneEighth",
      "Female25Percent",
      "Female50Percent",
      "Female75Percent",
      "FemaleSevenEighths",
      "AlwaysFemale",
      "Genderless"
    ];

    lines.push("[" + getHybridSpeciesId(stageData.leftEntry, stageData.rightEntry) + "]");
    lines.push("Name = ");
    lines.push("Types = " + uniqueDelimitedValues([leftFields.Types, rightFields.Types]));
    lines.push("BaseStats = " + averageBaseStats(leftFields.BaseStats, rightFields.BaseStats));
    lines.push("GenderRatio = " + averageOrderedField(leftFields.GenderRatio, rightFields.GenderRatio, genderRatios, true));
    lines.push("GrowthRate = " + averageOrderedField(leftFields.GrowthRate, rightFields.GrowthRate, growthRates, false));
    lines.push("BaseExp = " + averageNumberValues(leftFields.BaseExp, rightFields.BaseExp, 0));
    lines.push("EVs = " + mergeEvYieldValues(leftFields.EVs, rightFields.EVs));
    lines.push("CatchRate = " + averageNumberValues(leftFields.CatchRate, rightFields.CatchRate, 0));
    lines.push("Happiness = " + averageNumberValues(leftFields.Happiness, rightFields.Happiness, 0));
    lines.push("Abilities = " + uniqueDelimitedValues([leftFields.Abilities, rightFields.Abilities]));
    lines.push("HiddenAbilities = " + uniqueDelimitedValues([leftFields.HiddenAbilities, rightFields.HiddenAbilities]));
    lines.push("Moves = " + mergeLevelMoveValues(leftFields.Moves, rightFields.Moves));
    lines.push("TutorMoves = " + uniqueDelimitedValues([leftFields.TutorMoves, rightFields.TutorMoves]));
    lines.push("EggMoves = " + uniqueDelimitedValues([leftFields.EggMoves, rightFields.EggMoves]));
    lines.push("EggGroups = " + uniqueDelimitedValues([
      leftFields.EggGroups,
      rightFields.EggGroups,
      "Undiscovered"
    ]));
    lines.push("HatchSteps = " + averageNumberValues(leftFields.HatchSteps, rightFields.HatchSteps, 0));
    lines.push("Height = " + averageNumberValues(leftFields.Height, rightFields.Height, 1));
    lines.push("Weight = " + averageNumberValues(leftFields.Weight, rightFields.Weight, 1));
    lines.push("Color = " + String(leftFields.Color || "").trim());
    lines.push("Shape = " + String(rightFields.Shape || "").trim());
    lines.push("Habitat = Rare");
    lines.push("Category = ");
    lines.push("Pokedex = ");
    if (evolutionValue) {
      lines.push("Evolutions = " + evolutionValue);
    }
    lines.push("Flags = " + uniqueDelimitedValues([
      "DCFakemon,DCHybrid",
      rootLeftEntry.speciesId,
      rootRightEntry.speciesId
    ]));

    return lines.join("\n");
  }

  function buildHybridPbsData(leftEntry, rightEntry) {
    var leftLine = getEvolutionLineToEntry(leftEntry);
    var rightLine = getEvolutionLineToEntry(rightEntry);
    var stageCount = Math.max(leftLine.length, rightLine.length);
    var stages = [];

    for (var i = 0; i < stageCount; i++) {
      stages.push({
        leftEntry: getAlignedHybridStageEntry(leftLine, i, stageCount),
        rightEntry: getAlignedHybridStageEntry(rightLine, i, stageCount)
      });
    }

    return stages.map(function (stageData, index) {
      return buildHybridPbsBlock(stageData, stages[index + 1] || null, leftEntry, rightEntry);
    }).join("\n\n");
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(function () {
        return copyTextWithTextarea(text);
      });
    }

    return copyTextWithTextarea(text);
  }

  function copyTextWithTextarea(text) {
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "true");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();

      try {
        if (document.execCommand("copy")) {
          resolve();
        } else {
          reject(new Error("Copy command failed."));
        }
      } catch (error) {
        reject(error);
      } finally {
        textarea.remove();
      }
    });
  }

  function addHybridReason(result, label, points, matched) {
    if (!matched) return;
    result.score += points;
    result.reasons.push({
      label: label,
      points: points
    });
  }

  function scoreHybridCandidate(entry, candidateEntry) {
    var result = {
      entry: candidateEntry,
      score: 0,
      reasons: []
    };
    var fields = entry.fields || {};
    var candidateFields = candidateEntry.fields || {};

    addHybridReason(
      result,
      "Same egg groups",
      10,
      getEggGroupSignature(entry) === getEggGroupSignature(candidateEntry)
    );
    addHybridReason(result, "Same branch", 8, isManualSameBranch(entry, candidateEntry));
    addHybridReason(result, "Offspring listed", 5, hasOffspringRelationship(entry, candidateEntry));
    addHybridReason(result, "Same shape", 5, fields.Shape && fields.Shape === candidateFields.Shape);
    addHybridReason(result, "Both fossil", 3, hasPokemonFlag(entry, "FOSSIL") && hasPokemonFlag(candidateEntry, "FOSSIL"));
    addHybridReason(result, "Same habitat", 3, fields.Habitat && fields.Habitat === candidateFields.Habitat);
    addHybridReason(
      result,
      "Both can Mega/Gmax",
      2,
      speciesCanMegaOrGmax(entry.speciesId) && speciesCanMegaOrGmax(candidateEntry.speciesId)
    );
    addHybridReason(result, "Same growth rate", 1, fields.GrowthRate && fields.GrowthRate === candidateFields.GrowthRate);
    addHybridReason(result, "Same gender ratio", 1, fields.GenderRatio && fields.GenderRatio === candidateFields.GenderRatio);
    addHybridReason(result, "Shared type", 1, hasSharedToken(fields.Types, candidateFields.Types));
    addHybridReason(result, "Same color", 1, fields.Color && fields.Color === candidateFields.Color);
    addHybridReason(result, "Shared EV yield stat", 1, hasSharedEvYieldStat(entry, candidateEntry));
    addHybridReason(result, "Rival species", -3, hasRivalRelationship(entry, candidateEntry));

    return result;
  }

  function getAllHybridRankings(entry) {
    if (!canShowHybridRanking(entry)) return [];

    var candidates = [];
    getDexData().forEach(function (speciesEntry) {
      getComparableFormEntries(speciesEntry).forEach(function (candidateEntry) {
        candidates.push(candidateEntry);
      });
    });

    return candidates
      .filter(function (candidateEntry) {
        if (!candidateEntry) return false;
        if (!isFinalEvolutionEntry(candidateEntry)) return false;
        if (hasPokemonFlag(candidateEntry, "DCFAKEMON") && !hasPokemonFlag(candidateEntry, "CANHYBRID")) {
          return false;
        }
        if (getEggGroupList(candidateEntry).map(normalizeEggGroupKey).indexOf("undiscovered") !== -1) {
          return false;
        }
        if (candidateEntry.speciesId === entry.speciesId) {
          if (getEggGroupSignature(candidateEntry) === getEggGroupSignature(entry)) {
            return false;
          }
        }
        return sharesAnyEggGroup(entry, candidateEntry);
      })
      .map(function (candidateEntry) {
        return scoreHybridCandidate(entry, candidateEntry);
      })
      .sort(function (left, right) {
        if (right.score !== left.score) return right.score - left.score;
        if (left.entry.nationalDex !== right.entry.nationalDex) {
          return left.entry.nationalDex - right.entry.nationalDex;
        }
        return left.entry.pokedexForm - right.entry.pokedexForm;
      });
  }

  function getFilteredHybridRankings(entry, filter) {
    var normalizedFilter = normalizeHybridFilter(filter);
    var rankings = getAllHybridRankings(entry);

    if (normalizedFilter.mode === "all") {
      return rankings;
    }

    if (normalizedFilter.mode === "score") {
      return rankings.filter(function (result) {
        return result.score > normalizedFilter.minScore;
      });
    }

    return rankings.filter(function (result) {
      return result.score > 5;
    }).slice(0, 25);
  }

  function buildHybridRankingCard(result, currentEntry, onBranchChange) {
    var card = document.createElement("article");
    card.className = "pokemon-detail__hybrid-card";

    var pokemonCard = buildSOSPokemonCard(
      buildSpeciesLinkEntry(result.entry.speciesId, result.entry.pokedexForm),
      currentEntry
    );
    pokemonCard.classList.add("pokemon-detail__hybrid-pokemon");
    card.appendChild(pokemonCard);

    var score = document.createElement("p");
    score.className = "pokemon-detail__hybrid-score";
    score.textContent = "Score " + String(result.score);
    card.appendChild(score);

    var branchToggle = document.createElement("label");
    branchToggle.className = "pokemon-detail__hybrid-branch-toggle";

    var branchInput = document.createElement("input");
    branchInput.className = "pokemon-detail__hybrid-branch-input";
    branchInput.type = "checkbox";
    branchInput.checked = isManualSameBranch(currentEntry, result.entry);
    branchInput.setAttribute("aria-label", "Mark " + result.entry.name + " as same branch");
    branchInput.addEventListener("change", function () {
      setManualSameBranch(currentEntry, result.entry, branchInput.checked);
      if (typeof onBranchChange === "function") {
        onBranchChange();
      }
    });

    var branchText = document.createElement("span");
    branchText.textContent = "Same branch";

    branchToggle.appendChild(branchInput);
    branchToggle.appendChild(branchText);
    card.appendChild(branchToggle);

    if (result.score >= 15) {
      var copyButton = document.createElement("button");
      copyButton.className = "pokemon-detail__hybrid-copy";
      copyButton.type = "button";
      copyButton.textContent = "Copy PBS";
      copyButton.addEventListener("click", function () {
        var originalText = copyButton.textContent;
        copyButton.disabled = true;
        copyTextToClipboard(buildHybridPbsData(currentEntry, result.entry))
          .then(function () {
            copyButton.textContent = "Copied";
          })
          .catch(function () {
            copyButton.textContent = "Copy failed";
          })
          .finally(function () {
            window.setTimeout(function () {
              copyButton.disabled = false;
              copyButton.textContent = originalText;
            }, 1400);
          });
      });
      card.appendChild(copyButton);
    }

    var reasons = document.createElement("div");
    reasons.className = "pokemon-detail__hybrid-reasons";
    result.reasons.forEach(function (reason) {
      var token = document.createElement("span");
      token.className = "pokemon-detail__hybrid-reason";
      if (reason.points < 0) {
        token.classList.add("pokemon-detail__hybrid-reason--penalty");
      }
      token.textContent =
        reason.label + " " + (reason.points > 0 ? "+" : "") + String(reason.points);
      reasons.appendChild(token);
    });
    card.appendChild(reasons);

    return card;
  }

  function buildHybridFilterControls(filter, onFilterChange) {
    var normalizedFilter = normalizeHybridFilter(filter);
    var controls = document.createElement("div");
    controls.className = "pokemon-detail__hybrid-filter";

    var label = document.createElement("label");
    label.className = "pokemon-detail__hybrid-filter-control";

    var labelText = document.createElement("span");
    labelText.textContent = "Show";

    var select = document.createElement("select");
    select.className = "pokemon-detail__hybrid-filter-select";
    [
      { value: "top25", label: "Top 25" },
      { value: "all", label: "All" },
      { value: "score", label: "Score >" }
    ].forEach(function (optionData) {
      var option = document.createElement("option");
      option.value = optionData.value;
      option.textContent = optionData.label;
      select.appendChild(option);
    });
    select.value = normalizedFilter.mode;

    label.appendChild(labelText);
    label.appendChild(select);
    controls.appendChild(label);

    var scoreInput = document.createElement("input");
    scoreInput.className = "pokemon-detail__hybrid-filter-score";
    scoreInput.type = "number";
    scoreInput.step = "1";
    scoreInput.value = String(normalizedFilter.minScore);
    scoreInput.setAttribute("aria-label", "Minimum hybrid score");
    scoreInput.disabled = normalizedFilter.mode !== "score";
    controls.appendChild(scoreInput);

    function commitFilter() {
      var nextFilter = normalizeHybridFilter({
        mode: select.value,
        minScore: scoreInput.value
      });
      saveHybridFilter(nextFilter);
      if (typeof onFilterChange === "function") {
        onFilterChange();
      }
    }

    select.addEventListener("change", function () {
      scoreInput.disabled = select.value !== "score";
      commitFilter();
    });

    scoreInput.addEventListener("change", commitFilter);

    return controls;
  }

  function buildHybridRankingSection(entry, onBranchChange) {
    var filter = loadHybridFilter();
    var rankings = getFilteredHybridRankings(entry, filter);

    var section = document.createElement("div");
    section.className = "pokemon-detail__hybrid-ranking";

    var heading = document.createElement("h3");
    heading.className = "pokemon-detail__subsection-title";
    heading.textContent = "Hybrid Pairing Rank";
    section.appendChild(heading);
    section.appendChild(buildHybridFilterControls(filter, onBranchChange));

    if (!rankings.length) {
      var empty = document.createElement("p");
      empty.className = "pokemon-detail__empty-value";
      empty.textContent = "No same-egg-group Pokemon matched this filter.";
      section.appendChild(empty);
      return section;
    }

    var grid = document.createElement("div");
    grid.className = "pokemon-detail__hybrid-grid";
    rankings.forEach(function (result) {
      grid.appendChild(buildHybridRankingCard(result, entry, onBranchChange));
    });

    section.appendChild(grid);
    return section;
  }

  function getBreedImageCandidates(entry, visitedKeys) {
    if (!entry) return [];

    var visited = visitedKeys || new Set();
    var visitKey = entry.speciesId + ":" + String(entry.pokedexForm || 0);
    if (visited.has(visitKey)) {
      return [];
    }
    visited.add(visitKey);

    var candidates = [
      "../assets/graphics/Pokemon/Eggs/" + entry.speciesId + ".png"
    ];

    if (isFirstEvolutionStage(entry.speciesId, entry.pokedexForm)) {
      candidates.push("../assets/graphics/Pokemon/Eggs/000.png");
      return candidates;
    }

    var previousEntry = getImmediatePreEvolutionEntry(entry.speciesId, entry.pokedexForm);
    if (previousEntry) {
      getBreedImageCandidates(previousEntry, visited).forEach(function (candidatePath) {
        if (candidates.indexOf(candidatePath) === -1) {
          candidates.push(candidatePath);
        }
      });
    }

    return candidates;
  }

  function formatPercent(value) {
    var rounded = Math.round(value * 10) / 10;
    if (Math.abs(rounded - Math.round(rounded)) < 0.001) {
      return String(Math.round(rounded));
    }
    return String(rounded);
  }

  function getGenderRatioData(value) {
    return GENDER_RATIO_MAP[String(value || "").trim()] || null;
  }

  function formatImperialHeight(metersValue) {
    var meters = Number(metersValue);
    if (!Number.isFinite(meters)) return "";
    var totalInches = Math.round(meters * 39.3700787402);
    var feet = Math.floor(totalInches / 12);
    var inches = totalInches % 12;
    return feet + " ft " + inches + " in";
  }

  function formatImperialWeight(kilogramsValue) {
    var kilograms = Number(kilogramsValue);
    if (!Number.isFinite(kilograms)) return "";
    var pounds = Math.round(kilograms * 2.2046226218 * 10) / 10;
    return formatPercent(pounds) + " lbs";
  }

  function applyPokemonColorTheme(entry) {
    var mount = document.getElementById("pokemon-detail-page");
    var body = document.body;
    if (!mount) return;
    var colorName = entry && entry.fields ? entry.fields.Color : null;
    var theme = POKEMON_COLOR_MAP[colorName] || null;
    if (!theme) {
      mount.style.removeProperty("--pokemon-detail-bg");
      mount.style.removeProperty("--pokemon-detail-border");
      if (body) {
        body.style.removeProperty("--pokemon-body-bg");
      }
      return;
    }
    mount.style.setProperty("--pokemon-detail-bg", theme.background);
    mount.style.setProperty("--pokemon-detail-border", theme.border);
    if (body) {
      body.style.setProperty("--pokemon-body-bg", theme.background);
    }
  }

  function normalizeSpriteGender(value) {
    return value === "female" ? "female" : "base";
  }

  function getDefaultSpriteGender(genderRatioValue) {
    var ratio = getGenderRatioData(genderRatioValue);
    if (!ratio || ratio.genderless) return "base";
    if (ratio.male <= 0 && ratio.female > 0) return "female";
    if (ratio.female > ratio.male) return "female";
    if (ratio.female > 0 && ratio.female === ratio.male) {
      return Math.random() < 0.5 ? "female" : "base";
    }
    return "base";
  }

  function getFrontSpritePath(speciesId, rawFormIndex, isShiny, spriteGender, isShadow) {
    var normalizedGender = normalizeSpriteGender(spriteGender);
    var spriteId = getFormSpriteId(speciesId, rawFormIndex);
    if (normalizedGender === "female") {
      spriteId += "_female";
    }
    if (isShadow) {
      spriteId += "_shadow";
    }
    return (
      (isShiny ? FRONT_SHINY_SPRITE_PATH : FRONT_SPRITE_PATH) +
      spriteId +
      ".png"
    );
  }

  function buildFrontSpriteCandidates(speciesId, rawFormIndex, requestedShiny, spriteGender, requestedShadow) {
    var candidates = [];
    var genderCandidates = normalizeSpriteGender(spriteGender) === "female"
      ? ["female", "base"]
      : ["base"];
    var shinyCandidates = requestedShiny ? [true, false] : [false];

    shinyCandidates.forEach(function (isShiny) {
      genderCandidates.forEach(function (candidateGender) {
        if (requestedShadow) {
          [
            { isShadowAsset: true, shadowTint: false },
            { isShadowAsset: false, shadowTint: true }
          ].forEach(function (variant) {
            var shadowPath = getFrontSpritePath(
              speciesId,
              rawFormIndex,
              isShiny,
              candidateGender,
              variant.isShadowAsset
            );
            if (candidates.some(function (candidate) { return candidate.path === shadowPath; })) {
              return;
            }
            candidates.push({
              path: shadowPath,
              isShiny: isShiny,
              gender: candidateGender,
              shadowTint: variant.shadowTint
            });
          });
          return;
        }

        var path = getFrontSpritePath(speciesId, rawFormIndex, isShiny, candidateGender, false);
        if (candidates.some(function (candidate) { return candidate.path === path; })) {
          return;
        }
        candidates.push({
          path: path,
          isShiny: isShiny,
          gender: candidateGender,
          shadowTint: false
        });
      });
    });

    return candidates;
  }

  function sortFieldEntries(fields) {
    return Object.entries(fields || {})
      .filter(function (fieldEntry) {
        return !HIDDEN_DETAIL_FIELDS[fieldEntry[0]];
      })
      .sort(function (left, right) {
      var leftIndex = PRIORITY_FIELDS.indexOf(left[0]);
      var rightIndex = PRIORITY_FIELDS.indexOf(right[0]);
      if (leftIndex !== -1 || rightIndex !== -1) {
        if (leftIndex === -1) return 1;
        if (rightIndex === -1) return -1;
        return leftIndex - rightIndex;
      }
      return left[0].localeCompare(right[0]);
      });
  }

  function buildErrorState(message) {
    var wrapper = document.createElement("div");
    wrapper.className = "detail-error";

    var backLink = document.createElement("a");
    backLink.className = "detail-back-link";
    var requestedDexKey = getRequestedDexKey();
    var regionalDex = requestedDexKey ? getRegionalDexRegion(requestedDexKey) : null;
    backLink.href = regionalDex
      ? "../game/locations.html#region-" + regionalDex.key
      : "national-dex.html";
    backLink.textContent = regionalDex
      ? "Back to " + regionalDex.name + " Dex"
      : "Back to National Dex";

    var text = document.createElement("p");
    text.className = "detail-error__message";
    text.textContent = message;

    wrapper.appendChild(backLink);
    wrapper.appendChild(text);
    return wrapper;
  }

  function attachTwoFrameIconPlayback(trigger, iconStrip) {
    if (!trigger || !iconStrip) return;

    var intervalId = null;
    var currentFrame = 0;

    function renderFrame() {
      iconStrip.style.transform =
        currentFrame === 0 ? "translateX(0)" : "translateX(-64px)";
    }

    function stopPlayback() {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
      currentFrame = 0;
      renderFrame();
    }

    function startPlayback() {
      if (intervalId !== null) return;
      currentFrame = 1;
      renderFrame();
      intervalId = window.setInterval(function () {
        currentFrame = currentFrame === 0 ? 1 : 0;
        renderFrame();
      }, 280);
    }

    renderFrame();
    trigger.addEventListener("mouseenter", startPlayback);
    trigger.addEventListener("mouseleave", stopPlayback);
    trigger.addEventListener("focus", startPlayback);
    trigger.addEventListener("blur", stopPlayback);
  }

  function resolveNavigationFormIndex(speciesEntry, currentPokedexForm) {
    var requestedForm = normalizeFormIndex(currentPokedexForm);
    if (requestedForm <= 0) return 0;
    var matchingForm = findFormEntry(speciesEntry, requestedForm);
    if (matchingForm && normalizeFormIndex(matchingForm.pokedexForm) === requestedForm) {
      return requestedForm;
    }
    return 0;
  }

  function buildDexNavigationLink(direction, labelText, navigationEntry, currentPokedexForm, dexContext) {
    if (!navigationEntry || !navigationEntry.speciesEntry) return null;

    var speciesEntry = navigationEntry.speciesEntry;
    var targetForm = navigationEntry.pokedexForm !== undefined
      ? normalizeFormIndex(navigationEntry.pokedexForm)
      : resolveNavigationFormIndex(speciesEntry, currentPokedexForm);
    var targetEntry = buildDisplayEntry(speciesEntry, targetForm) ||
      buildDisplayEntry(speciesEntry, 0);
    var link = document.createElement("a");
    link.className =
      "pokemon-detail__dex-nav-link pokemon-detail__dex-nav-link--" + direction;
    link.href = buildDetailsUrl(
      speciesEntry.speciesId,
      targetForm,
      dexContext && dexContext.kind === "regional" ? dexContext.key : null
    );

    var body = document.createElement("span");
    body.className =
      "pokemon-detail__dex-nav-body pokemon-detail__dex-nav-body--" + direction;

    var iconWrap = document.createElement("span");
    iconWrap.className = "pokemon-detail__dex-nav-icon-wrap";

    var iconStrip = document.createElement("img");
    iconStrip.className = "pokemon-detail__dex-nav-icon-strip";
    iconStrip.src = getIconSpritePath(
      targetEntry ? targetEntry.speciesId : speciesEntry.speciesId,
      targetEntry ? targetEntry.rawFormIndex : 0
    );
    iconStrip.alt = "";
    iconStrip.loading = "lazy";
    iconStrip.width = POKEMON_ICON_FRAME_SIZE * 2;
    iconStrip.height = POKEMON_ICON_FRAME_SIZE;
    iconStrip.addEventListener("error", function () {
      iconWrap.remove();
    });
    iconWrap.appendChild(iconStrip);
    attachTwoFrameIconPlayback(link, iconStrip);

    var text = document.createElement("span");
    text.className = "pokemon-detail__dex-nav-text";

    var label = document.createElement("span");
    label.className = "pokemon-detail__dex-nav-label";
    label.textContent = labelText;

    var name = document.createElement("span");
    name.className = "pokemon-detail__dex-nav-name";
    name.textContent =
      formatDexNumber(
        navigationEntry.dexNumber,
        dexContext ? dexContext.kind : "national",
        dexContext ? dexContext.totalCount : 0
      ) + " " + speciesEntry.name;
    if (targetEntry && targetEntry.pokedexForm > 0) {
      name.textContent += " (" + targetEntry.formName + ")";
    }

    text.appendChild(label);
    text.appendChild(name);
    body.appendChild(iconWrap);
    body.appendChild(text);
    link.appendChild(body);
    return link;
  }

  function buildDexNavigation(entry, dexContext) {
    var activeDexContext = dexContext || getDexContext(entry);
    if (!activeDexContext) return null;

    var previousEntry = activeDexContext.currentIndex > 0
      ? activeDexContext.entries[activeDexContext.currentIndex - 1]
      : null;
    var nextEntry = activeDexContext.currentIndex < activeDexContext.entries.length - 1
      ? activeDexContext.entries[activeDexContext.currentIndex + 1]
      : null;

    if (!previousEntry && !nextEntry) return null;

    var nav = document.createElement("div");
    nav.className = "pokemon-detail__dex-nav";

    if (previousEntry) {
      nav.appendChild(
        buildDexNavigationLink(
          "previous",
          "Previous",
          previousEntry,
          entry.pokedexForm,
          activeDexContext
        )
      );
    } else {
      var spacer = document.createElement("span");
      spacer.className = "pokemon-detail__dex-nav-spacer";
      spacer.setAttribute("aria-hidden", "true");
      nav.appendChild(spacer);
    }

    var backLink = document.createElement("a");
    backLink.className = "detail-back-link";
    backLink.href = activeDexContext.backHref;
    backLink.textContent = activeDexContext.backText;

    var center = document.createElement("div");
    center.className = "pokemon-detail__dex-nav-center";
    center.appendChild(backLink);
    center.appendChild(buildPokemonDetailSearch(activeDexContext));
    nav.appendChild(center);

    if (nextEntry) {
      nav.appendChild(
        buildDexNavigationLink(
          "next",
          "Next",
          nextEntry,
          entry.pokedexForm,
          activeDexContext
        )
      );
    } else {
      var trailingSpacer = document.createElement("span");
      trailingSpacer.className = "pokemon-detail__dex-nav-spacer";
      trailingSpacer.setAttribute("aria-hidden", "true");
      nav.appendChild(trailingSpacer);
    }

    return nav;
  }

  function buildHero(entry, onFormChange) {
    var hero = document.createElement("section");
    hero.className = "pokemon-detail__hero";
    var dexContext = getDexContext(entry);

    var artPanel = document.createElement("article");
    artPanel.className = "pokemon-detail__panel pokemon-detail__panel--art";

    var imageWrap = document.createElement("div");
    imageWrap.className = "pokemon-detail__image-wrap";

    var spriteToggles = document.createElement("div");
    spriteToggles.className = "pokemon-detail__sprite-toggles";

    var shinyToggle = document.createElement("label");
    shinyToggle.className = "pokemon-detail__shiny-toggle";

    var shinyInput = document.createElement("input");
    shinyInput.className = "pokemon-detail__shiny-input";
    shinyInput.type = "checkbox";
    shinyInput.setAttribute("aria-label", "Show shiny sprite");

    var shinyStar = document.createElement("span");
    shinyStar.className = "pokemon-detail__shiny-star";
    shinyStar.textContent = "★";

    shinyToggle.appendChild(shinyInput);
    shinyToggle.appendChild(shinyStar);

    var shadowState = getShadowToggleState(entry);
    var shadowToggle = document.createElement("label");
    shadowToggle.className = "pokemon-detail__shadow-toggle";
    shadowToggle.title = shadowState.reason;

    var shadowInput = document.createElement("input");
    shadowInput.className = "pokemon-detail__shadow-input";
    shadowInput.type = "checkbox";
    shadowInput.setAttribute("aria-label", "Show shadow sprite");
    shadowInput.disabled = !shadowState.eligible;
    if (shadowInput.disabled) {
      shadowToggle.classList.add("is-disabled");
      shadowToggle.setAttribute("aria-disabled", "true");
    }

    var shadowMark = document.createElement("span");
    shadowMark.className = "pokemon-detail__shadow-mark";
    shadowMark.textContent = "S";

    shadowToggle.appendChild(shadowInput);
    shadowToggle.appendChild(shadowMark);

    var image = document.createElement("img");
    image.className = "pokemon-detail__image";

    var fallback = document.createElement("div");
    fallback.className = "pokemon-detail__image-fallback is-hidden";
    fallback.textContent = getFormSpriteId(entry.speciesId, entry.rawFormIndex);

    var selectedSpriteGender = getDefaultSpriteGender(entry.fields && entry.fields.GenderRatio);
    var spriteCandidates = [];
    var spriteCandidateIndex = 0;

    function updateHeroAlt() {
      var altText = entry.pokedexForm > 0
        ? entry.name + " (" + entry.formName + ")"
        : entry.name;
      if (normalizeSpriteGender(selectedSpriteGender) === "female") {
        altText += " female";
      }
      if (shadowInput.checked) {
        altText += " shadow";
      }
      if (shinyInput.checked) {
        altText += " shiny";
      }
      image.alt = altText;
    }

    function applyCurrentSpriteCandidate() {
      var candidate = spriteCandidates[spriteCandidateIndex];
      if (!candidate) return;
      shinyInput.checked = candidate.isShiny;
      image.classList.toggle("is-shadow-tinted", !!candidate.shadowTint);
      updateHeroAlt();
      image.src = candidate.path;
    }

    function updateHeroSprite(useShiny, useShadow) {
      image.classList.remove("is-hidden");
      image.classList.remove("is-shadow-tinted");
      fallback.classList.add("is-hidden");
      spriteCandidates = buildFrontSpriteCandidates(
        entry.speciesId,
        entry.rawFormIndex,
        useShiny,
        selectedSpriteGender,
        shadowState.eligible && useShadow
      );
      spriteCandidateIndex = 0;
      applyCurrentSpriteCandidate();
    }

    image.addEventListener("error", function () {
      if (spriteCandidateIndex < spriteCandidates.length - 1) {
        spriteCandidateIndex += 1;
        applyCurrentSpriteCandidate();
        return;
      }
      image.classList.remove("is-shadow-tinted");
      image.classList.add("is-hidden");
      fallback.classList.remove("is-hidden");
    });

    shinyInput.addEventListener("change", function () {
      updateHeroSprite(shinyInput.checked, shadowInput.checked);
    });

    shadowInput.addEventListener("change", function () {
      updateHeroSprite(shinyInput.checked, shadowInput.checked);
      renderTypeList();
    });

    spriteToggles.appendChild(shinyToggle);
    spriteToggles.appendChild(shadowToggle);
    imageWrap.appendChild(spriteToggles);
    imageWrap.appendChild(image);
    imageWrap.appendChild(fallback);
    artPanel.appendChild(imageWrap);

    var transformationPanel = buildTransformationPanel(entry);
    if (transformationPanel) {
      artPanel.appendChild(transformationPanel);
    }

    updateHeroAlt();
    updateHeroSprite(shinyInput.checked, shadowInput.checked);

    var summaryPanel = document.createElement("article");
    summaryPanel.className = "pokemon-detail__panel pokemon-detail__panel--summary";
    var dexNavigation = buildDexNavigation(entry, dexContext);

    var dexNumber = document.createElement("p");
    dexNumber.className = "pokemon-detail__number";
    dexNumber.textContent = dexContext
      ? formatDexNumber(dexContext.currentNumber, dexContext.kind, dexContext.totalCount)
      : "#" + String(entry.nationalDex).padStart(4, "0");

    var speciesName = document.createElement("h2");
    speciesName.className = "pokemon-detail__name";
    speciesName.textContent = entry.name;

    var speciesId = document.createElement("p");
    speciesId.className = "pokemon-detail__species-id";
    speciesId.textContent = entry.fields && entry.fields.Category
      ? "The " + entry.fields.Category + " Pokemon"
      : entry.speciesId;

    var formPicker = null;
    if (entry.forms.length > 1) {
      formPicker = document.createElement("div");
      formPicker.className = "pokemon-detail__form-picker";

      var formLabel = document.createElement("label");
      formLabel.className = "pokemon-detail__form-label";
      formLabel.textContent = "Form";

      var formMenu = document.createElement("details");
      formMenu.className = "pokemon-detail__form-menu";

      var formTrigger = document.createElement("summary");
      formTrigger.className = "pokemon-detail__form-trigger";
      formTrigger.appendChild(buildFormChoiceContent(entry.speciesId, entry));

      var formOptions = document.createElement("div");
      formOptions.className = "pokemon-detail__form-options";

      entry.forms.forEach(function (formEntry) {
        var option = document.createElement("button");
        option.type = "button";
        option.className = "pokemon-detail__form-option";
        if (normalizeFormIndex(formEntry.pokedexForm) === entry.pokedexForm) {
          option.classList.add("is-selected");
        }
        option.appendChild(buildFormChoiceContent(entry.speciesId, formEntry));
        option.addEventListener("click", function () {
          formMenu.open = false;
          if (typeof onFormChange === "function") {
            onFormChange(normalizeFormIndex(formEntry.pokedexForm));
          }
        });
        formOptions.appendChild(option);
      });

      formMenu.appendChild(formTrigger);
      formMenu.appendChild(formOptions);
      formPicker.appendChild(formLabel);
      formPicker.appendChild(formMenu);
    }

    var typeList = document.createElement("div");
    typeList.className = "pokemon-detail__types";
    var baseTypes = formatTypes(entry.fields && entry.fields.Types);

    function renderTypeList() {
      var displayedTypes = baseTypes.slice();
      if (shadowInput.checked && !hasTypeId(displayedTypes, "SHADOW")) {
        displayedTypes.push("SHADOW");
      }
      typeList.replaceChildren();
      displayedTypes.forEach(function (typeId) {
        typeList.appendChild(buildLinkedTypeBadge(typeId, displayedTypes.length));
      });
    }

    renderTypeList();

    var description = document.createElement("p");
    description.className = "pokemon-detail__description";
    description.textContent =
      (entry.fields && entry.fields.Pokedex) || "No Pokedex description is available.";

    var genderSection = buildGenderRatioSection(
      entry.fields && entry.fields.GenderRatio,
      selectedSpriteGender,
      function (nextGender) {
        selectedSpriteGender = nextGender;
        updateHeroAlt();
        updateHeroSprite(shinyInput.checked, shadowInput.checked);
      }
    );
    var factsSection = buildSummaryFacts(entry);
    var evYieldSection = buildEVYieldSection(entry.fields && entry.fields.EVs);

    var meta = document.createElement("dl");
    meta.className = "pokemon-detail__meta";
    var fields = entry.fields || {};
    meta.appendChild(buildHabitatMetaRow(fields.Habitat));
    var shapeRow = buildShapeMetaRow(fields.Shape);
    if (shapeRow) {
      meta.appendChild(shapeRow);
    }
    var footprintRow = buildFootprintMetaRow(entry.speciesId);
    if (footprintRow) {
      meta.appendChild(footprintRow);
    }

    [
      ["Height", fields.Height ? fields.Height + " m" : ""],
      ["Weight", fields.Weight ? fields.Weight + " kg" : ""]
    ].forEach(function (item) {
      var label = item[0];
      var value = item[1];
      if (!value) return;
      var hoverValue = "";
      if (label === "Height") {
        hoverValue = formatImperialHeight(fields.Height);
      } else if (label === "Weight") {
        hoverValue = formatImperialWeight(fields.Weight);
      }

      var row = document.createElement("div");
      row.className = "pokemon-detail__meta-row";
      if (hoverValue) {
        row.title = hoverValue;
      }

      var term = document.createElement("dt");
      term.className = "pokemon-detail__meta-label";
      term.textContent = label;

      var detail = document.createElement("dd");
      detail.className = "pokemon-detail__meta-value";
      detail.textContent = formatFieldValue(value);
      if (hoverValue) {
        detail.title = hoverValue;
      }

      row.appendChild(term);
      row.appendChild(detail);
      meta.appendChild(row);
    });

    if (dexNavigation) {
      summaryPanel.appendChild(dexNavigation);
    }
    summaryPanel.appendChild(dexNumber);
    summaryPanel.appendChild(speciesName);
    summaryPanel.appendChild(speciesId);
    if (formPicker) summaryPanel.appendChild(formPicker);
    summaryPanel.appendChild(typeList);
    summaryPanel.appendChild(description);
    if (genderSection) summaryPanel.appendChild(genderSection);
    if (factsSection) summaryPanel.appendChild(factsSection);
    if (evYieldSection) summaryPanel.appendChild(evYieldSection);
    summaryPanel.appendChild(meta);

    hero.appendChild(artPanel);
    hero.appendChild(summaryPanel);
    return hero;
  }

  function buildShapeMetaRow(shapeValue) {
    var shapeKey = String(shapeValue || "").trim();
    if (!shapeKey) return null;

    var row = document.createElement("div");
    row.className = "pokemon-detail__meta-row pokemon-detail__meta-row--shape";

    var iconIndex = SHAPE_ICON_MAP[shapeKey];
    if (iconIndex !== undefined) {
      var icon = document.createElement("span");
      icon.className = "pokemon-detail__shape-icon";
      icon.setAttribute("role", "img");
      icon.setAttribute("aria-label", formatShapeName(shapeKey) + " shape");
      icon.style.backgroundImage = "url('" + SHAPE_SHEET_PATH + "')";
      icon.style.backgroundPosition = "0 -" + (iconIndex * SHAPE_ICON_SIZE) + "px";
      row.appendChild(icon);
    }

    var textWrap = document.createElement("div");
    textWrap.className = "pokemon-detail__shape-copy";

    var label = document.createElement("dt");
    label.className = "pokemon-detail__meta-label";
    label.textContent = "Shape";

    var value = document.createElement("dd");
    value.className = "pokemon-detail__meta-value";
    value.textContent = formatShapeName(shapeKey);

    textWrap.appendChild(label);
    textWrap.appendChild(value);
    row.appendChild(textWrap);
    return row;
  }

  function buildHabitatMetaRow(habitatValue) {
    var habitatKey = normalizeHabitatKey(habitatValue);
    var habitatLabel = formatHabitatName(habitatKey);
    var row = document.createElement("div");
    row.className = "pokemon-detail__meta-row pokemon-detail__meta-row--habitat";

    var icon = document.createElement("span");
    icon.className = "pokemon-detail__habitat-icon";
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", habitatLabel + " habitat");
    icon.title = habitatLabel;
    icon.style.backgroundImage = "url('" + HABITAT_SHEET_PATH + "')";
    icon.style.backgroundPosition =
      "0 -" + (HABITAT_ICON_MAP[habitatKey] * HABITAT_ICON_HEIGHT) + "px";

    row.appendChild(icon);
    return row;
  }

  function buildFootprintMetaRow(speciesId) {
    if (!speciesId) return null;

    var row = document.createElement("div");
    row.className = "pokemon-detail__meta-row pokemon-detail__meta-row--footprint";

    var label = document.createElement("dt");
    label.className = "pokemon-detail__meta-label";
    label.textContent = "Footprint";

    var detail = document.createElement("dd");
    detail.className = "pokemon-detail__meta-value pokemon-detail__meta-value--footprint";

    var image = document.createElement("img");
    image.className = "pokemon-detail__footprint";
    image.src = FOOTPRINTS_PATH + speciesId + ".png";
    image.alt = speciesId + " footprint";
    image.loading = "lazy";
    image.addEventListener("error", function () {
      row.remove();
    });

    detail.appendChild(image);
    row.appendChild(label);
    row.appendChild(detail);
    return row;
  }

  function buildGenderRatioSection(genderRatioValue, selectedGender, onGenderChange) {
    var ratio = getGenderRatioData(genderRatioValue);
    if (!ratio) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__gender";

    var title = document.createElement("h3");
    title.className = "pokemon-detail__gender-title";
    title.textContent = "Gender ratio";

    section.appendChild(title);

    if (ratio.genderless) {
      var genderless = document.createElement("p");
      genderless.className = "pokemon-detail__genderless";
      genderless.textContent = "Genderless";
      section.appendChild(genderless);
      return section;
    }

    var bar = document.createElement("div");
    bar.className = "pokemon-detail__gender-bar";

    function buildGenderButton(labelText, genderValue, className) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.setAttribute("aria-label", "Show " + labelText.toLowerCase() + " sprite");
      button.addEventListener("click", function () {
        if (typeof onGenderChange === "function") {
          onGenderChange(genderValue);
        }
        updateSelectedState(genderValue);
      });
      return button;
    }

    var male = buildGenderButton(
      "male",
      "base",
      "pokemon-detail__gender-segment pokemon-detail__gender-segment--male"
    );
    male.className = "pokemon-detail__gender-segment pokemon-detail__gender-segment--male";
    male.style.width = ratio.male + "%";

    var female = buildGenderButton(
      "female",
      "female",
      "pokemon-detail__gender-segment pokemon-detail__gender-segment--female"
    );
    female.style.width = ratio.female + "%";

    bar.appendChild(male);
    bar.appendChild(female);

    var values = document.createElement("p");
    values.className = "pokemon-detail__gender-values";

    var maleText = buildGenderButton(
      "male",
      "base",
      "pokemon-detail__gender-value pokemon-detail__gender-value--male"
    );
    maleText.className = "pokemon-detail__gender-value pokemon-detail__gender-value--male";
    maleText.textContent = formatPercent(ratio.male) + "% male";

    var femaleText = buildGenderButton(
      "female",
      "female",
      "pokemon-detail__gender-value pokemon-detail__gender-value--female"
    );
    femaleText.textContent = formatPercent(ratio.female) + "% female";

    if (ratio.male <= 0) {
      male.disabled = true;
      maleText.disabled = true;
    }
    if (ratio.female <= 0) {
      female.disabled = true;
      femaleText.disabled = true;
    }

    function updateSelectedState(activeGender) {
      var normalizedGender = normalizeSpriteGender(activeGender);
      var selectingFemale = normalizedGender === "female";
      male.classList.toggle("is-selected", !selectingFemale);
      maleText.classList.toggle("is-selected", !selectingFemale);
      female.classList.toggle("is-selected", selectingFemale);
      femaleText.classList.toggle("is-selected", selectingFemale);
    }

    values.appendChild(maleText);
    values.appendChild(document.createTextNode(", "));
    values.appendChild(femaleText);

    updateSelectedState(selectedGender);

    section.appendChild(bar);
    section.appendChild(values);
    return section;
  }

  function buildSummaryFacts(entry) {
    var fields = entry.fields || {};
    var factItems = [
      ["Base Exp", fields.BaseExp],
      ["Growth Rate", fields.GrowthRate],
      ["Catch Rate", fields.CatchRate],
      ["Happiness", fields.Happiness]
    ].filter(function (item) {
      return !!item[1];
    });

    if (!factItems.length) return null;

    var facts = document.createElement("div");
    facts.className = "pokemon-detail__facts";

    factItems.forEach(function (item) {
      var fact = document.createElement("article");
      fact.className = "pokemon-detail__fact";

      var label = document.createElement("h3");
      label.className = "pokemon-detail__fact-label";
      label.textContent = item[0];

      var value = document.createElement("p");
      value.className = "pokemon-detail__fact-value";
      value.textContent = formatFieldValue(item[1]);

      fact.appendChild(label);
      fact.appendChild(value);
      facts.appendChild(fact);
    });

    return facts;
  }

  function buildEVYieldSection(evsValue) {
    var evYield = parseEVYield(evsValue);
    if (!evYield) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__ev-yield";

    var header = document.createElement("div");
    header.className = "pokemon-detail__ev-header";

    var title = document.createElement("h3");
    title.className = "pokemon-detail__ev-title";
    title.textContent = "EV yield";

    var total = document.createElement("p");
    total.className = "pokemon-detail__ev-total";
    total.textContent = "Total: " + evYield.total;

    header.appendChild(title);
    header.appendChild(total);

    var grid = document.createElement("div");
    grid.className = "pokemon-detail__ev-grid";

    evYield.stats.forEach(function (stat) {
      var card = document.createElement("article");
      card.className =
        "pokemon-detail__ev-card pokemon-detail__ev-card--" + stat.className;

      var value = document.createElement("p");
      value.className = "pokemon-detail__ev-value";
      value.textContent = String(stat.value);

      var label = document.createElement("p");
      label.className = "pokemon-detail__ev-label";
      label.textContent = stat.label;

      card.appendChild(value);
      card.appendChild(label);
      grid.appendChild(card);
    });

    section.appendChild(header);
    section.appendChild(grid);
    return section;
  }

  function buildEvolutionCard(entry, currentEntry) {
    var card = document.createElement("a");
    card.className = "pokemon-detail__evolution-card";
    if (
      entry.speciesId === currentEntry.speciesId &&
      entry.pokedexForm === currentEntry.pokedexForm
    ) {
      card.classList.add("is-current");
    }
    card.href = buildDetailsUrl(entry.speciesId, entry.pokedexForm);

    var imageWrap = document.createElement("div");
    imageWrap.className = "pokemon-detail__evolution-image-wrap";

    var image = document.createElement("img");
    image.className = "pokemon-detail__evolution-image";
    image.src = getFrontSpritePath(entry.speciesId, entry.rawFormIndex, false);
    image.alt = entry.pokedexForm > 0
      ? entry.name + " (" + entry.formName + ")"
      : entry.name;
    image.loading = "lazy";

    var fallback = document.createElement("div");
    fallback.className = "pokemon-detail__evolution-image-fallback is-hidden";
    fallback.textContent = getFormSpriteId(entry.speciesId, entry.rawFormIndex);

    image.addEventListener("error", function () {
      image.classList.add("is-hidden");
      fallback.classList.remove("is-hidden");
    });

    imageWrap.appendChild(image);
    imageWrap.appendChild(fallback);

    var name = document.createElement("p");
    name.className = "pokemon-detail__evolution-name";
    name.textContent = entry.name;

    var form = null;
    if (entry.pokedexForm > 0) {
      form = document.createElement("p");
      form.className = "pokemon-detail__evolution-form";
      form.textContent = entry.formName;
    }

    var dexNumber = document.createElement("p");
    dexNumber.className = "pokemon-detail__evolution-number";
    dexNumber.textContent = "#" + String(entry.nationalDex).padStart(4, "0");

    card.appendChild(imageWrap);
    card.appendChild(name);
    if (form) card.appendChild(form);
    card.appendChild(dexNumber);
    return card;
  }

  function buildEvolutionTree(speciesId, componentIds, currentEntry, preferredFormIndex, path) {
    var entry = buildDisplayEntry(findPokemonEntry(speciesId), preferredFormIndex);
    if (!entry) return null;

    var graph = getEvolutionGraph(preferredFormIndex);
    var tree = document.createElement("div");
    tree.className = "pokemon-detail__evolution-tree";
    tree.appendChild(buildEvolutionCard(entry, currentEntry));

    var childMap = graph.outgoing.get(speciesId);
    var children = [];
    if (childMap) {
      childMap.forEach(function (methods, childId) {
        if (!componentIds.has(childId) || path.has(childId)) return;
        children.push({
          speciesId: childId,
          methods: methods
        });
      });
    }

    children.sort(function (left, right) {
      return getSpeciesSortValue(left.speciesId) - getSpeciesSortValue(right.speciesId);
    });

    if (!children.length) return tree;

    var branches = document.createElement("div");
    branches.className = "pokemon-detail__evolution-branches";

    children.forEach(function (child) {
      var branch = document.createElement("div");
      branch.className = "pokemon-detail__evolution-branch";

      var methods = document.createElement("div");
      methods.className = "pokemon-detail__evolution-methods";

      var labels = Array.from(
        new Set(
          child.methods.map(function (methodData) {
            var methodDisplay = getEvolutionMethodDisplay(
              methodData.method,
              methodData.parameter
            );
            if (methodDisplay.kind === "item") {
              return "item:" + methodDisplay.itemId;
            }
            if (methodDisplay.kind === "item-male") {
              return "item-male:" + methodDisplay.itemId;
            }
            if (methodDisplay.kind === "item-female") {
              return "item-female:" + methodDisplay.itemId;
            }
            if (methodDisplay.kind === "hold-item") {
              return "hold-item:" + methodDisplay.itemId;
            }
            if (methodDisplay.kind === "trade-item") {
              return "trade-item:" + methodDisplay.itemId;
            }
            return "text:" + methodDisplay.label;
          }).filter(Boolean)
        )
      );

      labels.forEach(function (labelText) {
        var label = document.createElement("span");
        label.className = "pokemon-detail__evolution-method";

        if (labelText.indexOf("item:") === 0) {
          var itemId = labelText.slice(5);
          label.classList.add("pokemon-detail__evolution-method--item");
          label.title = getItemDisplayName(itemId);
          label.setAttribute("aria-label", getItemDisplayName(itemId));

          var itemIcon = document.createElement("img");
          itemIcon.className = "pokemon-detail__evolution-method-icon";
          itemIcon.src = ITEM_ICON_PATH + itemId + ".png";
          itemIcon.alt = "";
          itemIcon.addEventListener("error", function () {
            label.textContent = getItemDisplayName(itemId);
            label.classList.remove("pokemon-detail__evolution-method--item");
          });
          label.appendChild(itemIcon);
          methods.appendChild(label);
          return;
        }

        if (labelText.indexOf("item-male:") === 0 || labelText.indexOf("item-female:") === 0) {
          var isFemaleItem = labelText.indexOf("item-female:") === 0;
          var genderedItemId = labelText.slice(isFemaleItem ? 12 : 10);
          label.classList.add("pokemon-detail__evolution-method--item");
          label.title = getItemDisplayName(genderedItemId);
          label.setAttribute(
            "aria-label",
            (isFemaleItem ? "Female + " : "Male + ") + getItemDisplayName(genderedItemId)
          );

          var genderPrefix = document.createElement("span");
          genderPrefix.className = "pokemon-detail__evolution-method-prefix";
          genderPrefix.textContent = isFemaleItem ? "Female" : "Male";

          var genderedItemIcon = document.createElement("img");
          genderedItemIcon.className = "pokemon-detail__evolution-method-icon";
          genderedItemIcon.src = ITEM_ICON_PATH + genderedItemId + ".png";
          genderedItemIcon.alt = "";
          genderedItemIcon.addEventListener("error", function () {
            label.textContent =
              (isFemaleItem ? "Female: " : "Male: ") + getItemDisplayName(genderedItemId);
            label.classList.remove("pokemon-detail__evolution-method--item");
          });

          label.appendChild(genderPrefix);
          label.appendChild(genderedItemIcon);
          methods.appendChild(label);
          return;
        }

        if (labelText.indexOf("hold-item:") === 0) {
          var heldItemId = labelText.slice(10);
          label.classList.add("pokemon-detail__evolution-method--item");
          label.title = getItemDisplayName(heldItemId);
          label.setAttribute("aria-label", "Hold " + getItemDisplayName(heldItemId));

          var prefix = document.createElement("span");
          prefix.className = "pokemon-detail__evolution-method-prefix";
          prefix.textContent = "Hold";

          var heldItemIcon = document.createElement("img");
          heldItemIcon.className = "pokemon-detail__evolution-method-icon";
          heldItemIcon.src = ITEM_ICON_PATH + heldItemId + ".png";
          heldItemIcon.alt = "";
          heldItemIcon.addEventListener("error", function () {
            label.textContent = "Hold " + getItemDisplayName(heldItemId);
            label.classList.remove("pokemon-detail__evolution-method--item");
          });

          label.appendChild(prefix);
          label.appendChild(heldItemIcon);
          methods.appendChild(label);
          return;
        }

        if (labelText.indexOf("trade-item:") === 0) {
          var tradeItemId = labelText.slice(11);
          label.classList.add("pokemon-detail__evolution-method--item");
          label.title = getItemDisplayName(tradeItemId);
          label.setAttribute("aria-label", "Trade with " + getItemDisplayName(tradeItemId));

          var tradePrefix = document.createElement("span");
          tradePrefix.className = "pokemon-detail__evolution-method-prefix";
          tradePrefix.textContent = "Trade +";

          var tradeItemIcon = document.createElement("img");
          tradeItemIcon.className = "pokemon-detail__evolution-method-icon";
          tradeItemIcon.src = ITEM_ICON_PATH + tradeItemId + ".png";
          tradeItemIcon.alt = "";
          tradeItemIcon.addEventListener("error", function () {
            label.textContent = "Trade + " + getItemDisplayName(tradeItemId);
            label.classList.remove("pokemon-detail__evolution-method--item");
          });

          label.appendChild(tradePrefix);
          label.appendChild(tradeItemIcon);
          methods.appendChild(label);
          return;
        }

        label.textContent = labelText.slice(5);
        methods.appendChild(label);
      });

      branch.appendChild(methods);

      var nextPath = new Set(path);
      nextPath.add(child.speciesId);
      var subtree = buildEvolutionTree(
        child.speciesId,
        componentIds,
        currentEntry,
        preferredFormIndex,
        nextPath
      );
      if (subtree) {
        branch.appendChild(subtree);
      }

      branches.appendChild(branch);
    });

    tree.appendChild(branches);
    return tree;
  }

  function buildEvolutionSection(entry) {
    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Evolution Line";

    var scroll = document.createElement("div");
    scroll.className = "pokemon-detail__evolution-scroll";

    var lines = document.createElement("div");
    lines.className = "pokemon-detail__evolution-lines";

    var componentIds = getEvolutionComponent(entry.speciesId, entry.pokedexForm);
    var roots = getEvolutionRoots(componentIds, entry.speciesId, entry.pokedexForm);

    roots.forEach(function (rootId) {
      var tree = buildEvolutionTree(
        rootId,
        componentIds,
        entry,
        entry.pokedexForm,
        new Set([rootId])
      );
      if (tree) {
        lines.appendChild(tree);
      }
    });

    section.appendChild(title);
    scroll.appendChild(lines);
    section.appendChild(scroll);
    return section;
  }

  function buildBreedDataSection(entry, onRemove, onHybridBranchChange) {
    var fields = entry.fields || {};
    var eggGroups = fields.EggGroups;
    var hatchSteps = fields.HatchSteps;
    if (!eggGroups && !hatchSteps) return null;
    var showsPublicBreedData = shouldShowBreedData(entry);
    var showsHybridRanking = canShowHybridRanking(entry);
    var hybridParents = getHybridParentEntries(entry);
    var showsHybridParents = hybridParents.length > 0;
    if (!showsPublicBreedData && !showsHybridRanking && !showsHybridParents) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";
    if (!showsPublicBreedData && showsHybridRanking) {
      section.classList.add("pokemon-detail__section--developer-breed");
    }

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Breed Data";

    var content = document.createElement("div");
    content.className = "pokemon-detail__breed";

    var imageWrap = document.createElement("div");
    imageWrap.className = "pokemon-detail__breed-image-wrap";

    var image = document.createElement("img");
    image.className = "pokemon-detail__breed-image";
    image.alt = entry.name + " egg";
    image.loading = "lazy";

    var imageCandidates = getBreedImageCandidates(entry);
    var imageIndex = 0;

    if (!imageCandidates.length) return null;
    image.src = imageCandidates[imageIndex];
    imageWrap.appendChild(image);

    var details = document.createElement("div");
    details.className = "pokemon-detail__breed-copy";

    image.addEventListener("error", function () {
      imageIndex += 1;
      if (imageIndex < imageCandidates.length) {
        image.src = imageCandidates[imageIndex];
        return;
      }

      imageWrap.remove();
      if (!details.childNodes.length) {
        section.remove();
        if (typeof onRemove === "function") {
          onRemove();
        }
      }
    });

    if (eggGroups) {
      var eggGroupsLine = document.createElement("div");
      eggGroupsLine.className = "pokemon-detail__breed-line pokemon-detail__breed-line--groups";

      var eggGroupsLabel = document.createElement("p");
      eggGroupsLabel.className = "pokemon-detail__breed-label";
      eggGroupsLabel.textContent = "Egg Groups:";

      var eggGroupsIcons = document.createElement("div");
      eggGroupsIcons.className = "pokemon-detail__egg-groups";

      String(eggGroups)
        .split(",")
        .map(function (group) {
          return group.trim();
        })
        .filter(Boolean)
        .forEach(function (group) {
          var groupLink = document.createElement("a");
          groupLink.className = "pokemon-detail__egg-group-link";
          groupLink.href = buildEggGroupsUrl(group);
          groupLink.title = getEggGroupDisplayName(group) + " egg group";
          groupLink.appendChild(buildEggGroupIcon(group));
          eggGroupsIcons.appendChild(groupLink);
        });

      eggGroupsLine.appendChild(eggGroupsLabel);
      eggGroupsLine.appendChild(eggGroupsIcons);
      details.appendChild(eggGroupsLine);
    }

    if (showsHybridParents) {
      var parentsLine = document.createElement("div");
      parentsLine.className = "pokemon-detail__breed-line pokemon-detail__breed-line--parents";

      var parentsLabel = document.createElement("p");
      parentsLabel.className = "pokemon-detail__breed-label";
      parentsLabel.textContent = "Parents:";

      var parentsList = document.createElement("div");
      parentsList.className = "pokemon-detail__hybrid-parents";

      hybridParents.forEach(function (parentEntry) {
        var parentDisplayEntry = buildDisplayEntry(parentEntry, 0);
        if (parentDisplayEntry) {
          parentsList.appendChild(buildEvolutionCard(parentDisplayEntry, entry));
        }
      });

      parentsLine.appendChild(parentsLabel);
      parentsLine.appendChild(parentsList);
      details.appendChild(parentsLine);
    }

    if (hatchSteps) {
      var hatchStepsLine = document.createElement("p");
      hatchStepsLine.className = "pokemon-detail__breed-line";
      hatchStepsLine.textContent = "Hatch Steps: " + formatFieldValue(hatchSteps);
      details.appendChild(hatchStepsLine);
    }

    content.appendChild(imageWrap);
    content.appendChild(details);
    if (showsHybridRanking) {
      details.appendChild(buildHybridRankingSection(entry, onHybridBranchChange));
    }
    section.appendChild(title);
    section.appendChild(content);
    return section;
  }

  function buildTokenList(items, tokenClassName) {
    var list = document.createElement("div");
    list.className = "pokemon-detail__token-list";

    items.forEach(function (item) {
      var token = document.createElement("span");
      token.className = tokenClassName || "pokemon-detail__token";
      token.textContent = item;
      list.appendChild(token);
    });

    return list;
  }

  function buildSOSPokemonCard(speciesLinkEntry, currentEntry) {
    var speciesEntry = findPokemonEntry(speciesLinkEntry.speciesId);
    if (speciesEntry) {
      var displayEntry = buildDisplayEntry(speciesEntry, speciesLinkEntry.pokedexForm || 0);
      if (displayEntry) {
        return buildEvolutionCard(displayEntry, currentEntry);
      }
    }

    var fallback = document.createElement("a");
    fallback.className =
      "pokemon-detail__evolution-card pokemon-detail__evolution-card--fallback";
    fallback.href = buildDetailsUrl(speciesLinkEntry.speciesId, speciesLinkEntry.pokedexForm || 0);

    var name = document.createElement("p");
    name.className = "pokemon-detail__evolution-name";
    name.textContent = speciesLinkEntry.label;

    var speciesId = document.createElement("p");
    speciesId.className = "pokemon-detail__evolution-number";
    speciesId.textContent = speciesLinkEntry.speciesId;

    fallback.appendChild(name);
    fallback.appendChild(speciesId);
    return fallback;
  }

  function buildSpeciesLinkEntry(speciesId, pokedexForm) {
    var speciesEntry = findPokemonEntry(speciesId);
    var normalizedForm = normalizeFormIndex(pokedexForm);
    var label = speciesEntry
      ? speciesEntry.name
      : toDisplayName(String(speciesId || "").replace(/_/g, " "));
    if (speciesEntry && normalizedForm > 0) {
      var displayEntry = buildDisplayEntry(speciesEntry, normalizedForm);
      if (displayEntry) {
        label = displayEntry.name + " (" + displayEntry.formName + ")";
      }
    }
    return {
      speciesId: speciesId,
      pokedexForm: normalizedForm,
      label: label
    };
  }

  function buildSOSGroupCard(labelText, speciesEntries, currentEntry) {
    var group = document.createElement("article");
    group.className = "pokemon-detail__info-card";

    var label = document.createElement("h3");
    label.className = "pokemon-detail__subsection-title";
    label.textContent = labelText;

    var content = speciesEntries.length
      ? document.createElement("div")
      : document.createElement("p");

    if (speciesEntries.length) {
      content.className = "pokemon-detail__sos-grid";
      speciesEntries.forEach(function (speciesLinkEntry) {
        content.appendChild(buildSOSPokemonCard(speciesLinkEntry, currentEntry));
      });
    } else {
      content.className = "pokemon-detail__empty-value";
      content.textContent = "—";
    }

    group.appendChild(label);
    group.appendChild(content);
    return group;
  }

  function buildAbilityGroup(labelText, values) {
    var group = document.createElement("article");
    group.className = "pokemon-detail__info-card";

    var label = document.createElement("h3");
    label.className = "pokemon-detail__subsection-title";
    label.textContent = labelText;

    var content = values.length
      ? document.createElement("div")
      : document.createElement("p");

    if (values.length) {
      content.className = "pokemon-detail__ability-list";
      values.forEach(function (abilityId) {
        var abilityCard = document.createElement("a");
        abilityCard.className = "pokemon-detail__ability-card";
        abilityCard.href = buildAbilitiesUrl(abilityId);

        var name = document.createElement("p");
        name.className = "pokemon-detail__ability-name";
        name.textContent = getAbilityDisplayName(abilityId);

        var id = document.createElement("p");
        id.className = "pokemon-detail__ability-id";
        id.textContent = abilityId;

        var abilityEntry = findAbilityEntry(abilityId);
        if (abilityEntry && abilityEntry.fields && abilityEntry.fields.Description) {
          abilityCard.title = abilityEntry.fields.Description;
        }

        abilityCard.appendChild(name);
        abilityCard.appendChild(id);
        content.appendChild(abilityCard);
      });
    } else {
      content.className = "pokemon-detail__empty-value";
      content.textContent = "—";
    }

    group.appendChild(label);
    group.appendChild(content);
    return group;
  }

  function buildAbilitiesSection(entry, selectedInnateSet, onInnateSetChange) {
    var fields = entry.fields || {};
    var baseAbilities = parseIdList(fields.Abilities);
    var hiddenAbilities = parseIdList(fields.HiddenAbilities);
    var innateAbilities = parseIdList(fields.Innates);
    if (!baseAbilities.length && !hiddenAbilities.length && !innateAbilities.length) {
      return null;
    }

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Abilities";
    section.appendChild(title);

    var innateSets = getInnateSets(entry);
    var innateSetIndexes = Object.keys(innateSets)
      .map(function (key) { return normalizeInnateSetIndex(key); })
      .filter(function (value, index, values) { return values.indexOf(value) === index; })
      .sort(function (left, right) { return left - right; });
    if (innateSetIndexes.length > 1 && typeof onInnateSetChange === "function") {
      var setTabs = document.createElement("div");
      setTabs.className = "pokemon-detail__defense-tabs";
      setTabs.setAttribute("role", "tablist");
      setTabs.setAttribute("aria-label", "Innate set tabs");

      innateSetIndexes.forEach(function (setIndex) {
        var tab = document.createElement("button");
        var isActive = setIndex === normalizeInnateSetIndex(selectedInnateSet);
        tab.type = "button";
        tab.className = "pokemon-detail__defense-tab" + (isActive ? " is-active" : "");
        tab.textContent = "Set " + String(setIndex);
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
        tab.addEventListener("click", function () {
          onInnateSetChange(setIndex);
        });
        setTabs.appendChild(tab);
      });

      section.appendChild(setTabs);
    }

    var groups = document.createElement("div");
    groups.className = "pokemon-detail__info-grid";
    groups.appendChild(buildAbilityGroup("Base", baseAbilities));
    groups.appendChild(buildAbilityGroup("Hidden", hiddenAbilities));
    groups.appendChild(buildAbilityGroup("Innate", innateAbilities));

    section.appendChild(groups);
    return section;
  }

  function buildLevelUpMovesSection(entry) {
    var learnset = parseLevelUpMoves(entry.fields && entry.fields.Moves);
    if (!learnset.length) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Level-up Moves";

    var tableWrap = document.createElement("div");
    tableWrap.className = "pokemon-detail__move-table-wrap";

    var table = document.createElement("table");
    table.className = "pokemon-detail__move-table";

    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    ["Lvl", "Move"].forEach(function (headingText) {
      var cell = document.createElement("th");
      cell.className = "pokemon-detail__move-heading";
      cell.textContent = headingText;
      headRow.appendChild(cell);
    });
    thead.appendChild(headRow);

    var tbody = document.createElement("tbody");
    learnset.forEach(function (moveEntry) {
      var row = document.createElement("tr");
      row.className = "pokemon-detail__move-row";

      var levelCell = document.createElement("th");
      levelCell.className = "pokemon-detail__move-level";
      levelCell.scope = "row";
      var learnLevel = formatLearnLevel(moveEntry.level);
      levelCell.textContent = learnLevel.text;
      if (learnLevel.title) {
        levelCell.title = learnLevel.title;
        levelCell.setAttribute("aria-label", learnLevel.title);
      }

      var moveCell = document.createElement("td");
      moveCell.className = "pokemon-detail__move-id";
      moveCell.appendChild(buildMoveDisplayContent(moveEntry.moveId));

      row.appendChild(levelCell);
      row.appendChild(moveCell);
      tbody.appendChild(row);
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    section.appendChild(title);
    section.appendChild(tableWrap);
    return section;
  }

  function buildMoveIdSection(titleText, values) {
    if (!values.length) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = titleText;

    var grid = document.createElement("div");
    grid.className = "pokemon-detail__move-grid";
    values.forEach(function (moveId) {
      grid.appendChild(buildCompactMoveCard(moveId));
    });

    section.appendChild(title);
    section.appendChild(grid);
    return section;
  }

  function buildSOSSection(entry) {
    var fields = entry.fields || {};
    var callRate = Number(fields.CallRateSOS || 0);
    var generalMap = new Map();
    var conditionalMap = new Map();

    function addUniqueSpecies(targetMap, speciesEntry) {
      var key = speciesEntry.speciesId + ":" + String(speciesEntry.pokedexForm || 0);
      if (!targetMap.has(key)) {
        targetMap.set(key, speciesEntry);
      }
    }

    if (Number.isFinite(callRate) && callRate > 0) {
      addUniqueSpecies(generalMap, buildSpeciesLinkEntry(entry.speciesId, entry.pokedexForm));
    }

    parseIdList(fields.SpeciesSOS).forEach(function (speciesId) {
      addUniqueSpecies(generalMap, buildSpeciesLinkEntry(speciesId, 0));
    });

    parseConditionalSOS(fields.ConditionalSOS).forEach(function (conditionalEntry) {
      var groupKey = humanizeFieldName(conditionalEntry.encounterType);
      if (!conditionalMap.has(groupKey)) {
        conditionalMap.set(groupKey, new Map());
      }
      addUniqueSpecies(
        conditionalMap.get(groupKey),
        buildSpeciesLinkEntry(conditionalEntry.speciesId, 0)
      );
    });

    if (!generalMap.size && !conditionalMap.size) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "SOS";

    var groups = document.createElement("div");
    groups.className = "pokemon-detail__info-grid";

    if (generalMap.size) {
      groups.appendChild(
        buildSOSGroupCard("General", Array.from(generalMap.values()), entry)
      );
    }

    Array.from(conditionalMap.keys())
      .sort(function (left, right) {
        return left.localeCompare(right, undefined, { numeric: true });
      })
      .forEach(function (groupKey) {
        groups.appendChild(
          buildSOSGroupCard(
            groupKey,
            Array.from(conditionalMap.get(groupKey).values()),
            entry
          )
        );
      });

    section.appendChild(title);
    if (Number.isFinite(callRate) && callRate > 0) {
      var note = document.createElement("p");
      note.className = "pokemon-detail__section-note";
      note.textContent = "Base call rate: " + String(callRate);
      section.appendChild(note);
    }
    section.appendChild(groups);
    return section;
  }

  function buildRivalSpeciesSection(entry) {
    var rivalSpecies = Array.from(
      new Set(parseIdList(entry.fields && entry.fields.RivalSpecies))
    ).map(function (speciesId) {
      return buildSpeciesLinkEntry(speciesId, 0);
    });

    if (!rivalSpecies.length) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Rival Species";

    var grid = document.createElement("div");
    grid.className = "pokemon-detail__sos-grid";

    rivalSpecies.forEach(function (speciesLinkEntry) {
      grid.appendChild(buildSOSPokemonCard(speciesLinkEntry, entry));
    });

    section.appendChild(title);
    section.appendChild(grid);
    return section;
  }

  function buildItemToken(itemId) {
    var itemName = getItemDisplayName(itemId);
    var token = document.createElement("span");
    token.className = "pokemon-detail__item-token";
    token.title = itemName;
    token.setAttribute("aria-label", itemName);

    var icon = document.createElement("img");
    icon.className = "pokemon-detail__item-token-icon";
    icon.src = ITEM_ICON_PATH + itemId + ".png";
    icon.alt = "";
    icon.loading = "lazy";

    var text = document.createElement("span");
    text.className = "pokemon-detail__item-token-text";
    text.textContent = itemName;

    icon.addEventListener("error", function () {
      icon.remove();
    });

    token.appendChild(icon);
    token.appendChild(text);
    return token;
  }

  function buildWildItemSection(titleText, fieldPrefix, entry) {
    var fields = entry.fields || {};
    var rarityGroups = WILD_ITEM_RARITIES.map(function (rarity) {
      return {
        label: rarity.label,
        itemIds: parseIdList(fields[fieldPrefix + rarity.suffix]).sort(function (left, right) {
          return getItemDisplayName(left).localeCompare(getItemDisplayName(right), undefined, {
            numeric: true
          });
        })
      };
    }).filter(function (group) {
      return group.itemIds.length;
    });

    if (!rarityGroups.length) return null;

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = titleText;

    var groups = document.createElement("div");
    groups.className = "pokemon-detail__info-grid";

    rarityGroups.forEach(function (group) {
      var card = document.createElement("article");
      card.className = "pokemon-detail__info-card";

      var label = document.createElement("h3");
      label.className = "pokemon-detail__subsection-title";
      label.textContent = group.label;

      var items = document.createElement("div");
      items.className = "pokemon-detail__item-token-list";

      group.itemIds.forEach(function (itemId) {
        items.appendChild(buildItemToken(itemId));
      });

      card.appendChild(label);
      card.appendChild(items);
      groups.appendChild(card);
    });

    section.appendChild(title);
    section.appendChild(groups);
    return section;
  }

  function buildRegionLocationToken(region) {
    var token = document.createElement("a");
    token.className = "pokemon-detail__token pokemon-detail__token--link";
    token.href = "../game/locations.html#region-" + region.key;
    token.textContent = region.name;
    return token;
  }

  function buildLocationsSection(entry) {
    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Locations";

    var groups = document.createElement("div");
    groups.className = "pokemon-detail__info-grid";

    var populationCard = document.createElement("article");
    populationCard.className = "pokemon-detail__info-card";

    var populationLabel = document.createElement("h3");
    populationLabel.className = "pokemon-detail__subsection-title";
    populationLabel.textContent = "Wild Population";

    var populationValue = document.createElement("p");
    populationValue.className = "pokemon-detail__location-value";
    populationValue.textContent = formatWildPopulationValue(getWildPopulation(entry));

    var populationNote = document.createElement("p");
    populationNote.className = "pokemon-detail__location-note";
    populationNote.textContent = formatWildPopulationNote(getWildPopulation(entry));

    populationCard.appendChild(populationLabel);
    populationCard.appendChild(populationValue);
    populationCard.appendChild(populationNote);
    groups.appendChild(populationCard);

    var regionsCard = document.createElement("article");
    regionsCard.className = "pokemon-detail__info-card";

    var regionsLabel = document.createElement("h3");
    regionsLabel.className = "pokemon-detail__subsection-title";
    regionsLabel.textContent = "Catchable Regions";

    var catchableRegions = getCatchableRegions(entry);
    var regionsContent;
    if (Array.isArray(catchableRegions) && catchableRegions.length) {
      regionsContent = document.createElement("div");
      regionsContent.className = "pokemon-detail__token-list";
      catchableRegions.forEach(function (region) {
        regionsContent.appendChild(buildRegionLocationToken(region));
      });
    } else {
      regionsContent = document.createElement("p");
      regionsContent.className = "pokemon-detail__empty-value";
      if (catchableRegions === null) {
        regionsContent.textContent = "Regional dex data unavailable.";
      } else if (getWildPopulation(entry).kind === "extinct") {
        regionsContent.textContent = "None. This Pokemon no longer exists in the wild.";
      } else {
        regionsContent.textContent = "No regional dex wild locations are listed.";
      }
    }

    regionsCard.appendChild(regionsLabel);
    regionsCard.appendChild(regionsContent);
    groups.appendChild(regionsCard);

    section.appendChild(title);
    section.appendChild(groups);
    return section;
  }

  function buildEggGroupIcon(eggGroupValue) {
    var iconData = resolveEggGroupIconData(eggGroupValue);
    var icon = document.createElement("span");
    icon.className = "pokemon-detail__egg-group-icon";
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", iconData.label + " egg group");
    icon.title = iconData.label;
    icon.style.backgroundImage = "url('" + EGG_GROUP_SHEET_PATH + "')";
    icon.style.backgroundPosition =
      "-" + (iconData.column * EGG_GROUP_ICON_WIDTH) + "px -" +
      (iconData.row * EGG_GROUP_ICON_HEIGHT) + "px";
    return icon;
  }

  function buildStatsSection(entry) {
    var stats = parseBaseStats(entry.fields && entry.fields.BaseStats);
    if (!stats.length) return null;
    var statTotal = stats.reduce(function (total, stat) {
      return total + stat.value;
    }, 0);

    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "Base Stats";

    var tableWrap = document.createElement("div");
    tableWrap.className = "pokemon-detail__stats-table-wrap";

    var table = document.createElement("table");
    table.className = "pokemon-detail__stats-table";

    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    var headCell = document.createElement("th");
    headCell.className = "pokemon-detail__stats-heading";
    headCell.colSpan = 2;
    headCell.textContent = "Stat";
    headRow.appendChild(headCell);
    thead.appendChild(headRow);

    var tbody = document.createElement("tbody");

    stats.forEach(function (stat) {
      var row = document.createElement("tr");
      row.className =
        "pokemon-detail__stats-row pokemon-detail__stats-row--" + stat.className;

      var labelCell = document.createElement("th");
      labelCell.className = "pokemon-detail__stats-label";
      labelCell.scope = "row";

      var labelText = document.createElement("span");
      labelText.className = "pokemon-detail__stats-name";
      labelText.textContent = stat.label + ":";

      var valueText = document.createElement("span");
      valueText.className = "pokemon-detail__stats-number";
      valueText.textContent = String(stat.value);

      labelCell.appendChild(labelText);
      labelCell.appendChild(valueText);

      var barCell = document.createElement("td");
      barCell.className = "pokemon-detail__stats-bar-cell";

      var track = document.createElement("div");
      track.className = "pokemon-detail__stat-track";

      var bar = document.createElement("div");
      bar.className =
        "pokemon-detail__stat-bar pokemon-detail__stat-bar--" + stat.className;
      bar.style.width = Math.max(0, Math.min((stat.value / 255) * 100, 100)) + "%";

      track.appendChild(bar);
      barCell.appendChild(track);

      row.appendChild(labelCell);
      row.appendChild(barCell);
      tbody.appendChild(row);
    });

    var totalRow = document.createElement("tr");
    totalRow.className = "pokemon-detail__stats-row pokemon-detail__stats-row--total";

    var totalLabel = document.createElement("th");
    totalLabel.className = "pokemon-detail__stats-label";
    totalLabel.scope = "row";

    var totalLabelText = document.createElement("span");
    totalLabelText.className = "pokemon-detail__stats-name";
    totalLabelText.textContent = "Total:";

    totalLabel.appendChild(totalLabelText);

    var totalCell = document.createElement("td");
    totalCell.className = "pokemon-detail__stats-total-cell";
    totalCell.textContent = String(statTotal);

    totalRow.appendChild(totalLabel);
    totalRow.appendChild(totalCell);
    tbody.appendChild(totalRow);

    table.appendChild(thead);
    table.appendChild(tbody);
    tableWrap.appendChild(table);

    section.appendChild(title);
    section.appendChild(tableWrap);

    var defensiveChart = buildDefensiveChart(entry);
    if (defensiveChart) {
      section.appendChild(defensiveChart);
    }

    return section;
  }

  function calculateDefensiveMultiplier(defendingTypes, attackingTypeId) {
    return defendingTypes.reduce(function (multiplier, defendingTypeId) {
      if (multiplier === 0) return 0;
      var defendingType = getTypeData(defendingTypeId);
      if (!defendingType) return multiplier;
      if ((defendingType.immunities || []).indexOf(attackingTypeId) !== -1) {
        return 0;
      }
      if ((defendingType.weaknesses || []).indexOf(attackingTypeId) !== -1) {
        return multiplier * 2;
      }
      if ((defendingType.resistances || []).indexOf(attackingTypeId) !== -1) {
        return multiplier * 0.5;
      }
      return multiplier;
    }, 1);
  }

  function getDefensiveChartAbilityOptions(entry) {
    var seen = new Set();
    var options = [{
      abilityId: null,
      label: "Base",
      description: "Type and egg group matchups only."
    }];

    parseIdList(entry.fields && entry.fields.Abilities)
      .concat(parseIdList(entry.fields && entry.fields.HiddenAbilities))
      .concat(parseIdList(entry.fields && entry.fields.Innates))
      .forEach(function (abilityId) {
        var normalizedId = String(abilityId || "").trim().toUpperCase();
        if (!normalizedId || seen.has(normalizedId)) return;
        if (!ABILITY_DEFENSIVE_MODIFIERS[normalizedId]) return;
        seen.add(normalizedId);

        var abilityEntry = findAbilityEntry(normalizedId);
        options.push({
          abilityId: normalizedId,
          label: getAbilityDisplayName(normalizedId),
          description: abilityEntry && abilityEntry.fields
            ? abilityEntry.fields.Description || ""
            : ""
        });
      });

    return options;
  }

  function getEggGroupDefensiveAdjustment(eggGroups, attackingTypeId) {
    var result = {
      multiplier: 1,
      reasons: []
    };

    eggGroups.forEach(function (eggGroup) {
      var modifiers = EGG_GROUP_DEFENSIVE_MODIFIERS[normalizeEggGroupKey(eggGroup)] || [];
      modifiers.forEach(function (modifier) {
        if (modifier.attackingTypeId !== attackingTypeId) return;
        result.reasons.push(getEggGroupDisplayName(eggGroup));
        if (modifier.immunity) {
          result.multiplier = 0;
          return;
        }
        result.multiplier *= modifier.multiplier;
      });
    });

    return result;
  }

  function getAbilityDefensiveAdjustment(abilityId, attackingTypeId) {
    if (!abilityId) {
      return {
        multiplier: 1,
        reasons: []
      };
    }

    var modifier = ABILITY_DEFENSIVE_MODIFIERS[String(abilityId || "").trim().toUpperCase()];
    if (!modifier || modifier.attackingTypeId !== attackingTypeId) {
      return {
        multiplier: 1,
        reasons: []
      };
    }

    return {
      multiplier: modifier.immunity ? 0 : (modifier.multiplier || 1),
      reasons: [getAbilityDisplayName(abilityId)]
    };
  }

  function calculateDisplayedDefensiveMatchup(entry, attackingTypeId, abilityId) {
    var defendingTypes = formatTypes(entry.fields && entry.fields.Types);
    var baseMultiplier = calculateDefensiveMultiplier(defendingTypes, attackingTypeId);
    if (baseMultiplier === 0) {
      return {
        multiplier: 0,
        reasons: []
      };
    }

    var eggGroupAdjustment = getEggGroupDefensiveAdjustment(
      getEggGroupList(entry),
      attackingTypeId
    );

    if (eggGroupAdjustment.multiplier === 0) {
      return {
        multiplier: 0,
        reasons: eggGroupAdjustment.reasons
      };
    }

    var abilityAdjustment = getAbilityDefensiveAdjustment(abilityId, attackingTypeId);
    if (abilityAdjustment.multiplier === 0) {
      return {
        multiplier: 0,
        reasons: eggGroupAdjustment.reasons.concat(abilityAdjustment.reasons)
      };
    }

    return {
      multiplier: baseMultiplier * eggGroupAdjustment.multiplier * abilityAdjustment.multiplier,
      reasons: eggGroupAdjustment.reasons.concat(abilityAdjustment.reasons)
    };
  }

  function getGreatestCommonDivisor(left, right) {
    var a = Math.abs(Number(left) || 0);
    var b = Math.abs(Number(right) || 0);
    while (b !== 0) {
      var remainder = a % b;
      a = b;
      b = remainder;
    }
    return a || 1;
  }

  function getFractionApproximation(value, maxDenominator, tolerance) {
    if (!Number.isFinite(value) || value === 0) return null;
    var limit = Math.max(1, Number(maxDenominator) || 1);
    var allowedError = Number(tolerance) || 0.001;

    for (var denominator = 1; denominator <= limit; denominator += 1) {
      var numerator = Math.round(value * denominator);
      if (numerator === 0) continue;

      var approximation = numerator / denominator;
      if (Math.abs(value - approximation) > allowedError) continue;

      var divisor = getGreatestCommonDivisor(numerator, denominator);
      return {
        numerator: numerator / divisor,
        denominator: denominator / divisor
      };
    }

    return null;
  }

  function formatMultiplierValue(value) {
    if (value === 0) return "0";

    var roundedInteger = Math.round(value);
    if (Math.abs(value - roundedInteger) < 0.001) {
      return String(roundedInteger);
    }

    var fraction = getFractionApproximation(value, 48, 0.0015);
    if (fraction) {
      return fraction.numerator + "/" + fraction.denominator;
    }

    var rounded = Math.round(value * 100) / 100;
    return String(rounded).replace(/\.0+$/, "");
  }

  function isMultiplierValue(value, expected) {
    return Math.abs(value - expected) < 0.001;
  }

  function getDefensiveMultiplierClass(value) {
    if (value === 0) return "pokemon-detail__defense-cell--immune";
    if (value > 1) {
      if (value >= 4 || isMultiplierValue(value, 4)) {
        return "pokemon-detail__defense-cell--weak-strong";
      }
      return "pokemon-detail__defense-cell--weak";
    }
    if (value < 1) {
      if (value <= 0.25 || isMultiplierValue(value, 0.25)) {
        return "pokemon-detail__defense-cell--resist-strong";
      }
      return "pokemon-detail__defense-cell--resist";
    }
    return "pokemon-detail__defense-cell--neutral";
  }

  function buildDefensiveChart(entry) {
    var allTypes = getAllTypes().filter(function (typeEntry) {
      var typeId = String(typeEntry.typeId || "").toUpperCase();
      return typeId !== "STELLAR" && typeId !== "QMARKS";
    });
    if (!formatTypes(entry.fields && entry.fields.Types).length || !allTypes.length) return null;
    var chartAbilityOptions = getDefensiveChartAbilityOptions(entry);

    var wrapper = document.createElement("div");
    wrapper.className = "pokemon-detail__defense-chart";

    var title = document.createElement("h3");
    title.className = "pokemon-detail__defense-title";
    title.textContent = "Defensive Chart";

    var tabs = null;
    var grid = document.createElement("div");
    var activeButton = null;

    if (chartAbilityOptions.length > 1) {
      tabs = document.createElement("div");
      tabs.className = "pokemon-detail__defense-tabs";
      tabs.setAttribute("role", "tablist");
      tabs.setAttribute("aria-label", "Defensive chart ability tabs");
    }

    function renderGrid(activeAbilityId) {
      grid.innerHTML = "";
      grid.className = "pokemon-detail__defense-grid";

      allTypes.forEach(function (attackingType) {
        var matchup = calculateDisplayedDefensiveMatchup(
          entry,
          attackingType.typeId,
          activeAbilityId
        );
        var multiplierText = formatMultiplierValue(matchup.multiplier);
        var reasonText = Array.from(new Set(matchup.reasons));
        var cell = document.createElement("article");
        cell.className =
          "pokemon-detail__defense-cell " + getDefensiveMultiplierClass(matchup.multiplier);
        cell.title = toDisplayName(attackingType.typeId) + ": " + multiplierText;
        if (reasonText.length) {
          cell.title += " (ability/egg groups: " + reasonText.join(", ") + ")";
        }
        cell.setAttribute(
          "aria-label",
          toDisplayName(attackingType.typeId) + " deals " + multiplierText + " damage"
        );
        if (reasonText.length) {
          cell.setAttribute(
            "aria-label",
            toDisplayName(attackingType.typeId) + " deals " + multiplierText +
              " damage after ability or egg group effects from " + reasonText.join(", ")
          );
        }

        var typeIcon = document.createElement("div");
        typeIcon.className = "pokemon-detail__defense-type";
        typeIcon.appendChild(buildLinkedTypeBadge(attackingType.typeId, 1));

        var value = document.createElement("p");
        value.className = "pokemon-detail__defense-value";
        value.textContent = multiplierText;

        cell.appendChild(typeIcon);
        cell.appendChild(value);
        grid.appendChild(cell);
      });
    }

    if (tabs) {
      chartAbilityOptions.forEach(function (option, index) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "pokemon-detail__defense-tab";
        button.textContent = option.label;
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", index === 0 ? "true" : "false");
        if (option.description) {
          button.title = option.description;
        }
        if (index === 0) {
          button.classList.add("is-active");
          activeButton = button;
        }

        button.addEventListener("click", function () {
          if (activeButton) {
            activeButton.classList.remove("is-active");
            activeButton.setAttribute("aria-selected", "false");
          }
          activeButton = button;
          activeButton.classList.add("is-active");
          activeButton.setAttribute("aria-selected", "true");
          renderGrid(option.abilityId);
        });

        tabs.appendChild(button);
      });
    }

    renderGrid(null);

    wrapper.appendChild(title);
    if (tabs) {
      wrapper.appendChild(tabs);
    }
    wrapper.appendChild(grid);
    return wrapper;
  }

  function buildFieldsSection(entry) {
    var section = document.createElement("section");
    section.className = "pokemon-detail__panel pokemon-detail__section";

    var title = document.createElement("h2");
    title.className = "pokemon-detail__section-title";
    title.textContent = "PBS Data";

    var grid = document.createElement("div");
    grid.className = "pokemon-detail__field-grid";

    sortFieldEntries(entry.fields).forEach(function (fieldEntry) {
      var key = fieldEntry[0];
      var value = fieldEntry[1];
      var field = document.createElement("article");
      field.className = "pokemon-detail__field";
      if (FULL_WIDTH_FIELDS[key]) {
        field.classList.add("pokemon-detail__field--full");
      }

      var label = document.createElement("h3");
      label.className = "pokemon-detail__field-label";
      label.textContent = humanizeFieldName(key);

      var detail = document.createElement("p");
      detail.className = "pokemon-detail__field-value";
      detail.textContent = formatFieldValue(value);

      field.appendChild(label);
      field.appendChild(detail);
      grid.appendChild(field);
    });

    section.appendChild(title);
    section.appendChild(grid);
    return section;
  }

  function renderPokemonDetail() {
    var mount = document.getElementById("pokemon-detail-page");
    if (!mount) return;

    var detailTitle = document.getElementById("pokemon-detail-title");
    var detailEyebrow = document.getElementById("pokemon-detail-eyebrow");
    var requestedSpeciesId = getRequestedSpeciesId();

    if (!requestedSpeciesId) {
      mount.replaceChildren(
        buildErrorState("No Pokemon was selected. Add ?speciesId=SPECIES_ID to the URL.")
      );
      return;
    }

    var speciesEntry = findPokemonEntry(requestedSpeciesId);
    if (!speciesEntry) {
      mount.replaceChildren(
        buildErrorState('No Pokemon data was found for "' + requestedSpeciesId + '".')
      );
      if (detailTitle) detailTitle.textContent = "Pokemon Not Found";
      return;
    }

    var currentEntry = buildDisplayEntry(speciesEntry, getRequestedFormIndex()) ||
      buildDisplayEntry(speciesEntry, 0);
    var selectedInnateSet = 1;

    function renderCurrentEntry() {
      var effectiveEntry = applyInnateSetToEntry(currentEntry, selectedInnateSet);
      var fragment = document.createDocumentFragment();
      var dexContext = getDexContext(effectiveEntry);
      applyPokemonColorTheme(effectiveEntry);
      fragment.appendChild(buildHero(effectiveEntry, handleFormChange));

      var abilitiesSection = buildAbilitiesSection(
        effectiveEntry,
        selectedInnateSet,
        handleInnateSetChange
      );
      if (abilitiesSection) {
        fragment.appendChild(abilitiesSection);
      }

      var statsSection = buildStatsSection(effectiveEntry);
      if (statsSection) {
        fragment.appendChild(statsSection);
      }

      fragment.appendChild(buildEvolutionSection(effectiveEntry));

      var eggMovesSection = null;
      var breedDataSection = buildBreedDataSection(effectiveEntry, function () {
        if (eggMovesSection) {
          eggMovesSection.remove();
        }
      }, renderCurrentEntry);
      if (breedDataSection) {
        fragment.appendChild(breedDataSection);
      }

      var movesSection = buildLevelUpMovesSection(effectiveEntry);
      if (movesSection) {
        fragment.appendChild(movesSection);
      }

      var tutorMovesSection = buildMoveIdSection(
        "Tutor Moves",
        sortMoveIdsByName(parseIdList(effectiveEntry.fields && effectiveEntry.fields.TutorMoves))
      );
      if (tutorMovesSection) {
        fragment.appendChild(tutorMovesSection);
      }

      if (breedDataSection) {
        eggMovesSection = buildMoveIdSection(
          "Egg Moves",
          sortMoveIdsByName(parseIdList(effectiveEntry.fields && effectiveEntry.fields.EggMoves))
        );
        if (eggMovesSection) {
          fragment.appendChild(eggMovesSection);
        }
      }

      var sosSection = buildSOSSection(effectiveEntry);
      if (sosSection) {
        fragment.appendChild(sosSection);
      }

      var rivalSpeciesSection = buildRivalSpeciesSection(effectiveEntry);
      if (rivalSpeciesSection) {
        fragment.appendChild(rivalSpeciesSection);
      }

      var wildDropItemsSection = buildWildItemSection(
        "Wild Drop Items",
        "WildDrop",
        effectiveEntry
      );
      if (wildDropItemsSection) {
        fragment.appendChild(wildDropItemsSection);
      }

      var wildHeldItemsSection = buildWildItemSection(
        "Wild Held Items",
        "WildItem",
        effectiveEntry
      );
      if (wildHeldItemsSection) {
        fragment.appendChild(wildHeldItemsSection);
      }

      var interestedTrainersSection = buildInterestedTrainersSection(effectiveEntry);
      if (interestedTrainersSection) {
        fragment.appendChild(interestedTrainersSection);
      }

      fragment.appendChild(buildLocationsSection(effectiveEntry));

      mount.replaceChildren(fragment);
      window.history.replaceState(
        null,
        "",
        buildDetailsUrl(
          speciesEntry.speciesId,
          effectiveEntry.pokedexForm,
          dexContext && dexContext.kind === "regional" ? dexContext.key : null
        )
      );

      if (detailTitle) {
        detailTitle.textContent = effectiveEntry.pokedexForm > 0
          ? speciesEntry.name + " (" + effectiveEntry.formName + ")"
          : speciesEntry.name;
      }
      if (detailEyebrow) {
        var eyebrowText = "Pokemon / " +
          (dexContext ? dexContext.label : "National Dex") +
          " / " +
          (dexContext
            ? formatDexNumber(dexContext.currentNumber, dexContext.kind, dexContext.totalCount)
            : "#" + String(speciesEntry.nationalDex).padStart(4, "0"));
        if (dexContext && dexContext.kind === "regional") {
          eyebrowText += " / National #" + String(speciesEntry.nationalDex).padStart(4, "0");
        }
        if (effectiveEntry.pokedexForm > 0) {
          eyebrowText += " / " + effectiveEntry.formName;
        }
        detailEyebrow.textContent = eyebrowText;
      }
      document.title = (effectiveEntry.pokedexForm > 0
        ? speciesEntry.name + " (" + effectiveEntry.formName + ")"
        : speciesEntry.name) + " | Pokemon | Dragonscale Documentation";
    }

    function handleInnateSetChange(nextSetIndex) {
      var normalizedSet = normalizeInnateSetIndex(nextSetIndex);
      if (normalizedSet === selectedInnateSet) return;
      selectedInnateSet = normalizedSet;
      renderCurrentEntry();
    }

    function handleFormChange(nextFormIndex) {
      var nextEntry = buildDisplayEntry(speciesEntry, nextFormIndex);
      if (!nextEntry) return;
      currentEntry = nextEntry;
      selectedInnateSet = 1;
      renderCurrentEntry();
    }

    renderCurrentEntry();
  }

  document.addEventListener("DOMContentLoaded", renderPokemonDetail);
})();
