(function () {
  var TRAINER_SPRITE_PATH = "../assets/graphics/Trainers/";
  var ITEM_ICON_PATH = "../assets/graphics/Items/";
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];
  var POKEMON_FRONT_SPRITE_PATH = "../assets/graphics/Pokemon/Front/";
  var POKEMON_SHINY_FRONT_SPRITE_PATH = "../assets/graphics/Pokemon/Front shiny/";
  var SITE_OPTIONS_EVENT = "dragonscale:site-options-changed";
  var numberFormatter = new Intl.NumberFormat();
  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });
  var pageConfig = null;
  var state = null;
  var elements = null;
  var cache = {
    trainerClasses: null,
    trainerClassesById: null,
    speciesLookup: null,
    evolutionGraph: null,
    interestSpeciesLookup: null,
    itemLookup: null,
    moveLookup: null,
    abilityLookup: null,
    typeLookup: null
  };
  var idCounter = 0;
  var GENDER_RATIO_OPTIONS = {
    AlwaysMale: [{ value: "male", label: "Male" }],
    AlwaysFemale: [{ value: "female", label: "Female" }],
    Genderless: [{ value: "genderless", label: "Genderless" }],
    FemaleOneEighth: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" }
    ],
    Female25Percent: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" }
    ],
    Female50Percent: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" }
    ],
    Female75Percent: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" }
    ],
    FemaleSevenEighths: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" }
    ]
  };

  var PAGE_CONFIGS = {
    league: {
      pageKey: "league",
      eyebrow: "League Planning",
      intro:
        "League trainers should pull from a curated species pool and scale their active team on initialization instead of relying on a fixed party of six.",
      note:
        "Use this page for leaders, Elite Four members, and champions whose box pool needs to support rematches, counters, and late-game growth.",
      lockoutCopy:
        "Developer mode is off. The public view stays on planning notes only. Turn on Developer Mode from Options to open the league creator.",
      pillars: [
        {
          title: "Class Anchor",
          copy:
            "Start from a leader or champion-facing trainer class so presentation, payout, and battle identity stay aligned with the rest of the site data."
        },
        {
          title: "Rotation Pool",
          copy:
            "PC boxes should hold the core badge team, matchup counters, and rematch upgrades that the game can draw from at initialization."
        },
        {
          title: "Bag Logic",
          copy:
            "League bags are where healing, battle tech, and signature support items live when they should belong to the trainer instead of the active roster."
        }
      ],
      workflow: [
        "All indexed Pokemon species are exposed in the creator.",
        "Active teams should be assembled from the stored boxes when the battle instance initializes.",
        "Long-term growth can come from battle history or time-based evolution rules in-game."
      ],
      preferredTrainerCategoryIds: ["leaders", "elitefour", "classes"],
      defaultBoxes: ["Ace", "Canon", "Other"],
      factionOptions: [
        "Indigo League",
        "Hoenn League",
        "Sinnoh League",
        "Unova League",
        "Kalos League",
        "Alola League",
        "Galar League",
        "Paldea League"
      ]
    },
    rivals: {
      pageKey: "rivals",
      eyebrow: "Rival Planning",
      intro:
        "Rivals should feel adaptive, not static. Their box pool needs room for starter branches, player counters, and comeback options across the whole game.",
      note:
        "Use this page for recurring rivals whose team identity changes with story beats and repeated battles.",
      lockoutCopy:
        "Developer mode is off. Rival creator tools are hidden until you enable Developer Mode in the site options.",
      pillars: [
        {
          title: "Growth Mirror",
          copy:
            "Rival class choice should frame their personality and progression, then the PC boxes define how that progression reacts to the player."
        },
        {
          title: "Adaptive Bench",
          copy:
            "Store starter paths, anti-player answers, and style shifts in separate boxes so the rivalry can evolve without hand-authoring six-slot parties."
        },
        {
          title: "Travel Bag",
          copy:
            "Rival bags should feel personal: a few practical items, selective battle tech, and occasional edge cases that mark turning points in the story."
        }
      ],
      workflow: [
        "Keep the box pool broad enough to support repeated encounters across different game phases.",
        "Use class variants as identity anchors, then let box selection carry the actual battle scaling.",
        "Bag items should reinforce story context rather than replace roster design."
      ],
      preferredTrainerCategoryIds: ["rivals", "protagonists", "classes"],
      defaultBoxes: ["Ace", "Canon", "Other"],
      factionOptions: [
        "Kanto Rivals",
        "Johto Rivals",
        "Hoenn Rivals",
        "Sinnoh Rivals",
        "Unova Rivals",
        "Kalos Rivals",
        "Alola Rivals",
        "Galar Rivals",
        "Paldea Rivals"
      ]
    },
    "battle-facility": {
      pageKey: "battle-facility",
      eyebrow: "Facility Planning",
      intro:
        "Battle facility trainers need deep, replayable pools. Boxes become draft buckets and the bag is where format-specific tech can stay without bloating the active team rules.",
      note:
        "Use this page for repeatable challenge trainers, battle tower sets, and internal competitive test builds.",
      lockoutCopy:
        "Developer mode is off. Facility creator tools stay hidden in the public-safe view until you enable Developer Mode.",
      pillars: [
        {
          title: "Draft Depth",
          copy:
            "Classes establish presentation, while boxes define the larger draft pool that the facility can sample from across streaks and formats."
        },
        {
          title: "Archetype Buckets",
          copy:
            "Separate core archetypes, matchup pivots, and surprise picks into different boxes so the facility stays varied without turning chaotic."
        },
        {
          title: "Tech Inventory",
          copy:
            "The bag can carry battle items and utility pieces that support a format, especially if they should remain tied to the trainer rather than a single party member."
        }
      ],
      workflow: [
        "Favor broad species pools over hand-curated six-mon squads.",
        "Use multiple boxes to separate stable picks from volatile counter-tech.",
        "Keep bag entries intentional so the facility remains legible when sampled repeatedly."
      ],
      preferredTrainerCategoryIds: ["classes", "leaders", "elitefour"],
      defaultBoxes: ["Ace", "Canon", "Other"],
      factionOptions: [
        "Battle Tower",
        "Battle Frontier",
        "Battle Subway",
        "Battle Maison",
        "Battle Tree",
        "Battle Stadium"
      ]
    },
    enemies: {
      pageKey: "enemies",
      eyebrow: "Enemy Planning",
      intro:
        "Enemy trainers work best as faction pools: shared class identity, shared resource pressure, and enough boxed species to scale from grunt battles up through boss fights.",
      note:
        "Use this page for villain factions, dungeon trainers, admins, and bosses that should escalate in-game without hardcoded parties.",
      lockoutCopy:
        "Developer mode is off. Enemy creator tools are hidden until you enable Developer Mode in the site options.",
      pillars: [
        {
          title: "Faction Identity",
          copy:
            "Choose a trainer class that communicates the role first, then let the box pool handle grunt, admin, and boss-level escalation."
        },
        {
          title: "Shared Reserves",
          copy:
            "Boxes can separate common faction species from officer-only upgrades or late-story replacements without duplicating battle data."
        },
        {
          title: "Field Supplies",
          copy:
            "Enemy bags can include stolen medicine, battle items, keys, or narrative loot that belongs on the trainer rather than inside combat AI scripts."
        }
      ],
      workflow: [
        "Keep faction-wide species overlap deliberate so enemy groups feel coherent.",
        "Reserve extra boxes for bosses or late-game escalations.",
        "Bag contents should support the fiction of what the trainer is carrying in the field."
      ],
      preferredTrainerCategoryIds: ["classes", "leaders", "elitefour"],
      defaultBoxes: ["Ace", "Canon", "Faction", "Other"],
      factionOptions: [
        "Team Rocket",
        "Team Aqua",
        "Team Magma",
        "Team Galactic",
        "Team Plasma",
        "Team Flare",
        "Team Skull",
        "Aether Foundation",
        "Team Yell",
        "Team Star"
      ]
    },
    protagonists: {
      pageKey: "protagonists",
      eyebrow: "Protagonist Planning",
      intro:
        "Protagonist data should define what a player-facing trainer class can access over time, not hardcode one canonical party.",
      note:
        "Use this page for player classes, internal test avatars, and champion-state protagonist variants that need scalable box access.",
      lockoutCopy:
        "Developer mode is off. Protagonist creator tools stay hidden until you enable Developer Mode from Options.",
      pillars: [
        {
          title: "Player Identity",
          copy:
            "Trainer class controls presentation and baseline metadata, while the box pool captures what the protagonist can actually field over a long save."
        },
        {
          title: "Catch Rotation",
          copy:
            "Separate story team options, optional catches, and late-game upgrades into boxes so the protagonist can scale without a fixed canonical lineup."
        },
        {
          title: "Travel Inventory",
          copy:
            "Use the bag for the practical items a protagonist would carry between battles instead of forcing every utility choice into active battle slots."
        }
      ],
      workflow: [
        "Favor broad access pools over one definitive story team.",
        "Keep the protagonist bag practical unless a specific build needs battle tech.",
        "Use champion-class variants only when the presentation meaningfully changes."
      ],
      preferredTrainerCategoryIds: ["protagonists", "classes", "elitefour"],
      defaultBoxes: ["Ace", "Canon", "Other"],
      factionOptions: [
        "Kanto Protagonists",
        "Johto Protagonists",
        "Hoenn Protagonists",
        "Sinnoh Protagonists",
        "Unova Protagonists",
        "Kalos Protagonists",
        "Alola Protagonists",
        "Galar Protagonists",
        "Hisui Protagonists",
        "Paldea Protagonists"
      ]
    }
  };

  function nextId(prefix) {
    idCounter += 1;
    return prefix + "-" + String(idCounter);
  }

  function createElement(tagName, className, textContent) {
    var element = document.createElement(tagName);
    if (className) element.className = className;
    if (textContent !== undefined) element.textContent = textContent;
    return element;
  }

  function appendChildren(parent, children) {
    children.forEach(function (child) {
      if (child) parent.appendChild(child);
    });
    return parent;
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/[\[\](){}.,:/]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatIdText(value) {
    return String(value || "")
      .replace(/_/g, " ")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/([A-Za-z])([0-9])/g, "$1 $2")
      .replace(/([0-9])([A-Za-z])/g, "$1 $2")
      .replace(/\bfE\b/g, "fE")
      .replace(/\bmA\b/g, "mA")
      .toLowerCase()
      .replace(/(^|[\s/-])([a-z])/g, function (match, prefix, letter) {
        return prefix + letter.toUpperCase();
      })
      .replace(/\bPokemon\b/g, "Pokemon")
      .trim();
  }

  function slugify(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function getPageOptions() {
    return Object.keys(PAGE_CONFIGS).map(function (pageKey) {
      return {
        pageKey: pageKey,
        label: PAGE_CONFIGS[pageKey].eyebrow.replace(/\s+Planning$/, "")
      };
    });
  }

  function normalizePageKeys(values) {
    var seen = {};
    var pageKeys = [];
    (Array.isArray(values) ? values : []).forEach(function (value) {
      var pageKey = String(value || "").trim().toLowerCase();
      if (!PAGE_CONFIGS[pageKey] || seen[pageKey]) return;
      seen[pageKey] = true;
      pageKeys.push(pageKey);
    });
    return pageKeys;
  }

  function getStatePageKeys() {
    var pageKeys = normalizePageKeys(state && state.pageKeys);
    return pageKeys.length ? pageKeys : [pageConfig.pageKey];
  }

  function asNumber(value, fallback) {
    var number = Number(value);
    if (Number.isFinite(number)) return number;
    return fallback === undefined ? 0 : fallback;
  }

  function formatCount(value, noun) {
    return numberFormatter.format(value) + " " + noun;
  }

  function parseList(value) {
    return String(value || "")
      .split(",")
      .map(function (entry) {
        return entry.trim();
      })
      .filter(Boolean);
  }

  function parseTypes(value) {
    return parseList(value).map(formatIdText);
  }

  function hasFlag(flagsValue, targetFlag) {
    var normalizedTarget = String(targetFlag || "").trim().toUpperCase();
    return parseIdList(flagsValue).indexOf(normalizedTarget) !== -1;
  }

  function parseEvolutionTargets(fields) {
    var rawValue = String(fields && fields.Evolutions || "").trim();
    if (!rawValue || rawValue.toLowerCase() === "none") {
      return [];
    }

    var parts = rawValue.split(",");
    var targets = [];

    for (var index = 0; index < parts.length; index += 3) {
      var speciesId = String(parts[index] || "").trim();
      var method = String(parts[index + 1] || "").trim();
      if (!speciesId || !method || method.toLowerCase() === "none") continue;
      targets.push({
        speciesId: speciesId,
        method: method
      });
    }

    return targets;
  }

  function getTrainerTypes() {
    return window.dragonscaleData &&
      window.dragonscaleData.trainerTypeIndex &&
      Array.isArray(window.dragonscaleData.trainerTypeIndex.trainerTypes)
      ? window.dragonscaleData.trainerTypeIndex.trainerTypes
      : [];
  }

  function getPokemonData() {
    return window.dragonscaleData &&
      window.dragonscaleData.pokemonIndex &&
      Array.isArray(window.dragonscaleData.pokemonIndex.pokemon)
      ? window.dragonscaleData.pokemonIndex.pokemon
      : [];
  }

  function getItemData() {
    return window.dragonscaleData &&
      window.dragonscaleData.itemIndex &&
      Array.isArray(window.dragonscaleData.itemIndex.items)
      ? window.dragonscaleData.itemIndex.items
      : [];
  }

  function getMoveData() {
    return window.dragonscaleData &&
      window.dragonscaleData.moveIndex &&
      Array.isArray(window.dragonscaleData.moveIndex.moves)
      ? window.dragonscaleData.moveIndex.moves
      : [];
  }

  function getAbilityData() {
    return window.dragonscaleData &&
      window.dragonscaleData.abilityIndex &&
      Array.isArray(window.dragonscaleData.abilityIndex.abilities)
      ? window.dragonscaleData.abilityIndex.abilities
      : [];
  }

  function getTypeData() {
    return window.dragonscaleData &&
      window.dragonscaleData.typeIndex &&
      Array.isArray(window.dragonscaleData.typeIndex.types)
      ? window.dragonscaleData.typeIndex.types
      : [];
  }

  function parseIdList(value) {
    return parseList(value).map(function (entry) {
      return String(entry || "").trim().toUpperCase();
    }).filter(Boolean);
  }

  function parseTypeIds(value) {
    return parseIdList(value);
  }

  function normalizeFormIndex(value) {
    var formIndex = Number(value);
    if (!Number.isInteger(formIndex) || formIndex < 0) return 0;
    return formIndex;
  }

  function parseLevelUpMoveIds(value) {
    var parts = parseList(value);
    var moveIds = [];

    for (var index = 1; index < parts.length; index += 2) {
      moveIds.push(parts[index]);
    }

    return uniqueIds(moveIds);
  }

  function uniqueIds(values) {
    var seen = {};

    return (values || []).map(function (value) {
      return String(value || "").trim().toUpperCase();
    }).filter(function (value) {
      if (!value || seen[value]) return false;
      seen[value] = true;
      return true;
    });
  }

  function findBaseForm(entry) {
    var forms = Array.isArray(entry && entry.forms) ? entry.forms : [];

    return forms.find(function (form) {
      return asNumber(form && form.rawFormIndex) === 0;
    }) || null;
  }

  function findGmaxForm(entry) {
    var forms = Array.isArray(entry && entry.forms) ? entry.forms : [];

    return forms.find(function (form) {
      return isGmaxForm(form);
    }) || null;
  }

  function isGmaxForm(form) {
    var fields = form && form.fields ? form.fields : {};
    var formName = String(form && form.formName || "").trim();
    return /^Gigantamax\b/i.test(formName) || !!fields.GmaxMove;
  }

  function getPreferredPokemonFields(entry) {
    var baseForm = findBaseForm(entry);

    if (baseForm && baseForm.fields) return baseForm.fields;
    return entry && entry.fields ? entry.fields : {};
  }

  function buildPokemonFormLabel(form) {
    if (!form) return "Base";

    var explicitFormName = String(form.formName || "").trim();
    var fieldFormName = String(form.fields && form.fields.FormName || "").trim();
    var rawFormIndex = normalizeFormIndex(form.rawFormIndex);

    if (explicitFormName && explicitFormName !== "Base") return explicitFormName;
    if (fieldFormName && fieldFormName !== "Base") return fieldFormName;
    if (rawFormIndex <= 0) return "Base";
    return "Form " + String(rawFormIndex);
  }

  function getFormSpriteId(speciesId, rawFormIndex) {
    var normalizedForm = normalizeFormIndex(rawFormIndex);
    if (normalizedForm <= 0) return String(speciesId || "");
    return String(speciesId || "") + "_" + String(normalizedForm);
  }

  function normalizePokemonGender(value) {
    return String(value || "").trim().toLowerCase();
  }

  function normalizePokemonSpriteGender(value) {
    return normalizePokemonGender(value) === "female" ? "female" : "base";
  }

  function getPokemonGenderOptions(genderRatioValue) {
    var ratioKey = String(genderRatioValue || "").trim();
    return (GENDER_RATIO_OPTIONS[ratioKey] || GENDER_RATIO_OPTIONS.Female50Percent).map(function (entry) {
      return {
        value: entry.value,
        label: entry.label
      };
    });
  }

  function buildPokemonSpriteUrl(speciesId, rawFormIndex, isShiny, gender, isShadow) {
    var spriteId = getFormSpriteId(speciesId, rawFormIndex);
    if (normalizePokemonSpriteGender(gender) === "female") {
      spriteId += "_female";
    }
    if (isShadow) {
      spriteId += "_shadow";
    }
    return (
      (isShiny ? POKEMON_SHINY_FRONT_SPRITE_PATH : POKEMON_FRONT_SPRITE_PATH) +
      spriteId +
      ".png"
    );
  }

  function buildPokemonSpriteCandidates(speciesId, rawFormIndex, requestedShiny, gender, requestedShadow) {
    var candidates = [];
    var genderCandidates = normalizePokemonSpriteGender(gender) === "female"
      ? ["female", "base"]
      : ["base"];
    var shinyCandidates = requestedShiny ? [true, false] : [false];

    shinyCandidates.forEach(function (isShiny) {
      genderCandidates.forEach(function (candidateGender) {
        if (requestedShadow) {
          [
            { useShadowAsset: true, shadowTint: false },
            { useShadowAsset: false, shadowTint: true }
          ].forEach(function (variant) {
            var shadowPath = buildPokemonSpriteUrl(
              speciesId,
              rawFormIndex,
              isShiny,
              candidateGender,
              variant.useShadowAsset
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

        var path = buildPokemonSpriteUrl(
          speciesId,
          rawFormIndex,
          isShiny,
          candidateGender,
          false
        );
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

  function buildChoiceLabel(name, id) {
    return String(name || formatIdText(id)) + " [" + String(id || "") + "]";
  }

  function getAbilityEntry(abilityId) {
    buildLookup();
    return cache.abilityLookup.byId[String(abilityId || "").trim().toUpperCase()] || null;
  }

  function getAbilityLabel(abilityId) {
    var entry = getAbilityEntry(abilityId);
    return buildChoiceLabel(entry && entry.name, abilityId);
  }

  function getMoveEntry(moveId) {
    buildLookup();
    return cache.moveLookup.byId[String(moveId || "").trim().toUpperCase()] || null;
  }

  function getMoveLabel(moveId) {
    var entry = getMoveEntry(moveId);
    return buildChoiceLabel(entry && entry.name, moveId);
  }

  function getTypeEntry(typeId) {
    buildLookup();
    return cache.typeLookup.byId[String(typeId || "").trim().toUpperCase()] || null;
  }

  function getTypeLabel(typeId) {
    var entry = getTypeEntry(typeId);
    return entry ? entry.name : formatIdText(typeId);
  }

  function getTypeSheetColumn(typeCount) {
    if (typeCount <= 2) return TYPE_SHEET_COLUMNS[0];
    if (typeCount <= 4) return TYPE_SHEET_COLUMNS[1];
    return TYPE_SHEET_COLUMNS[2];
  }

  function buildTypeBadge(typeId, typeCount) {
    var entry = getTypeEntry(typeId);
    if (entry && Number.isInteger(entry.iconPosition)) {
      var sprite = createElement("span", "type-sprite");
      var column = getTypeSheetColumn(typeCount || 1);
      sprite.setAttribute("role", "img");
      sprite.setAttribute("aria-label", getTypeLabel(typeId) + " type");
      sprite.style.width = column.width + "px";
      sprite.style.height = TYPE_SHEET_ROW_HEIGHT + "px";
      sprite.style.backgroundImage = "url('" + TYPE_SHEET_PATH + "')";
      sprite.style.backgroundPosition =
        "-" + column.x + "px -" + (entry.iconPosition * TYPE_SHEET_ROW_HEIGHT) + "px";
      return sprite;
    }

    return createElement("span", "type-badge", getTypeLabel(typeId));
  }

  function buildTrainerClassLabel(entry) {
    if (entry && entry.isNamedVariant) {
      return (entry.familyDisplayName || entry.className || formatIdText(entry.familyId)) +
        " - " + (entry.displayName || entry.variantName || formatIdText(entry.trainerTypeId));
    }

    return entry && (entry.className || entry.displayName) || formatIdText(entry && entry.trainerTypeId);
  }

  function buildTrainerSpriteUrl(spriteFile) {
    if (!spriteFile) return "";
    return TRAINER_SPRITE_PATH + encodeURIComponent(String(spriteFile));
  }

  function buildItemIconUrl(itemId) {
    if (!itemId) return "";
    return ITEM_ICON_PATH + encodeURIComponent(String(itemId).trim().toUpperCase()) + ".png";
  }

  function addLookupAlias(map, key, entry) {
    var normalized = normalizeText(key);
    if (!normalized || map[normalized]) return;
    map[normalized] = entry;
  }

  function getTrainerClassEntries() {
    if (cache.trainerClasses && cache.trainerClassesById) {
      return cache.trainerClasses;
    }

    var byId = {};
    var entries = getTrainerTypes()
      .map(function (entry) {
        var normalizedEntry = {
          trainerTypeId: entry.trainerTypeId,
          label: buildTrainerClassLabel(entry),
          categoryId: entry.categoryId,
          categoryLabel: entry.categoryLabel || formatIdText(entry.categoryId),
          className: entry.className || formatIdText(entry.trainerTypeId),
          displayName: entry.displayName || formatIdText(entry.trainerTypeId),
          familyDisplayName: entry.familyDisplayName || entry.className || formatIdText(entry.familyId),
          spriteFile: entry.spriteFile || entry.familySpriteFile || null,
          usage: entry.usage || {
            trainerCount: 0,
            pokemonCounts: []
          },
          meta: entry.meta || {},
          raw: entry
        };

        byId[normalizedEntry.trainerTypeId] = normalizedEntry;
        byId[String(normalizedEntry.trainerTypeId || "").toUpperCase()] = normalizedEntry;
        return normalizedEntry;
      });

    cache.trainerClasses = entries;
    cache.trainerClassesById = byId;
    return entries;
  }

  function getTrainerClassById(trainerTypeId) {
    getTrainerClassEntries();
    var normalizedId = String(trainerTypeId || "").trim();
    return cache.trainerClassesById[normalizedId] ||
      cache.trainerClassesById[normalizedId.toUpperCase()] ||
      null;
  }

  function getTrainerPreferredPokemonGender() {
    var trainerClass = getTrainerClassById(state && state.trainerTypeId);
    var gender = normalizePokemonGender(trainerClass && trainerClass.meta && trainerClass.meta.gender);
    return gender === "male" || gender === "female" ? gender : "";
  }

  function getPreferredGenderOption(config) {
    var preferredGender = getTrainerPreferredPokemonGender();
    if (!preferredGender || !config || !Array.isArray(config.genderOptions)) return "";
    return config.genderOptions.some(function (option) {
      return option.value === preferredGender;
    })
      ? preferredGender
      : "";
  }

  function getOrderedTrainerClassEntries() {
    var preferredOrder = {};
    var entries = getTrainerClassEntries().slice();

    (pageConfig.preferredTrainerCategoryIds || []).forEach(function (categoryId, index) {
      preferredOrder[categoryId] = index;
    });

    entries.sort(function (left, right) {
      var leftRank = preferredOrder[left.categoryId];
      var rightRank = preferredOrder[right.categoryId];
      var normalizedLeftRank = leftRank === undefined ? 999 : leftRank;
      var normalizedRightRank = rightRank === undefined ? 999 : rightRank;

      return (normalizedLeftRank - normalizedRightRank) ||
        collator.compare(left.categoryLabel, right.categoryLabel) ||
        collator.compare(left.label, right.label) ||
        collator.compare(left.trainerTypeId, right.trainerTypeId);
    });

    return entries;
  }

  function buildAbilityOptionsFromFields(fields, abilityById) {
    var abilityNameLookup = abilityById || (cache.abilityLookup && cache.abilityLookup.byId) || {};
    var baseAbilityIds = uniqueIds(parseIdList(fields && fields.Abilities));
    var hiddenAbilityIds = uniqueIds(parseIdList(fields && fields.HiddenAbilities));
    var options = [];

    baseAbilityIds.forEach(function (abilityId) {
      options.push({
        abilityId: abilityId,
        label: buildChoiceLabel(
          abilityNameLookup[abilityId] ? abilityNameLookup[abilityId].name : formatIdText(abilityId),
          abilityId
        ),
        group: "Base"
      });
    });

    hiddenAbilityIds.forEach(function (abilityId) {
      if (options.some(function (entry) { return entry.abilityId === abilityId; })) return;
      options.push({
        abilityId: abilityId,
        label: buildChoiceLabel(
          abilityNameLookup[abilityId] ? abilityNameLookup[abilityId].name : formatIdText(abilityId),
          abilityId
        ),
        group: "Hidden"
      });
    });

    return options;
  }

  function buildMoveOptionsFromFields(speciesEntry, baseFields, formFields, moveById) {
    var moveIds = uniqueIds(
      parseLevelUpMoveIds(speciesEntry && speciesEntry.fields && speciesEntry.fields.Moves)
        .concat(parseIdList(speciesEntry && speciesEntry.fields && speciesEntry.fields.TutorMoves))
        .concat(parseIdList(speciesEntry && speciesEntry.fields && speciesEntry.fields.EggMoves))
        .concat(parseLevelUpMoveIds(baseFields && baseFields.Moves))
        .concat(parseIdList(baseFields && baseFields.TutorMoves))
        .concat(parseIdList(baseFields && baseFields.EggMoves))
        .concat(parseLevelUpMoveIds(formFields && formFields.Moves))
        .concat(parseIdList(formFields && formFields.TutorMoves))
        .concat(parseIdList(formFields && formFields.EggMoves))
    );
    var moveOptionMap = {};
    var moveOptions = moveIds
      .map(function (moveId) {
        var moveEntry = moveById[moveId];
        return {
          moveId: moveId,
          label: moveEntry ? moveEntry.label : buildChoiceLabel(formatIdText(moveId), moveId),
          name: moveEntry ? moveEntry.name : formatIdText(moveId),
          type: moveEntry ? moveEntry.type : null,
          category: moveEntry ? moveEntry.category : null
        };
      })
      .sort(function (left, right) {
        return collator.compare(left.name, right.name) ||
          collator.compare(left.moveId, right.moveId);
      });

    moveOptions.forEach(function (option) {
      moveOptionMap[option.moveId] = option;
    });

    return {
      options: moveOptions,
      optionMap: moveOptionMap
    };
  }

  function buildLookup() {
    if (
      cache.speciesLookup &&
      cache.interestSpeciesLookup &&
      cache.itemLookup &&
      cache.moveLookup &&
      cache.abilityLookup &&
      cache.typeLookup
    ) {
      return;
    }

    var typeById = {};
    var typeEntries = getTypeData()
      .map(function (type) {
        var typeId = String(type.typeId || "").trim().toUpperCase();
        var normalizedType = {
          typeId: typeId,
          name: type.name || formatIdText(typeId),
          label: buildChoiceLabel(type.name || formatIdText(typeId), typeId),
          iconPosition: asNumber(type.iconPosition, null),
          raw: type
        };
        typeById[typeId] = normalizedType;
        return normalizedType;
      })
      .sort(function (left, right) {
        return collator.compare(left.name, right.name) ||
          collator.compare(left.typeId, right.typeId);
      });

    var moveById = {};
    var moveAliases = {};
    var moveEntries = getMoveData()
      .map(function (move) {
        var normalizedMove = {
          moveId: String(move.moveId || "").trim().toUpperCase(),
          name: move.name || formatIdText(move.moveId),
          label: buildChoiceLabel(move.name || formatIdText(move.moveId), move.moveId),
          type: move.type || null,
          category: move.category || null,
          raw: move
        };

        moveById[normalizedMove.moveId] = normalizedMove;
        addLookupAlias(moveAliases, normalizedMove.moveId, normalizedMove);
        addLookupAlias(moveAliases, normalizedMove.name, normalizedMove);
        addLookupAlias(moveAliases, normalizedMove.label, normalizedMove);
        return normalizedMove;
      })
      .sort(function (left, right) {
        return collator.compare(left.name, right.name) ||
          collator.compare(left.moveId, right.moveId);
      });

    var abilityById = {};
    getAbilityData().forEach(function (ability) {
      var abilityId = String(ability.abilityId || "").trim().toUpperCase();
      if (!abilityId) return;
      abilityById[abilityId] = {
        abilityId: abilityId,
        name: ability.name || formatIdText(ability.abilityId),
        raw: ability
      };
    });

    var speciesAliases = {};
    var interestSpeciesAliases = {};
    var speciesEntries = getPokemonData()
      .map(function (entry) {
        var forms = Array.isArray(entry.forms) && entry.forms.length
          ? entry.forms.slice().sort(function (left, right) {
              var leftPokedexForm = normalizeFormIndex(left && left.pokedexForm);
              var rightPokedexForm = normalizeFormIndex(right && right.pokedexForm);
              if (leftPokedexForm !== rightPokedexForm) {
                return leftPokedexForm - rightPokedexForm;
              }
              return normalizeFormIndex(left && left.rawFormIndex) -
                normalizeFormIndex(right && right.rawFormIndex);
            })
          : [{
              rawFormIndex: 0,
              pokedexForm: 0,
              formName: "Base",
              fields: entry && entry.fields ? entry.fields : {}
            }];
        var baseForm = findBaseForm(entry) || forms[0] || null;
        var baseFields = baseForm && baseForm.fields ? baseForm.fields : getPreferredPokemonFields(entry);
        var baseTypeIds = parseTypeIds(baseFields && baseFields.Types);
        var normalizedForms = forms.map(function (form) {
          var formFields = form && form.fields ? form.fields : {};
          var effectiveFields = {
            Abilities: formFields.Abilities !== undefined ? formFields.Abilities : baseFields.Abilities,
            HiddenAbilities: formFields.HiddenAbilities !== undefined ? formFields.HiddenAbilities : baseFields.HiddenAbilities
          };
          var moveData = buildMoveOptionsFromFields(entry, baseFields, formFields, moveById);
          var typeIds = parseTypeIds(formFields.Types || baseFields.Types);

          return {
            rawFormIndex: normalizeFormIndex(form && form.rawFormIndex),
            pokedexForm: normalizeFormIndex(form && form.pokedexForm),
            formName: buildPokemonFormLabel(form),
            typeIds: typeIds,
            types: typeIds.map(function (typeId) {
              return typeById[typeId] ? typeById[typeId].name : formatIdText(typeId);
            }),
            genderRatio: formFields.GenderRatio || baseFields.GenderRatio || "",
            abilityOptions: buildAbilityOptionsFromFields(effectiveFields, abilityById),
            moveOptions: moveData.options,
            moveOptionMap: moveData.optionMap,
            isGmax: isGmaxForm(form),
            shadowEligible: typeIds.indexOf("SHADOW") === -1 || baseTypeIds.indexOf("SHADOW") === -1
          };
        });
        var formsByRawIndex = {};
        normalizedForms.forEach(function (form) {
          formsByRawIndex[form.rawFormIndex] = form;
        });
        var displayForms = normalizedForms.filter(function (form) {
          return !form.isGmax;
        });
        var defaultForm = formsByRawIndex[0] || displayForms[0] || normalizedForms[0] || null;
        var gmaxForm = normalizedForms.find(function (form) {
          return form.isGmax;
        }) || null;
        var normalizedEntry = {
          speciesId: entry.speciesId,
          name: entry.name || formatIdText(entry.speciesId),
          nationalDex: asNumber(entry.nationalDex),
          types: baseTypeIds.map(function (typeId) {
            return typeById[typeId] ? typeById[typeId].name : formatIdText(typeId);
          }),
          label: buildChoiceLabel(entry.name || formatIdText(entry.speciesId), entry.speciesId),
          raw: entry,
          baseTypeIds: baseTypeIds,
          forms: normalizedForms,
          formsByRawIndex: formsByRawIndex,
          displayForms: displayForms.length ? displayForms : normalizedForms.slice(),
          defaultRawFormIndex: defaultForm ? defaultForm.rawFormIndex : 0,
          gmaxAvailable: !!gmaxForm,
          gmaxFormName: gmaxForm ? gmaxForm.formName : null
        };

        addLookupAlias(speciesAliases, normalizedEntry.label, normalizedEntry);
        addLookupAlias(speciesAliases, normalizedEntry.speciesId, normalizedEntry);
        addLookupAlias(speciesAliases, normalizedEntry.name, normalizedEntry);
        addLookupAlias(
          speciesAliases,
          normalizedEntry.name + " " + normalizedEntry.speciesId,
          normalizedEntry
        );

        return normalizedEntry;
      })
      .sort(function (left, right) {
        var leftDex = left.nationalDex || 99999;
        var rightDex = right.nationalDex || 99999;

        return (leftDex - rightDex) ||
          collator.compare(left.name, right.name) ||
          collator.compare(left.speciesId, right.speciesId);
      });

    var interestSpeciesEntries = getPokemonData()
      .filter(function (entry) {
        var fields = getPreferredPokemonFields(entry);
        return hasFlag(fields && fields.Flags, "LEGENDARY") ||
          hasFlag(fields && fields.Flags, "MYTHICAL");
      })
      .map(function (entry) {
        var fields = getPreferredPokemonFields(entry);
        var isMythical = hasFlag(fields && fields.Flags, "MYTHICAL");
        var normalizedEntry = {
          speciesId: entry.speciesId,
          name: entry.name || formatIdText(entry.speciesId),
          nationalDex: asNumber(entry.nationalDex),
          label: buildChoiceLabel(entry.name || formatIdText(entry.speciesId), entry.speciesId),
          kind: isMythical ? "mythical" : "legendary",
          kindLabel: isMythical ? "Mythical" : "Legendary",
          raw: entry
        };

        addLookupAlias(interestSpeciesAliases, normalizedEntry.label, normalizedEntry);
        addLookupAlias(interestSpeciesAliases, normalizedEntry.speciesId, normalizedEntry);
        addLookupAlias(interestSpeciesAliases, normalizedEntry.name, normalizedEntry);
        addLookupAlias(
          interestSpeciesAliases,
          normalizedEntry.name + " " + normalizedEntry.speciesId,
          normalizedEntry
        );

        return normalizedEntry;
      })
      .sort(function (left, right) {
        var leftDex = left.nationalDex || 99999;
        var rightDex = right.nationalDex || 99999;

        return (leftDex - rightDex) ||
          collator.compare(left.name, right.name) ||
          collator.compare(left.speciesId, right.speciesId);
      });

    var itemAliases = {};
    var itemEntries = getItemData()
      .map(function (item) {
        var normalizedItem = {
          itemId: item.itemId,
          name: item.name || formatIdText(item.itemId),
          label: (item.name || formatIdText(item.itemId)) + " [" + item.itemId + "]",
          categoryKey: item.categoryKey || "",
          categoryLabel: item.meta && item.meta.categoryLabel || formatIdText(item.categoryKey),
          pocketLabel: item.meta && item.meta.pocketLabel || null,
          price: item.price,
          raw: item
        };

        addLookupAlias(itemAliases, normalizedItem.label, normalizedItem);
        addLookupAlias(itemAliases, normalizedItem.itemId, normalizedItem);
        addLookupAlias(itemAliases, normalizedItem.name, normalizedItem);
        addLookupAlias(itemAliases, normalizedItem.name + " " + normalizedItem.itemId, normalizedItem);

        return normalizedItem;
      })
      .sort(function (left, right) {
        return collator.compare(left.name, right.name) ||
          collator.compare(left.itemId, right.itemId);
      });

    cache.speciesLookup = {
      entries: speciesEntries,
      aliases: speciesAliases
    };
    cache.interestSpeciesLookup = {
      entries: interestSpeciesEntries,
      aliases: interestSpeciesAliases
    };
    cache.itemLookup = {
      entries: itemEntries,
      aliases: itemAliases
    };
    cache.moveLookup = {
      entries: moveEntries,
      aliases: moveAliases,
      byId: moveById
    };
    cache.abilityLookup = {
      byId: abilityById
    };
    cache.typeLookup = {
      entries: typeEntries,
      byId: typeById
    };
  }

  function resolveSpecies(value) {
    buildLookup();
    return cache.speciesLookup.aliases[normalizeText(value)] || null;
  }

  function parseEvolutionTargets(rawEvolutions) {
    var parts = String(rawEvolutions || "")
      .split(",")
      .map(function (part) {
        return String(part || "").trim();
      });
    var targets = [];

    for (var i = 0; i < parts.length; i += 3) {
      var speciesId = String(parts[i] || "").trim().toUpperCase();
      if (speciesId && targets.indexOf(speciesId) === -1) {
        targets.push(speciesId);
      }
    }

    return targets;
  }

  function buildEvolutionGraph() {
    buildLookup();
    if (cache.evolutionGraph) return cache.evolutionGraph;

    var speciesById = {};
    var childrenByParent = {};
    var parentsByChild = {};

    cache.speciesLookup.entries.forEach(function (species) {
      speciesById[species.speciesId] = species;
      childrenByParent[species.speciesId] = [];
    });

    cache.speciesLookup.entries.forEach(function (species) {
      var fields = getPreferredPokemonFields(species.raw);
      parseEvolutionTargets(fields && fields.Evolutions).forEach(function (targetId) {
        if (!speciesById[targetId]) return;
        if (childrenByParent[species.speciesId].indexOf(targetId) === -1) {
          childrenByParent[species.speciesId].push(targetId);
        }
        if (!parentsByChild[targetId]) {
          parentsByChild[targetId] = [];
        }
        if (parentsByChild[targetId].indexOf(species.speciesId) === -1) {
          parentsByChild[targetId].push(species.speciesId);
        }
      });
    });

    cache.evolutionGraph = {
      speciesById: speciesById,
      childrenByParent: childrenByParent,
      parentsByChild: parentsByChild
    };
    return cache.evolutionGraph;
  }

  function getEvolutionPathsToRoot(speciesId, graph, seen) {
    var normalizedId = String(speciesId || "").trim().toUpperCase();
    if (!normalizedId || !graph.speciesById[normalizedId]) return [];

    var visited = seen || {};
    if (visited[normalizedId]) return [];
    var nextSeen = Object.assign({}, visited);
    nextSeen[normalizedId] = true;

    var parents = graph.parentsByChild[normalizedId] || [];
    if (!parents.length) {
      return [[normalizedId]];
    }

    var paths = [];
    parents.forEach(function (parentId) {
      getEvolutionPathsToRoot(parentId, graph, nextSeen).forEach(function (path) {
        paths.push(path.concat(normalizedId));
      });
    });
    return paths.length ? paths : [[normalizedId]];
  }

  function collectBranchSpeciesAtDepth(rootId, depth, graph) {
    var queue = [{ speciesId: rootId, depth: 1 }];
    var seen = {};
    var atDepth = [];
    var deepest = [];
    var deepestDepth = 0;

    while (queue.length) {
      var current = queue.shift();
      if (seen[current.speciesId]) continue;
      seen[current.speciesId] = true;

      if (current.depth === depth) {
        atDepth.push(current.speciesId);
      }
      if (current.depth > deepestDepth) {
        deepestDepth = current.depth;
        deepest = [current.speciesId];
      } else if (current.depth === deepestDepth) {
        deepest.push(current.speciesId);
      }

      (graph.childrenByParent[current.speciesId] || []).forEach(function (childId) {
        queue.push({
          speciesId: childId,
          depth: current.depth + 1
        });
      });
    }

    return atDepth.length ? atDepth : deepest;
  }

  function getBoxedSpeciesIds() {
    var speciesIds = {};

    state.boxes.forEach(function (box) {
      ensureBoxState(box);
      box.pokemon.forEach(function (row) {
        var synced = syncPokemonSlotState(row);
        if (synced.species) {
          speciesIds[synced.species.speciesId] = true;
        }
      });
    });

    return speciesIds;
  }

  function getSplitEvolutionCandidates(speciesId) {
    var graph = buildEvolutionGraph();
    var normalizedId = String(speciesId || "").trim().toUpperCase();
    var paths = getEvolutionPathsToRoot(normalizedId, graph);
    var boxedSpeciesIds = getBoxedSpeciesIds();
    var candidateIds = {};
    var candidates = [];

    paths.forEach(function (path) {
      for (var i = path.length - 2; i >= 0; i -= 1) {
        var splitParentId = path[i];
        var splitChildren = graph.childrenByParent[splitParentId] || [];
        if (splitChildren.length < 2) continue;

        var selectedBranchId = path[i + 1];
        var targetDepth = path.length - i - 1;
        splitChildren.forEach(function (branchId) {
          if (branchId === selectedBranchId) return;
          collectBranchSpeciesAtDepth(branchId, targetDepth, graph).forEach(function (candidateId) {
            if (candidateId === normalizedId || boxedSpeciesIds[candidateId] || candidateIds[candidateId]) {
              return;
            }
            var species = graph.speciesById[candidateId];
            if (!species) return;
            candidateIds[candidateId] = true;
            candidates.push(species);
          });
        });
        break;
      }
    });

    return candidates.sort(function (left, right) {
      var leftDex = left.nationalDex || 99999;
      var rightDex = right.nationalDex || 99999;

      return (leftDex - rightDex) ||
        collator.compare(left.name, right.name) ||
        collator.compare(left.speciesId, right.speciesId);
    });
  }

  function isEmptyPokemonSlot(row) {
    ensurePokemonSlotState(row);
    return !String(row.value || "").trim() && !row.selectedSpeciesId;
  }

  function findOrCreateOtherBox() {
    var otherBox = state.boxes.find(function (box) {
      ensureBoxState(box);
      return String(box.name || "").trim().toLowerCase() === "other";
    });

    if (!otherBox) {
      otherBox = createBox("Other");
      otherBox.pokemon = [];
      state.boxes.push(otherBox);
    }

    ensureBoxState(otherBox);
    otherBox.pokemon = otherBox.pokemon.filter(function (row) {
      return !isEmptyPokemonSlot(row);
    });
    return otherBox;
  }

  function addSplitEvolutionsToOther(candidates) {
    if (!Array.isArray(candidates) || !candidates.length) return;

    var otherBox = findOrCreateOtherBox();
    candidates.forEach(function (species) {
      var slot = createPokemonSlot(species.label);
      slot.selectedSpeciesId = species.speciesId;
      slot.isCollapsed = true;
      syncPokemonSlotState(slot);
      otherBox.pokemon.push(slot);
    });
    renderBoxes();
    renderOutput();
  }

  function canBoxOfferSplitEvolutions(box) {
    var boxName = String(box && box.name || "").trim().toLowerCase();
    return boxName === "ace" || boxName === "canon";
  }

  function resolveInterestSpecies(value) {
    buildLookup();
    return cache.interestSpeciesLookup.aliases[normalizeText(value)] || null;
  }

  function resolveItem(value) {
    buildLookup();
    return cache.itemLookup.aliases[normalizeText(value)] || null;
  }

  function resolveMove(value) {
    buildLookup();
    return cache.moveLookup.aliases[normalizeText(value)] || null;
  }

  function getPokemonConfig(speciesEntry, row) {
    if (!speciesEntry) return null;

    var selectedRow = row || {};
    var requestedFormIndex = normalizeFormIndex(selectedRow.rawFormIndex);
    var activeForm = speciesEntry.formsByRawIndex[requestedFormIndex] ||
      speciesEntry.formsByRawIndex[speciesEntry.defaultRawFormIndex] ||
      speciesEntry.displayForms[0] ||
      speciesEntry.forms[0] ||
      null;
    if (!activeForm) return null;

    var requestedShadow = selectedRow.isShadow === true && activeForm.shadowEligible;
    var activeTypeIds = activeForm.typeIds.slice();
    if (requestedShadow && activeTypeIds.indexOf("SHADOW") === -1) {
      activeTypeIds.push("SHADOW");
    }

    return {
      speciesId: speciesEntry.speciesId,
      name: speciesEntry.name,
      nationalDex: speciesEntry.nationalDex,
      label: speciesEntry.label,
      spriteCandidates: buildPokemonSpriteCandidates(
        speciesEntry.speciesId,
        activeForm.rawFormIndex,
        selectedRow.isShiny === true,
        selectedRow.gender,
        requestedShadow
      ),
      spriteRawFormIndex: activeForm.rawFormIndex,
      formName: activeForm.formName || "Base",
      rawFormIndex: activeForm.rawFormIndex,
      types: activeTypeIds.map(getTypeLabel),
      typeIds: activeTypeIds,
      baseTypes: activeForm.types.slice(),
      baseTypeIds: activeForm.typeIds.slice(),
      abilityOptions: activeForm.abilityOptions.slice(),
      moveOptions: activeForm.moveOptions.slice(),
      moveOptionMap: activeForm.moveOptionMap,
      genderOptions: getPokemonGenderOptions(activeForm.genderRatio),
      shadowEligible: activeForm.shadowEligible,
      gmaxAvailable: speciesEntry.gmaxAvailable,
      gmaxFormName: speciesEntry.gmaxFormName,
      formOptions: speciesEntry.displayForms.map(function (form) {
        return {
          rawFormIndex: form.rawFormIndex,
          label: form.formName
        };
      })
    };
  }

  function createPokemonSlot(initialValue) {
    return {
      id: nextId("pokemon"),
      value: initialValue || "",
      selectedSpeciesId: "",
      isCollapsed: false,
      rawFormIndex: 0,
      abilityId: "",
      moves: ["", "", "", ""],
      canGmax: false,
      teraTypeId: "",
      gender: "",
      isShiny: false,
      isShadow: false
    };
  }

  function createBagEntry(initialValue, quantity, note) {
    return {
      id: nextId("item"),
      value: initialValue || "",
      quantity: asNumber(quantity, 1) || 1,
      note: note || ""
    };
  }

  function createInterestEntry(initialValue) {
    return {
      id: nextId("interest"),
      value: initialValue || ""
    };
  }

  function createBox(name) {
    return {
      id: nextId("box"),
      name: name || "",
      isCollapsed: false,
      pokemon: [createPokemonSlot("")]
    };
  }

  function buildInitialState() {
    return {
      trainerLabel: "",
      internalKey: "",
      trainerTypeId: "",
      pageKeys: [pageConfig.pageKey],
      factionByPageKey: {},
      notes: "",
      interestedPokemon: [createInterestEntry("")],
      boxes: (pageConfig.defaultBoxes || []).map(function (boxName) {
        return createBox(boxName);
      }),
      bag: [createBagEntry("", 1, "")]
    };
  }

  function getBlueprintLoader() {
    return window.dragonscaleTrainerBlueprintLoader || null;
  }

  function getQuickLoadTrainerEntries() {
    var loader = getBlueprintLoader();
    if (!loader || typeof loader.getAll !== "function") {
      return [];
    }

    return loader.getAll().sort(function (left, right) {
      return collator.compare(getQuickLoadTrainerLabel(left), getQuickLoadTrainerLabel(right));
    });
  }

  function getQuickLoadTrainerLabel(entry) {
    if (!entry) return "";

    var pageKeys = Array.isArray(entry.pageKeys) && entry.pageKeys.length
      ? entry.pageKeys
      : [entry.pageKey];
    var pageLabel = pageKeys
      .map(function (pageKey) {
        return pageKey && PAGE_CONFIGS[pageKey]
          ? PAGE_CONFIGS[pageKey].eyebrow.replace(/\s+Planning$/, "")
          : formatIdText(pageKey || "Trainers");
      })
      .join(", ");
    var classLabel = entry.trainerClass && entry.trainerClass.label
      ? entry.trainerClass.label
      : entry.trainerTypeId;
    var displayName = entry.displayName || entry.trainerLabel || entry.internalKey || classLabel || entry.key;

    return [pageLabel, displayName, classLabel]
      .filter(Boolean)
      .join(" / ");
  }

  function renderQuickLoadOptions() {
    if (!elements.quickLoadSelect) return;

    var entries = getQuickLoadTrainerEntries();
    elements.quickLoadSelect.replaceChildren();

    var placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = entries.length
      ? "Choose a saved trainer..."
      : "No saved trainers found";
    elements.quickLoadSelect.appendChild(placeholder);

    entries.forEach(function (entry) {
      var option = document.createElement("option");
      option.value = entry.key;
      option.textContent = getQuickLoadTrainerLabel(entry);
      elements.quickLoadSelect.appendChild(option);
    });

    elements.quickLoadSelect.disabled = entries.length === 0;
    if (elements.quickLoadButton) {
      elements.quickLoadButton.disabled = entries.length === 0;
    }
  }

  function renderPageAssignments() {
    if (!elements.pageAssignmentList) return;

    var activePageKeys = getStatePageKeys();
    var activeMap = {};
    activePageKeys.forEach(function (pageKey) {
      activeMap[pageKey] = true;
    });

    elements.pageAssignmentList.replaceChildren();
    getPageOptions().forEach(function (pageOption) {
      var row = createElement("div", "trainer-creator__page-assignment-row");
      var toggle = createElement("label", "trainer-creator__page-toggle");
      var checkbox = createElement("input", "trainer-creator__page-toggle-input");
      checkbox.type = "checkbox";
      checkbox.checked = !!activeMap[pageOption.pageKey];
      checkbox.disabled = pageOption.pageKey === pageConfig.pageKey && activePageKeys.length === 1;
      toggle.appendChild(checkbox);
      toggle.appendChild(createElement("span", "trainer-creator__page-toggle-label", pageOption.label));
      row.appendChild(toggle);

      var factionInput = createElement("input", "trainer-creator__input trainer-creator__input--faction");
      factionInput.type = "text";
      factionInput.placeholder = pageOption.label + " faction";
      factionInput.value = state.factionByPageKey[pageOption.pageKey] || "";
      factionInput.disabled = !activeMap[pageOption.pageKey];

      var factionOptions = PAGE_CONFIGS[pageOption.pageKey].factionOptions || [];
      if (factionOptions.length) {
        var listId = "trainer-creator-factions-" + pageOption.pageKey;
        factionInput.setAttribute("list", listId);
        if (!document.getElementById(listId)) {
          var datalist = createElement("datalist");
          datalist.id = listId;
          factionOptions.forEach(function (label) {
            var option = document.createElement("option");
            option.value = label;
            datalist.appendChild(option);
          });
          document.body.appendChild(datalist);
        }
      }

      checkbox.addEventListener("change", function () {
        var nextPageKeys = getStatePageKeys();
        if (checkbox.checked) {
          if (nextPageKeys.indexOf(pageOption.pageKey) === -1) {
            nextPageKeys.push(pageOption.pageKey);
          }
        } else {
          nextPageKeys = nextPageKeys.filter(function (pageKey) {
            return pageKey !== pageOption.pageKey;
          });
          if (!nextPageKeys.length) {
            nextPageKeys = [pageConfig.pageKey];
          }
        }
        state.pageKeys = normalizePageKeys(nextPageKeys);
        renderPageAssignments();
        renderOutput();
      });

      factionInput.addEventListener("input", function () {
        state.factionByPageKey[pageOption.pageKey] = factionInput.value;
        renderOutput();
      });

      row.appendChild(factionInput);
      elements.pageAssignmentList.appendChild(row);
    });
  }

  function renderTrainerClassOptions() {
    var select = elements.classSelect;
    var grouped = {};

    select.replaceChildren();

    var placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a trainer class...";
    select.appendChild(placeholder);

    getOrderedTrainerClassEntries().forEach(function (entry) {
      if (!grouped[entry.categoryLabel]) {
        grouped[entry.categoryLabel] = [];
      }
      grouped[entry.categoryLabel].push(entry);
    });

    Object.keys(grouped).forEach(function (groupLabel) {
      var optgroup = document.createElement("optgroup");
      optgroup.label = groupLabel;

      grouped[groupLabel].forEach(function (entry) {
        var option = document.createElement("option");
        option.value = entry.trainerTypeId;
        option.textContent = entry.label + " (" + entry.trainerTypeId + ")";
        optgroup.appendChild(option);
      });

      select.appendChild(optgroup);
    });

    select.value = state.trainerTypeId || "";
  }

  function buildSummaryCard(label, value, copy) {
    var card = createElement("article", "trainer-creator__summary-card");
    card.appendChild(createElement("p", "trainer-creator__summary-label", label));
    card.appendChild(createElement("p", "trainer-creator__summary-value", value));
    card.appendChild(createElement("p", "trainer-creator__summary-copy", copy));
    return card;
  }

  function buildPublicPanel() {
    var panel = createElement("section", "trainer-creator__panel trainer-creator__panel--public");

    var intro = createElement("div", "trainer-creator__panel-copy");
    intro.appendChild(createElement("p", "trainer-creator__eyebrow", pageConfig.eyebrow));
    intro.appendChild(createElement("h2", "trainer-creator__panel-title", "Planning Frame"));
    intro.appendChild(createElement("p", "trainer-creator__panel-text", pageConfig.intro));
    intro.appendChild(createElement("p", "trainer-creator__panel-note", pageConfig.note));
    panel.appendChild(intro);

    var pillarGrid = createElement("div", "trainer-creator__pillar-grid");
    pageConfig.pillars.forEach(function (pillar) {
      var card = createElement("article", "trainer-creator__pillar-card");
      card.appendChild(createElement("h3", "trainer-creator__pillar-title", pillar.title));
      card.appendChild(createElement("p", "trainer-creator__pillar-copy", pillar.copy));
      pillarGrid.appendChild(card);
    });
    panel.appendChild(pillarGrid);

    var workflow = createElement("div", "trainer-creator__workflow");
    workflow.appendChild(createElement("h3", "trainer-creator__workflow-title", "Creator Rules"));

    var list = createElement("ul", "trainer-creator__workflow-list");
    pageConfig.workflow.forEach(function (item) {
      var entry = createElement("li", "trainer-creator__workflow-item", item);
      list.appendChild(entry);
    });

    workflow.appendChild(list);
    panel.appendChild(workflow);
    return panel;
  }

  function buildLockoutPanel() {
    var panel = createElement("section", "trainer-creator__panel trainer-creator__panel--lockout");
    panel.appendChild(createElement("p", "trainer-creator__eyebrow", "Developer Tools"));
    panel.appendChild(createElement("h2", "trainer-creator__panel-title", "Creator Locked"));
    panel.appendChild(createElement("p", "trainer-creator__panel-text", pageConfig.lockoutCopy));
    panel.appendChild(createElement(
      "p",
      "trainer-creator__panel-note",
      "The creator data stays local to this browser. The public-safe view remains the default."
    ));
    return panel;
  }

  function buildReferencePanel() {
    var panel = createElement("div", "trainer-creator__reference");
    panel.appendChild(createElement("p", "trainer-creator__empty",
      "Choose a trainer class to see its existing metadata and any legacy PBS usage."
    ));
    return panel;
  }

  function buildDeveloperPanel() {
    var shell = createElement("section", "trainer-creator__panel trainer-creator__panel--developer");

    var identity = createElement("div", "trainer-creator__panel-block");
    identity.appendChild(createElement("p", "trainer-creator__eyebrow", "Developer Workbench"));
    identity.appendChild(createElement("h2", "trainer-creator__panel-title", "Trainer Creator"));
    identity.appendChild(createElement(
      "p",
      "trainer-creator__panel-text",
      "Define the trainer class, PC box pool, and carried items. The export stays focused on scalable roster data instead of a fixed party."
    ));

    var identityGrid = createElement("div", "trainer-creator__field-grid");

    var trainerLabelField = createField("Trainer Label", "Optional display label for this draft.");
    elements.trainerLabelInput = createElement("input", "trainer-creator__input");
    elements.trainerLabelInput.type = "text";
    elements.trainerLabelInput.placeholder = "Optional trainer label";
    trainerLabelField.appendChild(elements.trainerLabelInput);

    var internalKeyField = createField("Internal Key", "Optional internal identifier or draft key.");
    elements.internalKeyInput = createElement("input", "trainer-creator__input");
    elements.internalKeyInput.type = "text";
    elements.internalKeyInput.placeholder = "Optional internal key";
    internalKeyField.appendChild(elements.internalKeyInput);

    var classField = createField("Trainer Class", "Choose from the trainer class data already indexed by the site.");
    elements.classSelect = createElement("select", "trainer-creator__select");
    classField.appendChild(elements.classSelect);

    identityGrid.appendChild(trainerLabelField);
    identityGrid.appendChild(internalKeyField);
    identityGrid.appendChild(classField);

    identity.appendChild(identityGrid);

    var placement = createElement("div", "trainer-creator__panel-block trainer-creator__panel-block--compact");
    var placementHeader = createPanelHeader(
      "Pages & Factions",
      "Choose every trainer page this blueprint should appear on, then assign the faction label used for filtering on each page."
    );
    placement.appendChild(placementHeader.element);
    elements.pageAssignmentList = createElement("div", "trainer-creator__page-assignment-list");
    placement.appendChild(elements.pageAssignmentList);
    identity.appendChild(placement);

    var quickLoadGrid = createElement("div", "trainer-creator__field-grid");
    var quickLoadField = createField(
      "Quick Load Trainer",
      "Load a trainer from the exported blueprint data file into this draft."
    );
    elements.quickLoadSelect = createElement("select", "trainer-creator__select");
    quickLoadField.appendChild(elements.quickLoadSelect);
    elements.quickLoadButton = createActionButton("Load Trainer");
    quickLoadGrid.appendChild(quickLoadField);
    quickLoadGrid.appendChild(elements.quickLoadButton);
    identity.appendChild(quickLoadGrid);

    elements.referencePanel = buildReferencePanel();
    identity.appendChild(elements.referencePanel);

    var boxPanel = createElement("div", "trainer-creator__panel-block");
    var boxHeader = createPanelHeader("PC Boxes", "Store every species this trainer can draw from.");
    elements.addBoxButton = createActionButton("Add Box");
    boxHeader.actions.appendChild(elements.addBoxButton);
    boxPanel.appendChild(boxHeader.element);
    elements.boxList = createElement("div", "trainer-creator__stack");
    boxPanel.appendChild(elements.boxList);

    var bagPanel = createElement("div", "trainer-creator__panel-block");
    var bagHeader = createPanelHeader("Bag", "Track any items the trainer should be carrying.");
    elements.addBagButton = createActionButton("Add Item");
    bagHeader.actions.appendChild(elements.addBagButton);
    bagPanel.appendChild(bagHeader.element);
    elements.bagList = createElement("div", "trainer-creator__stack");
    bagPanel.appendChild(elements.bagList);

    var interestPanel = createElement("div", "trainer-creator__panel-block");
    var interestHeader = createPanelHeader(
      "Legendary/Mythical Interests",
      "Select the legendary or mythical Pokemon this trainer is tied to. These entries feed the interested-trainers list on Pokemon detail pages."
    );
    elements.addInterestButton = createActionButton("Add Interest");
    interestHeader.actions.appendChild(elements.addInterestButton);
    interestPanel.appendChild(interestHeader.element);
    elements.interestList = createElement("div", "trainer-creator__stack");
    interestPanel.appendChild(elements.interestList);

    var notesField = createField("Notes", "Optional planning notes for scaling, rematches, or exceptions.");
    elements.notesInput = createElement("textarea", "trainer-creator__textarea");
    elements.notesInput.rows = 4;
    elements.notesInput.placeholder = "Optional design notes...";
    notesField.appendChild(elements.notesInput);

    var outputPanel = createElement("div", "trainer-creator__panel-block");
    var outputHeader = createPanelHeader("Export", "Live JSON snapshot of the current creator state.");
    elements.importButton = createActionButton("Import JSON");
    elements.copyButton = createActionButton("Copy JSON");
    elements.resetButton = createActionButton("Reset Draft");
    outputHeader.actions.appendChild(elements.importButton);
    outputHeader.actions.appendChild(elements.copyButton);
    outputHeader.actions.appendChild(elements.resetButton);
    outputPanel.appendChild(outputHeader.element);

    var importField = createField(
      "Import JSON",
      "Paste a previously exported trainer creator payload to rebuild this draft."
    );
    elements.importInput = createElement(
      "textarea",
      "trainer-creator__textarea trainer-creator__textarea--import"
    );
    elements.importInput.rows = 8;
    elements.importInput.placeholder = "{\n  \"pageKey\": \"league\",\n  \"trainerLabel\": \"...\"\n}";
    importField.appendChild(elements.importInput);
    outputPanel.appendChild(importField);

    elements.copyStatus = createElement("p", "trainer-creator__copy-status");
    outputPanel.appendChild(elements.copyStatus);

    elements.warningList = createElement("ul", "trainer-creator__warning-list");
    outputPanel.appendChild(elements.warningList);

    elements.outputPre = createElement("pre", "trainer-creator__output");
    outputPanel.appendChild(elements.outputPre);

    appendChildren(shell, [
      identity,
      boxPanel,
      bagPanel,
      interestPanel,
      notesField,
      outputPanel
    ]);

    return shell;
  }

  function createField(labelText, hintText) {
    var field = createElement("label", "trainer-creator__field");
    field.appendChild(createElement("span", "trainer-creator__field-label", labelText));
    if (hintText) {
      field.appendChild(createElement("span", "trainer-creator__field-hint", hintText));
    }
    return field;
  }

  function createPanelHeader(title, copy) {
    var wrapper = createElement("div", "trainer-creator__panel-header");
    var copyWrap = createElement("div", "trainer-creator__panel-header-copy");
    copyWrap.appendChild(createElement("h3", "trainer-creator__section-title", title));
    copyWrap.appendChild(createElement("p", "trainer-creator__section-copy", copy));
    var actions = createElement("div", "trainer-creator__actions");
    wrapper.appendChild(copyWrap);
    wrapper.appendChild(actions);
    return {
      element: wrapper,
      actions: actions
    };
  }

  function createActionButton(label) {
    var button = createElement("button", "trainer-creator__button", label);
    button.type = "button";
    return button;
  }

  function buildPage() {
    buildLookup();

    var mount = document.querySelector("[data-trainer-creator-page]");
    if (!mount) return;

    var root = createElement("div", "trainer-creator-page");
    var hero = createElement("section", "trainer-creator__hero");

    var heroCopy = createElement("div", "trainer-creator__hero-copy");
    heroCopy.appendChild(createElement("p", "trainer-creator__eyebrow", pageConfig.eyebrow));
    heroCopy.appendChild(createElement("h2", "trainer-creator__hero-title", "Adaptive Trainer Blueprint"));
    heroCopy.appendChild(createElement("p", "trainer-creator__hero-text", pageConfig.intro));
    heroCopy.appendChild(createElement("p", "trainer-creator__hero-note", pageConfig.note));
    hero.appendChild(heroCopy);

    var summaryGrid = createElement("div", "trainer-creator__summary-grid");
    summaryGrid.appendChild(buildSummaryCard(
      "Trainer Classes",
      formatCount(getTrainerClassEntries().length, "options"),
      "Pulled directly from trainer type data."
    ));
    summaryGrid.appendChild(buildSummaryCard(
      "Pokemon Species",
      formatCount(cache.speciesLookup.entries.length, "choices"),
      "Every indexed species is available in the creator."
    ));
    summaryGrid.appendChild(buildSummaryCard(
      "Bag Items",
      formatCount(cache.itemLookup.entries.length, "entries"),
      "Any indexed item can be carried in the trainer bag."
    ));
    summaryGrid.appendChild(buildSummaryCard(
      "Legendary/Mythical",
      formatCount(cache.interestSpeciesLookup.entries.length, "choices"),
      "These species can be tracked as trainer interests."
    ));

    var developerCard = buildSummaryCard(
      "Developer Mode",
      "Dev Off",
      "Public view hides internal creator tools by default."
    );
    elements = {
      developerSummaryValue: developerCard.querySelector(".trainer-creator__summary-value"),
      developerSummaryCopy: developerCard.querySelector(".trainer-creator__summary-copy")
    };
    summaryGrid.appendChild(developerCard);

    hero.appendChild(summaryGrid);
    root.appendChild(hero);

    var layout = createElement("div", "trainer-creator__layout");
    layout.appendChild(buildPublicPanel());

    var toolColumn = createElement("div", "trainer-creator__tool-column");
    elements.lockoutPanel = buildLockoutPanel();
    elements.developerPanel = buildDeveloperPanel();
    toolColumn.appendChild(elements.lockoutPanel);
    toolColumn.appendChild(elements.developerPanel);
    layout.appendChild(toolColumn);
    root.appendChild(layout);

    mount.replaceChildren(root);

    renderTrainerClassOptions();
    renderQuickLoadOptions();
    renderPageAssignments();
    bindEvents();
    renderReferencePanel();
    renderBoxes();
    renderBag();
    renderInterestedPokemon();
    renderOutput();
    updateDeveloperModeState();
  }

  function bindEvents() {
    elements.trainerLabelInput.addEventListener("input", function () {
      state.trainerLabel = elements.trainerLabelInput.value;
      renderOutput();
    });

    elements.internalKeyInput.addEventListener("input", function () {
      state.internalKey = elements.internalKeyInput.value;
      renderOutput();
    });

    elements.classSelect.addEventListener("change", function () {
      state.trainerTypeId = elements.classSelect.value;
      renderReferencePanel();
      renderOutput();
    });

    elements.notesInput.addEventListener("input", function () {
      state.notes = elements.notesInput.value;
      renderOutput();
    });

    elements.addBoxButton.addEventListener("click", function () {
      state.boxes.push(createBox("Box " + String(state.boxes.length + 1)));
      renderBoxes();
      renderOutput();
    });

    elements.addBagButton.addEventListener("click", function () {
      state.bag.push(createBagEntry("", 1, ""));
      renderBag();
      renderOutput();
    });

    elements.addInterestButton.addEventListener("click", function () {
      state.interestedPokemon.push(createInterestEntry(""));
      renderInterestedPokemon();
      renderOutput();
    });

    elements.quickLoadButton.addEventListener("click", function () {
      try {
        quickLoadSelectedTrainer();
      } catch (error) {
        elements.copyStatus.classList.add("is-error");
        elements.copyStatus.textContent = error && error.message
          ? error.message
          : "Quick load failed.";
      }
    });

    elements.copyButton.addEventListener("click", function () {
      var snapshot = buildSnapshot();
      copyText(JSON.stringify(snapshot.payload, null, 2))
        .then(function () {
          elements.copyStatus.classList.remove("is-error");
          elements.copyStatus.textContent = "JSON copied to the clipboard.";
        })
        .catch(function () {
          elements.copyStatus.classList.add("is-error");
          elements.copyStatus.textContent = "Clipboard copy failed in this browser context.";
        });
    });

    elements.importButton.addEventListener("click", function () {
      try {
        importDraftFromText(elements.importInput.value);
      } catch (error) {
        elements.copyStatus.classList.add("is-error");
        elements.copyStatus.textContent = error && error.message
          ? error.message
          : "Import failed.";
      }
    });

    elements.resetButton.addEventListener("click", function () {
      if (!window.confirm("Reset this trainer creator draft?")) return;

      state = buildInitialState();
      hydrateStaticFields();
      renderTrainerClassOptions();
      renderQuickLoadOptions();
      renderPageAssignments();
      renderReferencePanel();
      renderBoxes();
      renderBag();
      renderInterestedPokemon();
      renderOutput();
      elements.copyStatus.classList.remove("is-error");
      elements.copyStatus.textContent = "Draft reset.";
    });

    window.addEventListener(SITE_OPTIONS_EVENT, updateDeveloperModeState);
  }

  function hydrateStaticFields() {
    elements.trainerLabelInput.value = state.trainerLabel;
    elements.internalKeyInput.value = state.internalKey;
    elements.classSelect.value = state.trainerTypeId;
    elements.notesInput.value = state.notes;
  }

  function renderReferencePanel() {
    var trainerClass = getTrainerClassById(state.trainerTypeId);
    var panel = elements.referencePanel;

    panel.replaceChildren();

    if (!trainerClass) {
      panel.appendChild(createElement(
        "p",
        "trainer-creator__empty",
        "Choose a trainer class to see its existing metadata and any legacy PBS usage."
      ));
      return;
    }

    var header = createElement("div", "trainer-creator__reference-header");
    var copy = createElement("div", "trainer-creator__reference-copy");
    copy.appendChild(createElement("p", "trainer-creator__reference-eyebrow", trainerClass.categoryLabel));
    copy.appendChild(createElement("h3", "trainer-creator__reference-title", trainerClass.label));
    copy.appendChild(createElement("p", "trainer-creator__reference-id", trainerClass.trainerTypeId));
    header.appendChild(copy);

    if (trainerClass.spriteFile) {
      var media = createElement("div", "trainer-creator__reference-media");
      var image = createElement("img", "trainer-creator__reference-image");
      image.src = buildTrainerSpriteUrl(trainerClass.spriteFile);
      image.alt = trainerClass.label;
      image.loading = "lazy";
      image.addEventListener("error", function () {
        media.remove();
      });
      media.appendChild(image);
      header.appendChild(media);
    }

    panel.appendChild(header);

    var facts = createElement("div", "trainer-creator__fact-grid");
    facts.appendChild(buildFactCard("Base Money", trainerClass.meta.baseMoney || "N/A"));
    facts.appendChild(buildFactCard("Gender", trainerClass.meta.gender || "N/A"));
    facts.appendChild(buildFactCard("Legacy Usage", String(asNumber(trainerClass.usage.trainerCount)) + " trainer records"));
    panel.appendChild(facts);

    var usageWrap = createElement("div", "trainer-creator__reference-usage");
    usageWrap.appendChild(createElement(
      "p",
      "trainer-creator__section-copy",
      "Legacy PBS reference: these species appeared on trainer records already tied to this class."
    ));

    var commonList = createElement("div", "trainer-creator__chip-row");
    var commonPokemon = (trainerClass.usage.pokemonCounts || [])
      .slice()
      .sort(function (left, right) {
        return (asNumber(right && right.trainerCount) - asNumber(left && left.trainerCount)) ||
          collator.compare(String(left && left.speciesId || ""), String(right && right.speciesId || ""));
      })
      .slice(0, 8);

    if (!commonPokemon.length) {
      commonList.appendChild(createElement(
        "span",
        "trainer-creator__chip trainer-creator__chip--muted",
        "No legacy team data"
      ));
    } else {
      commonPokemon.forEach(function (pokemon) {
        commonList.appendChild(createElement(
          "span",
          "trainer-creator__chip",
          formatIdText(pokemon.speciesId) + " x" + String(asNumber(pokemon.trainerCount))
        ));
      });
    }

    usageWrap.appendChild(commonList);
    panel.appendChild(usageWrap);
  }

  function buildFactCard(label, value) {
    var card = createElement("div", "trainer-creator__fact-card");
    card.appendChild(createElement("p", "trainer-creator__fact-label", label));
    card.appendChild(createElement("p", "trainer-creator__fact-value", String(value)));
    return card;
  }

  function ensurePokemonSlotState(row) {
    if (!row) return;

    if (!Array.isArray(row.moves)) {
      row.moves = ["", "", "", ""];
    }

    row.moves = row.moves.slice(0, 4);
    while (row.moves.length < 4) {
      row.moves.push("");
    }

    if (typeof row.selectedSpeciesId !== "string") {
      row.selectedSpeciesId = "";
    }

    if (typeof row.abilityId !== "string") {
      row.abilityId = "";
    }

    row.isCollapsed = row.isCollapsed === true;
    row.rawFormIndex = normalizeFormIndex(row.rawFormIndex);
    row.canGmax = row.canGmax === true;

    if (typeof row.teraTypeId !== "string") {
      row.teraTypeId = "";
    }
    row.teraTypeId = String(row.teraTypeId || "").trim().toUpperCase();

    if (typeof row.gender !== "string") {
      row.gender = "";
    }
    row.gender = normalizePokemonGender(row.gender);

    row.isShiny = row.isShiny === true;
    row.isShadow = row.isShadow === true;
  }

  function ensureBoxState(box) {
    if (!box) return;
    if (typeof box.name !== "string") {
      box.name = "";
    }
    if (!Array.isArray(box.pokemon)) {
      box.pokemon = [];
    }
    box.isCollapsed = box.isCollapsed === true;
  }

  function areAllBoxPokemonCollapsed(box) {
    ensureBoxState(box);
    return box.pokemon.length > 0 && box.pokemon.every(function (entry) {
      ensurePokemonSlotState(entry);
      return entry.isCollapsed === true;
    });
  }

  function setBoxPokemonCollapsed(box, isCollapsed) {
    ensureBoxState(box);
    box.pokemon.forEach(function (entry) {
      ensurePokemonSlotState(entry);
      entry.isCollapsed = isCollapsed === true;
    });
    box.isCollapsed = isCollapsed === true;
  }

  function resetPokemonCustomization(row) {
    ensurePokemonSlotState(row);
    row.rawFormIndex = 0;
    row.abilityId = "";
    row.moves = ["", "", "", ""];
    row.canGmax = false;
    row.teraTypeId = "";
    row.gender = "";
    row.isShiny = false;
    row.isShadow = false;
  }

  function syncPokemonSlotState(row) {
    ensurePokemonSlotState(row);

    var species = resolveSpecies(row.value);
    if (!species) {
      row.selectedSpeciesId = "";
      row.rawFormIndex = 0;
      row.abilityId = "";
      row.canGmax = false;
      row.teraTypeId = "";
      row.gender = "";
      row.isShadow = false;
      return {
        species: null,
        config: null
      };
    }

    if (!row.selectedSpeciesId) {
      row.selectedSpeciesId = species.speciesId;
    }

    if (!species.gmaxAvailable) {
      row.canGmax = false;
    }

    if (!species.formsByRawIndex[row.rawFormIndex] ||
      species.formsByRawIndex[row.rawFormIndex].isGmax) {
      row.rawFormIndex = species.defaultRawFormIndex;
    }

    if (row.teraTypeId && !getTypeEntry(row.teraTypeId)) {
      row.teraTypeId = "";
    }

    var config = getPokemonConfig(species, row);
    if (!config) {
      row.rawFormIndex = 0;
      row.abilityId = "";
      row.canGmax = false;
      row.teraTypeId = "";
      row.gender = "";
      row.isShadow = false;
      return {
        species: species,
        config: null
      };
    }

    if (!config.abilityOptions.some(function (option) {
      return option.abilityId === row.abilityId;
    })) {
      row.abilityId = config.abilityOptions[0] ? config.abilityOptions[0].abilityId : "";
    }

    if (!config.genderOptions.some(function (option) {
      return option.value === row.gender;
    })) {
      row.gender = getPreferredGenderOption(config) ||
        (config.genderOptions[0] ? config.genderOptions[0].value : "");
    }

    if (!config.shadowEligible) {
      row.isShadow = false;
    }

    return {
      species: species,
      config: config
    };
  }

  function renderBoxes() {
    elements.boxList.replaceChildren();

    if (!state.boxes.length) {
      elements.boxList.appendChild(createElement(
        "p",
        "trainer-creator__empty",
        "No boxes have been defined yet."
      ));
      return;
    }

    state.boxes.forEach(function (box, boxIndex) {
      elements.boxList.appendChild(buildBoxCard(box, boxIndex));
    });
  }

  function buildBoxCard(box, boxIndex) {
    ensureBoxState(box);
    var boxPokemonCollapsed = areAllBoxPokemonCollapsed(box);

    var card = createElement("article", "trainer-creator__card");
    var header = createElement("div", "trainer-creator__card-header");
    var copy = createElement("div", "trainer-creator__card-copy");
    copy.appendChild(createElement("p", "trainer-creator__card-eyebrow", "PC Box " + String(boxIndex + 1)));

    var titleInput = createElement("input", "trainer-creator__input trainer-creator__input--title");
    titleInput.type = "text";
    titleInput.value = box.name;
    titleInput.placeholder = "Box name";
    titleInput.addEventListener("input", function () {
      box.name = titleInput.value;
      renderOutput();
    });
    copy.appendChild(titleInput);
    header.appendChild(copy);

    var actions = createElement("div", "trainer-creator__actions");
    var collapseButton = createActionButton(boxPokemonCollapsed ? "Expand Box" : "Collapse Box");
    collapseButton.classList.add("trainer-creator__button--ghost");
    collapseButton.addEventListener("click", function () {
      setBoxPokemonCollapsed(box, !boxPokemonCollapsed);
      renderBoxes();
    });
    actions.appendChild(collapseButton);

    var addButton = createActionButton("Add Pokemon");
    addButton.addEventListener("click", function () {
      box.pokemon.push(createPokemonSlot(""));
      renderBoxes();
      renderOutput();
    });
    actions.appendChild(addButton);

    if (state.boxes.length > 1) {
      var removeButton = createActionButton("Remove Box");
      removeButton.classList.add("trainer-creator__button--ghost");
      removeButton.addEventListener("click", function () {
        state.boxes = state.boxes.filter(function (entry) {
          return entry.id !== box.id;
        });
        renderBoxes();
        renderOutput();
      });
      actions.appendChild(removeButton);
    }

    header.appendChild(actions);
    card.appendChild(header);

    var summary = createElement("p", "trainer-creator__card-summary");
    card.appendChild(summary);

    var list = createElement("div", "trainer-creator__pokemon-stack");
    if (!box.pokemon.length) {
      list.appendChild(createElement(
        "p",
        "trainer-creator__empty",
        "No Pokemon added to this box yet."
      ));
    } else {
      box.pokemon.forEach(function (row) {
        list.appendChild(buildPokemonCard(box, row, summary));
      });
    }
    card.appendChild(list);

    updateBoxSummary(box, summary);
    return card;
  }

  function buildPokemonCard(box, row, summaryElement) {
    var synced = syncPokemonSlotState(row);
    var config = synced.config;
    var isCollapsed = row.isCollapsed === true;
    var card = createElement("article", "trainer-creator__pokemon-card");
    card.classList.toggle("is-collapsed", isCollapsed);
    var header = createElement("div", "trainer-creator__pokemon-header");
    var media = createElement("div", "trainer-creator__pokemon-media");

    populatePokemonPreview(media, config, row);
    header.appendChild(media);

    var copy = createElement("div", "trainer-creator__pokemon-copy");
    if (!isCollapsed) {
      copy.appendChild(createElement(
        "h4",
        "trainer-creator__pokemon-title",
        getPokemonCardTitle(config, row)
      ));
    }

    var chipRow = createElement("div", "trainer-creator__pokemon-chip-row");
    if (config) {
      if (!isCollapsed && config.nationalDex) {
        chipRow.appendChild(createElement(
          "span",
          "trainer-creator__chip trainer-creator__chip--pokemon",
          "#" + String(config.nationalDex)
        ));
      }

      if (isCollapsed) {
        config.typeIds.forEach(function (typeId) {
          chipRow.appendChild(buildTypeBadge(typeId, config.typeIds.length));
        });
      } else {
        config.types.forEach(function (typeLabel) {
          chipRow.appendChild(createElement(
            "span",
            "trainer-creator__chip trainer-creator__chip--pokemon",
            typeLabel
          ));
        });

        chipRow.appendChild(createElement(
          "span",
          "trainer-creator__chip trainer-creator__chip--pokemon",
          config.formName || "Base"
        ));

        if (row.teraTypeId) {
          chipRow.appendChild(createElement(
            "span",
            "trainer-creator__chip trainer-creator__chip--pokemon",
            getTypeLabel(row.teraTypeId) + " Tera"
          ));
        }

        if (row.gender) {
          chipRow.appendChild(createElement(
            "span",
            "trainer-creator__chip trainer-creator__chip--pokemon",
            row.gender === "genderless" ? "Genderless" : formatIdText(row.gender)
          ));
        }

        if (row.isShiny) {
          chipRow.appendChild(createElement(
            "span",
            "trainer-creator__chip trainer-creator__chip--pokemon",
            "Shiny"
          ));
        }

        if (row.isShadow && config.shadowEligible) {
          chipRow.appendChild(createElement(
            "span",
            "trainer-creator__chip trainer-creator__chip--pokemon",
            "Shadow"
          ));
        }

        chipRow.appendChild(createElement(
          "span",
          "trainer-creator__chip trainer-creator__chip--pokemon",
          config.gmaxAvailable
            ? (row.canGmax ? "G-Max Enabled" : "G-Max Eligible")
            : "No G-Max"
        ));
      }
    } else if (!isCollapsed) {
      chipRow.appendChild(createElement(
        "span",
        "trainer-creator__chip trainer-creator__chip--muted",
        "No species selected"
      ));
    }
    if (chipRow.childNodes.length) {
      copy.appendChild(chipRow);
    }
    header.appendChild(copy);

    var actions = createElement("div", "trainer-creator__actions");
    var collapseButton = createActionButton(row.isCollapsed ? "Expand" : "Collapse");
    collapseButton.classList.add("trainer-creator__button--ghost");
    collapseButton.addEventListener("click", function () {
      row.isCollapsed = !row.isCollapsed;
      renderBoxes();
    });
    actions.appendChild(collapseButton);

    if (config && canBoxOfferSplitEvolutions(box)) {
      var splitEvolutionCandidates = getSplitEvolutionCandidates(config.speciesId);
      if (splitEvolutionCandidates.length) {
        var splitButton = createActionButton("Add Split Evos");
        splitButton.title = "Add " + splitEvolutionCandidates.map(function (species) {
          return species.name;
        }).join(", ") + " to Other.";
        splitButton.addEventListener("click", function () {
          addSplitEvolutionsToOther(splitEvolutionCandidates);
        });
        actions.appendChild(splitButton);
      }
    }

    var removeButton = createActionButton("Remove");
    removeButton.classList.add("trainer-creator__button--ghost");
    removeButton.addEventListener("click", function () {
      box.pokemon = box.pokemon.filter(function (entry) {
        return entry.id !== row.id;
      });
      renderBoxes();
      renderOutput();
    });
    actions.appendChild(removeButton);
    header.appendChild(actions);
    card.appendChild(header);

    var details = createElement("div", "trainer-creator__pokemon-details");
    details.hidden = row.isCollapsed;

    var speciesField = createField("Pokemon", "All indexed Pokemon species are available in this creator.");
    var speciesInput = createElement("input", "trainer-creator__input");
    speciesInput.type = "search";
    speciesInput.setAttribute("list", "trainer-creator-species-list");
    speciesInput.placeholder = "Search Pokemon species...";
    speciesInput.value = row.value;
    speciesField.appendChild(speciesInput);

    var speciesMeta = createElement("p", "trainer-creator__row-meta");
    speciesField.appendChild(speciesMeta);
    details.appendChild(speciesField);

    var configGrid = createElement("div", "trainer-creator__pokemon-config-grid");

    var formField = createField("Form", "Choose which indexed form this Pokemon should use.");
    var formSelect = createElement("select", "trainer-creator__select");
    formField.appendChild(formSelect);
    configGrid.appendChild(formField);

    var abilityField = createField("Ability", "Choose one of the valid abilities for this species.");
    var abilitySelect = createElement("select", "trainer-creator__select");
    abilityField.appendChild(abilitySelect);
    configGrid.appendChild(abilityField);

    var teraField = createField("Tera Type", "Set the Pokemon's Tera type, or leave it unset.");
    var teraSelect = createElement("select", "trainer-creator__select");
    teraField.appendChild(teraSelect);
    configGrid.appendChild(teraField);

    var genderField = createField("Gender", "Choose a valid gender presentation for this species.");
    var genderSelect = createElement("select", "trainer-creator__select");
    genderField.appendChild(genderSelect);
    configGrid.appendChild(genderField);

    details.appendChild(configGrid);

    var toggleGrid = createElement("div", "trainer-creator__pokemon-toggle-grid");
    var shinyToggleField = buildPokemonToggleField("Shiny", "Shiny Preview");
    var shadowToggleField = buildPokemonToggleField("Shadow", "Shadow Pokemon");
    var gmaxToggleField = buildPokemonToggleField("Gigantamax", "Can Gigantamax");
    toggleGrid.appendChild(shinyToggleField.field);
    toggleGrid.appendChild(shadowToggleField.field);
    toggleGrid.appendChild(gmaxToggleField.field);
    details.appendChild(toggleGrid);

    var movesWrap = createElement("div", "trainer-creator__moves");
    movesWrap.appendChild(createElement("h4", "trainer-creator__section-title", "Moves"));
    var moveGrid = createElement("div", "trainer-creator__move-grid");
    var moveListId = row.id + "-move-list";

    if (config) {
      var datalist = document.createElement("datalist");
      datalist.id = moveListId;
      config.moveOptions.forEach(function (moveOption) {
        var option = document.createElement("option");
        option.value = moveOption.label;
        datalist.appendChild(option);
      });
      movesWrap.appendChild(datalist);
    }

    row.moves.forEach(function (moveValue, moveIndex) {
      moveGrid.appendChild(buildPokemonMoveField(row, moveIndex, config, moveListId));
    });

    movesWrap.appendChild(moveGrid);
    details.appendChild(movesWrap);
    card.appendChild(details);

    speciesInput.addEventListener("input", function () {
      row.value = speciesInput.value;
      updateSpeciesMeta(row, speciesInput, speciesMeta);
      updateBoxSummary(box, summaryElement);
      renderOutput();
    });

    speciesInput.addEventListener("change", function () {
      var match = resolveSpecies(speciesInput.value);
      if (match) {
        if (row.selectedSpeciesId !== match.speciesId) {
          resetPokemonCustomization(row);
        }
        row.value = match.label;
        row.selectedSpeciesId = match.speciesId;
        row.isCollapsed = false;
      } else {
        row.value = speciesInput.value;
        row.selectedSpeciesId = "";
        resetPokemonCustomization(row);
      }
      renderBoxes();
      renderOutput();
    });

    abilitySelect.addEventListener("change", function () {
      row.abilityId = abilitySelect.value;
      renderOutput();
    });

    formSelect.addEventListener("change", function () {
      row.rawFormIndex = normalizeFormIndex(formSelect.value);
      renderBoxes();
      renderOutput();
    });

    teraSelect.addEventListener("change", function () {
      row.teraTypeId = teraSelect.value;
      renderOutput();
    });

    genderSelect.addEventListener("change", function () {
      row.gender = genderSelect.value;
      renderBoxes();
      renderOutput();
    });

    shinyToggleField.checkbox.addEventListener("change", function () {
      row.isShiny = shinyToggleField.checkbox.checked;
      renderBoxes();
      renderOutput();
    });

    shadowToggleField.checkbox.addEventListener("change", function () {
      row.isShadow = shadowToggleField.checkbox.checked;
      renderBoxes();
      renderOutput();
    });

    gmaxToggleField.checkbox.addEventListener("change", function () {
      row.canGmax = gmaxToggleField.checkbox.checked;
      renderBoxes();
      renderOutput();
    });

    populateFormSelect(formSelect, config, row);
    populateAbilitySelect(abilitySelect, config, row);
    populateTeraSelect(teraSelect, config, row);
    populateGenderSelect(genderSelect, config, row);
    configureShinyToggle(shinyToggleField, config, row);
    configureShadowToggle(shadowToggleField, config, row);
    configureGmaxToggle(gmaxToggleField, config, row);
    updateSpeciesMeta(row, speciesInput, speciesMeta, config);
    updateBoxSummary(box, summaryElement);
    return card;
  }

  function getPokemonCardTitle(config, row) {
    if (config) {
      return config.name;
    }

    var rawValue = String(row && row.value || "").trim();
    return rawValue || "Unassigned Pokemon";
  }

  function populatePokemonPreview(media, config, row) {
    if (!config) {
      media.appendChild(createElement(
        "p",
        "trainer-creator__pokemon-fallback",
        "Choose a Pokemon"
      ));
      return;
    }

    var image = createElement("img", "trainer-creator__pokemon-image");
    var fallback = createElement(
      "p",
      "trainer-creator__pokemon-fallback",
      getFormSpriteId(config.speciesId, config.spriteRawFormIndex)
    );
    var spriteCandidates = config.spriteCandidates.slice();
    var spriteCandidateIndex = 0;
    var currentCandidate = null;
    fallback.hidden = true;
    image.loading = "lazy";

    function updateAltText() {
      var bits = [config.name];
      if (config.formName && config.formName !== "Base") {
        bits[0] += " (" + config.formName + ")";
      }
      if (normalizePokemonGender(row.gender) === "female") bits.push("female");
      if (row.isShadow && config.shadowEligible) bits.push("shadow");
      if (currentCandidate && currentCandidate.isShiny) bits.push("shiny");
      image.alt = bits.join(" ");
    }

    function applyCandidate() {
      var candidate = spriteCandidates[spriteCandidateIndex];
      if (!candidate) return;
      currentCandidate = candidate;
      image.classList.toggle("is-shadow-tinted", !!candidate.shadowTint);
      image.hidden = false;
      fallback.hidden = true;
      updateAltText();
      image.src = candidate.path;
    }

    image.addEventListener("error", function () {
      if (spriteCandidateIndex < spriteCandidates.length - 1) {
        spriteCandidateIndex += 1;
        applyCandidate();
        return;
      }
      image.hidden = true;
      fallback.hidden = false;
    });

    applyCandidate();
    media.appendChild(image);
    media.appendChild(fallback);
  }

  function buildPokemonToggleField(labelText, titleText) {
    var field = createField(labelText, null);
    var toggle = createElement("label", "trainer-creator__toggle-card");
    var checkbox = createElement("input", "trainer-creator__toggle-input");
    checkbox.type = "checkbox";
    var copy = createElement("span", "trainer-creator__toggle-copy");
    var title = createElement("span", "trainer-creator__toggle-title", titleText || labelText);
    var note = createElement("span", "trainer-creator__toggle-note");
    copy.appendChild(title);
    copy.appendChild(note);
    toggle.appendChild(checkbox);
    toggle.appendChild(copy);
    field.appendChild(toggle);
    return {
      field: field,
      toggle: toggle,
      checkbox: checkbox,
      note: note
    };
  }

  function populateFormSelect(select, config, row) {
    select.replaceChildren();

    if (!config || !config.formOptions.length) {
      var emptyOption = document.createElement("option");
      emptyOption.value = "0";
      emptyOption.textContent = "Choose a species first...";
      select.appendChild(emptyOption);
      select.disabled = true;
      return;
    }

    select.disabled = false;
    config.formOptions.forEach(function (option) {
      var formOption = document.createElement("option");
      formOption.value = String(option.rawFormIndex);
      formOption.textContent = option.label;
      select.appendChild(formOption);
    });
    select.value = String(config.rawFormIndex);
  }

  function populateAbilitySelect(select, config, row) {
    select.replaceChildren();

    if (!config || !config.abilityOptions.length) {
      var emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "Choose a species first...";
      select.appendChild(emptyOption);
      select.disabled = true;
      return;
    }

    select.disabled = false;

    config.abilityOptions.forEach(function (option) {
      var abilityOption = document.createElement("option");
      abilityOption.value = option.abilityId;
      abilityOption.textContent = option.label + " • " + option.group;
      select.appendChild(abilityOption);
    });

    select.value = row.abilityId;
  }

  function populateTeraSelect(select, config, row) {
    select.replaceChildren();

    if (!config) {
      var emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "Choose a species first...";
      select.appendChild(emptyOption);
      select.disabled = true;
      return;
    }

    var noTeraOption = document.createElement("option");
    noTeraOption.value = "";
    noTeraOption.textContent = "No Tera Type";
    select.appendChild(noTeraOption);

    cache.typeLookup.entries.forEach(function (type) {
      var typeOption = document.createElement("option");
      typeOption.value = type.typeId;
      typeOption.textContent = type.name;
      select.appendChild(typeOption);
    });

    select.disabled = false;
    select.value = row.teraTypeId;
  }

  function populateGenderSelect(select, config, row) {
    select.replaceChildren();

    if (!config || !config.genderOptions.length) {
      var emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "Choose a species first...";
      select.appendChild(emptyOption);
      select.disabled = true;
      return;
    }

    config.genderOptions.forEach(function (option) {
      var genderOption = document.createElement("option");
      genderOption.value = option.value;
      genderOption.textContent = option.label;
      select.appendChild(genderOption);
    });
    select.disabled = false;
    select.value = row.gender;
  }

  function setToggleAvailability(toggleField, enabled, checked, noteText) {
    toggleField.checkbox.disabled = !enabled;
    toggleField.checkbox.checked = enabled ? checked : false;
    toggleField.note.textContent = noteText;
    toggleField.toggle.classList.toggle("is-disabled", !enabled);
  }

  function configureShinyToggle(toggleField, config, row) {
    if (!config) {
      setToggleAvailability(toggleField, false, false, "Choose a species first.");
      return;
    }

    setToggleAvailability(
      toggleField,
      true,
      row.isShiny === true,
      "Preview the shiny sprite when the asset exists."
    );
  }

  function configureShadowToggle(toggleField, config, row) {
    if (!config) {
      setToggleAvailability(toggleField, false, false, "Choose a species first.");
      return;
    }

    if (!config.shadowEligible) {
      setToggleAvailability(
        toggleField,
        false,
        false,
        "This form is already shadow-typed as part of its species data."
      );
      return;
    }

    setToggleAvailability(
      toggleField,
      true,
      row.isShadow === true,
      "Use a shadow sprite when available, or tint the preview as fallback."
    );
  }

  function configureGmaxToggle(toggleField, config, row) {
    if (!config || !config.gmaxAvailable) {
      setToggleAvailability(toggleField, false, false, "This species has no Gigantamax form.");
      return;
    }

    setToggleAvailability(
      toggleField,
      true,
      row.canGmax === true,
      row.canGmax
        ? "This Pokemon can access " + (config.gmaxFormName || "its Gigantamax form") + "."
        : (config.gmaxFormName || "Gigantamax") + " is available."
    );
  }

  function buildPokemonMoveField(row, moveIndex, config, moveListId) {
    var field = createField("Move " + String(moveIndex + 1), "Choose from the selected form movepool.");
    var input = createElement("input", "trainer-creator__input");
    input.type = "search";
    input.placeholder = config ? "Search movepool..." : "Choose a species first";
    input.value = row.moves[moveIndex];
    input.disabled = !config;
    if (config) {
      input.setAttribute("list", moveListId);
    }
    field.appendChild(input);

    var meta = createElement("p", "trainer-creator__row-meta");
    field.appendChild(meta);

    input.addEventListener("input", function () {
      row.moves[moveIndex] = input.value;
      updateMoveMeta(row, moveIndex, input, meta, config);
      renderOutput();
    });

    input.addEventListener("change", function () {
      canonicalizeMoveValue(row, moveIndex, input, meta, config);
      renderOutput();
    });

    updateMoveMeta(row, moveIndex, input, meta, config);
    return field;
  }

  function canonicalizeMoveValue(row, moveIndex, input, meta, config) {
    if (!config) return;

    var match = resolveMove(input.value);
    if (match && config.moveOptionMap[match.moveId]) {
      row.moves[moveIndex] = config.moveOptionMap[match.moveId].label;
      input.value = row.moves[moveIndex];
    } else {
      row.moves[moveIndex] = input.value;
    }

    updateMoveMeta(row, moveIndex, input, meta, config);
  }

  function updateSpeciesMeta(row, input, meta, config) {
    var match = resolveSpecies(row.value);

    input.classList.remove("is-invalid");

    if (!row.value.trim()) {
      meta.textContent = "Search by species name or species ID.";
      return;
    }

    if (!match) {
      input.classList.add("is-invalid");
      meta.textContent = "No exact species match found in the indexed Pokemon data.";
      return;
    }

    var appliedConfig = config || getPokemonConfig(match, row);
    var bits = [];
    if (appliedConfig && appliedConfig.nationalDex) {
      bits.push("#" + String(appliedConfig.nationalDex));
    }
    if (appliedConfig && appliedConfig.formName) {
      bits.push(appliedConfig.formName);
    }
    if (appliedConfig && appliedConfig.types.length) {
      bits.push(appliedConfig.types.join(" / "));
    }
    if (row.teraTypeId) {
      bits.push(getTypeLabel(row.teraTypeId) + " Tera");
    }
    if (row.isShadow && appliedConfig && appliedConfig.shadowEligible) {
      bits.push("Shadow");
    }
    if (appliedConfig && appliedConfig.gmaxAvailable) {
      bits.push(row.canGmax ? "Gigantamax enabled" : "Gigantamax available");
    }
    meta.textContent = bits.join(" • ");
  }

  function updateMoveMeta(row, moveIndex, input, meta, config) {
    input.classList.remove("is-invalid");

    if (!config) {
      meta.textContent = "Choose a species first.";
      return;
    }

    var rawValue = String(row.moves[moveIndex] || "").trim();
    if (!rawValue) {
      meta.textContent = "Choose from the selected form movepool.";
      return;
    }

    var match = resolveMove(rawValue);
    if (!match) {
      input.classList.add("is-invalid");
      meta.textContent = "No exact move match found in the move index.";
      return;
    }

    var allowedMove = config.moveOptionMap[match.moveId];
    if (!allowedMove) {
      input.classList.add("is-invalid");
      meta.textContent = "This move is not in the selected form movepool.";
      return;
    }

    var bits = [];
    if (allowedMove.type) bits.push(formatIdText(allowedMove.type));
    if (allowedMove.category) bits.push(allowedMove.category);
    meta.textContent = bits.join(" • ");
  }

  function updateBoxSummary(box, summaryElement) {
    var validCount = box.pokemon.filter(function (entry) {
      return !!resolveSpecies(entry.value);
    }).length;
    summaryElement.textContent = validCount
      ? String(validCount) + " valid species in this box."
      : "No valid species in this box yet.";
  }

  function renderBag() {
    elements.bagList.replaceChildren();

    if (!state.bag.length) {
      elements.bagList.appendChild(createElement(
        "p",
        "trainer-creator__empty",
        "No bag items have been added yet."
      ));
      return;
    }

    state.bag.forEach(function (entry) {
      elements.bagList.appendChild(buildBagRow(entry));
    });
  }

  function renderInterestedPokemon() {
    elements.interestList.replaceChildren();

    if (!state.interestedPokemon.length) {
      elements.interestList.appendChild(createElement(
        "p",
        "trainer-creator__empty",
        "No legendary or mythical interests have been added yet."
      ));
      return;
    }

    state.interestedPokemon.forEach(function (entry) {
      elements.interestList.appendChild(buildInterestedPokemonRow(entry));
    });
  }

  function buildInterestedPokemonRow(row) {
    var wrapper = createElement("div", "trainer-creator__card trainer-creator__card--compact");
    var stack = createElement("div", "trainer-creator__stack trainer-creator__stack--tight");

    var pokemonField = createField(
      "Pokemon",
      "Only legendary and mythical species can be added here."
    );
    var pokemonInput = createElement("input", "trainer-creator__input");
    pokemonInput.type = "search";
    pokemonInput.setAttribute("list", "trainer-creator-interest-species-list");
    pokemonInput.placeholder = "Search legendary or mythical Pokemon...";
    pokemonInput.value = row.value;
    pokemonField.appendChild(pokemonInput);

    var pokemonMeta = createElement("p", "trainer-creator__row-meta");
    pokemonField.appendChild(pokemonMeta);

    var preview = createElement("div", "trainer-creator__chip-row");

    var actions = createElement("div", "trainer-creator__actions");
    var removeButton = createActionButton("Remove Interest");
    removeButton.classList.add("trainer-creator__button--ghost");
    removeButton.addEventListener("click", function () {
      state.interestedPokemon = state.interestedPokemon.filter(function (entry) {
        return entry.id !== row.id;
      });
      renderInterestedPokemon();
      renderOutput();
    });
    actions.appendChild(removeButton);

    appendChildren(stack, [pokemonField, preview, actions]);
    wrapper.appendChild(stack);

    pokemonInput.addEventListener("input", function () {
      row.value = pokemonInput.value;
      updateInterestedPokemonMeta(row, pokemonInput, pokemonMeta, preview);
      renderOutput();
    });

    pokemonInput.addEventListener("change", function () {
      canonicalizeInterestedPokemonRow(row, pokemonInput, pokemonMeta, preview);
      renderOutput();
    });

    updateInterestedPokemonMeta(row, pokemonInput, pokemonMeta, preview);
    return wrapper;
  }

  function canonicalizeInterestedPokemonRow(row, input, metaElement, previewElement) {
    var match = resolveInterestSpecies(row.value);
    if (match) {
      row.value = match.label;
      input.value = match.label;
    } else {
      row.value = input.value;
    }
    updateInterestedPokemonMeta(row, input, metaElement, previewElement);
  }

  function updateInterestedPokemonMeta(row, input, metaElement, previewElement) {
    var rawValue = String(row.value || "").trim();
    var match = resolveInterestSpecies(rawValue);

    input.classList.remove("is-invalid");
    previewElement.replaceChildren();

    if (!rawValue) {
      metaElement.textContent = "No legendary or mythical Pokemon selected.";
      previewElement.appendChild(createElement(
        "span",
        "trainer-creator__chip trainer-creator__chip--muted",
        "No interest selected"
      ));
      return;
    }

    if (!match) {
      input.classList.add("is-invalid");
      metaElement.textContent = "No exact legendary or mythical species match found.";
      return;
    }

    metaElement.textContent = match.kindLabel + " Pokemon";
    previewElement.appendChild(createElement(
      "span",
      "trainer-creator__chip trainer-creator__chip--muted",
      match.name
    ));
    previewElement.appendChild(createElement(
      "span",
      "trainer-creator__chip",
      match.speciesId
    ));
  }

  function buildBagRow(row) {
    var wrapper = createElement("div", "trainer-creator__card trainer-creator__card--compact");
    var layout = createElement("div", "trainer-creator__bag-layout");
    var preview = buildBagPreview(row);
    var copy = createElement("div", "trainer-creator__bag-copy");
    var grid = createElement("div", "trainer-creator__field-grid trainer-creator__field-grid--bag");

    var itemField = createField("Item", "Any item indexed by the site can be added.");
    var itemInput = createElement("input", "trainer-creator__input");
    itemInput.type = "search";
    itemInput.setAttribute("list", "trainer-creator-item-list");
    itemInput.placeholder = "Search items...";
    itemInput.value = row.value;
    itemField.appendChild(itemInput);
    var itemMeta = createElement("p", "trainer-creator__row-meta");
    itemField.appendChild(itemMeta);

    var quantityField = createField("Quantity", "Whole number only.");
    var quantityInput = createElement("input", "trainer-creator__input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.step = "1";
    quantityInput.value = String(row.quantity || 1);
    quantityField.appendChild(quantityInput);

    var noteField = createField("Note", "Optional purpose or context for this item.");
    var noteInput = createElement("input", "trainer-creator__input");
    noteInput.type = "text";
    noteInput.placeholder = "Optional note";
    noteInput.value = row.note;
    noteField.appendChild(noteInput);

    var actions = createElement("div", "trainer-creator__actions");
    var removeButton = createActionButton("Remove Item");
    removeButton.classList.add("trainer-creator__button--ghost");
    removeButton.addEventListener("click", function () {
      state.bag = state.bag.filter(function (entry) {
        return entry.id !== row.id;
      });
      renderBag();
      renderOutput();
    });
    actions.appendChild(removeButton);
    appendChildren(grid, [itemField, quantityField, noteField]);
    copy.appendChild(grid);
    copy.appendChild(actions);
    layout.appendChild(preview.element);
    layout.appendChild(copy);
    wrapper.appendChild(layout);

    itemInput.addEventListener("input", function () {
      row.value = itemInput.value;
      updateItemMeta(row, itemInput, itemMeta);
      updateBagPreview(row, preview);
      renderOutput();
    });

    itemInput.addEventListener("change", function () {
      canonicalizeItemRow(row, itemInput, itemMeta);
      updateBagPreview(row, preview);
      renderOutput();
    });

    quantityInput.addEventListener("input", function () {
      row.quantity = Math.max(1, asNumber(quantityInput.value, 1));
      quantityInput.value = String(row.quantity);
      renderOutput();
    });

    noteInput.addEventListener("input", function () {
      row.note = noteInput.value;
      renderOutput();
    });

    updateItemMeta(row, itemInput, itemMeta);
    updateBagPreview(row, preview);
    return wrapper;
  }

  function buildBagPreview(row) {
    var element = createElement("div", "trainer-creator__bag-media");
    var image = createElement("img", "trainer-creator__bag-image");
    image.loading = "lazy";
    image.hidden = true;

    var fallback = createElement("p", "trainer-creator__bag-fallback", "Choose an item");
    var title = createElement("p", "trainer-creator__bag-title", "No item selected");
    var itemId = createElement("p", "trainer-creator__bag-id");

    image.addEventListener("error", function () {
      image.hidden = true;
      fallback.hidden = false;
    });

    appendChildren(element, [image, fallback, title, itemId]);
    return {
      element: element,
      image: image,
      fallback: fallback,
      title: title,
      itemId: itemId
    };
  }

  function updateBagPreview(row, preview) {
    var match = resolveItem(row.value);
    var rawValue = String(row.value || "").trim();

    preview.image.hidden = true;
    preview.fallback.hidden = false;

    if (!rawValue) {
      preview.fallback.textContent = "Choose an item";
      preview.title.textContent = "No item selected";
      preview.itemId.textContent = "";
      return;
    }

    if (!match) {
      preview.fallback.textContent = "Unknown Item";
      preview.title.textContent = rawValue;
      preview.itemId.textContent = "No exact item match";
      return;
    }

    preview.image.src = buildItemIconUrl(match.itemId);
    preview.image.alt = match.name;
    preview.image.hidden = false;
    preview.fallback.hidden = true;
    preview.fallback.textContent = match.itemId;
    preview.title.textContent = match.name;
    preview.itemId.textContent = match.itemId;
  }

  function canonicalizeItemRow(row, input, meta) {
    var match = resolveItem(input.value);
    if (match) {
      row.value = match.label;
      input.value = match.label;
    }
    updateItemMeta(row, input, meta);
  }

  function updateItemMeta(row, input, meta) {
    var match = resolveItem(row.value);

    input.classList.remove("is-invalid");

    if (!row.value.trim()) {
      meta.textContent = "Search by item name or item ID.";
      return;
    }

    if (!match) {
      input.classList.add("is-invalid");
      meta.textContent = "No exact item match found in the indexed item data.";
      return;
    }

    var bits = [match.categoryLabel];
    if (match.pocketLabel) {
      bits.push(match.pocketLabel);
    }
    if (match.price) {
      bits.push("$" + numberFormatter.format(match.price));
    }
    meta.textContent = bits.join(" • ");
  }

  function resolveSpeciesDisplayValue(speciesId, fallbackName) {
    var normalizedId = String(speciesId || "").trim().toUpperCase();
    if (!normalizedId) return String(fallbackName || "").trim();
    var species = resolveSpecies(normalizedId);
    if (species) return species.label;
    if (fallbackName) return buildChoiceLabel(fallbackName, normalizedId);
    return normalizedId;
  }

  function resolveItemDisplayValue(itemId, fallbackName) {
    var normalizedId = String(itemId || "").trim().toUpperCase();
    if (!normalizedId) return String(fallbackName || "").trim();
    var item = resolveItem(normalizedId);
    if (item) return item.label;
    if (fallbackName) return buildChoiceLabel(fallbackName, normalizedId);
    return normalizedId;
  }

  function resolveInterestSpeciesDisplayValue(speciesId, fallbackName) {
    var normalizedId = String(speciesId || "").trim().toUpperCase();
    if (!normalizedId) return String(fallbackName || "").trim();
    var species = resolveInterestSpecies(normalizedId);
    if (species) return species.label;
    if (fallbackName) return buildChoiceLabel(fallbackName, normalizedId);
    return normalizedId;
  }

  function resolveMoveDisplayValue(moveData) {
    if (!moveData) return "";

    if (typeof moveData === "string") {
      var rawString = String(moveData).trim();
      if (!rawString) return "";
      var moveMatch = resolveMove(rawString);
      return moveMatch ? moveMatch.label : rawString;
    }

    var moveId = String(moveData.moveId || "").trim().toUpperCase();
    var moveName = String(moveData.name || "").trim();
    if (moveId) {
      var moveEntry = getMoveEntry(moveId);
      if (moveEntry) return moveEntry.label;
      return buildChoiceLabel(moveName || formatIdText(moveId), moveId);
    }

    if (moveName) {
      var nameMatch = resolveMove(moveName);
      return nameMatch ? nameMatch.label : moveName;
    }

    return "";
  }

  function normalizeImportedGender(value) {
    var normalized = normalizePokemonGender(value);
    if (normalized === "male" || normalized === "female" || normalized === "genderless") {
      return normalized;
    }
    return "";
  }

  function buildImportedPokemonSlot(pokemon) {
    var entry = pokemon && typeof pokemon === "object" ? pokemon : {};
    var slot = createPokemonSlot(resolveSpeciesDisplayValue(entry.speciesId, entry.name));
    slot.isCollapsed = true;
    slot.selectedSpeciesId = String(entry.speciesId || "").trim().toUpperCase();
    slot.rawFormIndex = normalizeFormIndex(
      entry.form && entry.form.rawFormIndex !== undefined
        ? entry.form.rawFormIndex
        : entry.rawFormIndex
    );
    slot.abilityId = String(entry.ability && entry.ability.abilityId || "").trim().toUpperCase();
    slot.moves = Array.isArray(entry.moves)
      ? entry.moves.slice(0, 4).map(resolveMoveDisplayValue)
      : ["", "", "", ""];
    while (slot.moves.length < 4) {
      slot.moves.push("");
    }
    slot.canGmax = entry.canGmax === true;
    slot.teraTypeId = String(
      entry.teraType && entry.teraType.typeId !== undefined
        ? entry.teraType.typeId
        : entry.teraType || ""
    ).trim().toUpperCase();
    slot.gender = normalizeImportedGender(entry.gender);
    slot.isShiny = entry.shiny === true;
    slot.isShadow = entry.isShadowPokemon === true || entry.isShadow === true || entry.shadow === true;
    return slot;
  }

  function buildImportedBox(box, index) {
    var entry = box && typeof box === "object" ? box : {};
    var pokemonEntries = Array.isArray(entry.pokemon) ? entry.pokemon : [];
    var placeholderSlot = createPokemonSlot("");
    placeholderSlot.isCollapsed = true;
    return {
      id: nextId("box"),
      name: String(entry.name || "").trim() || ("Box " + String(index + 1)),
      isCollapsed: true,
      pokemon: pokemonEntries.length
        ? pokemonEntries.map(buildImportedPokemonSlot)
        : [placeholderSlot]
    };
  }

  function buildImportedBagEntry(item) {
    var entry = item && typeof item === "object" ? item : {};
    return createBagEntry(
      resolveItemDisplayValue(entry.itemId, entry.name),
      Math.max(1, asNumber(entry.quantity, 1)),
      String(entry.note || "").trim()
    );
  }

  function buildImportedInterestEntry(interest) {
    var entry = typeof interest === "string"
      ? { speciesId: interest }
      : interest && typeof interest === "object"
        ? interest
        : {};
    return createInterestEntry(
      resolveInterestSpeciesDisplayValue(entry.speciesId, entry.name)
    );
  }

  function buildImportedPageKeys(payload) {
    var pageKeys = [];

    if (payload && payload.pageKey) pageKeys.push(payload.pageKey);
    if (Array.isArray(payload && payload.pageKeys)) {
      pageKeys = pageKeys.concat(payload.pageKeys);
    }
    if (Array.isArray(payload && payload.pages)) {
      payload.pages.forEach(function (page) {
        pageKeys.push(typeof page === "string" ? page : page && (page.pageKey || page.key || page.id));
      });
    }
    if (Array.isArray(payload && payload.factions)) {
      payload.factions.forEach(function (faction) {
        if (faction && typeof faction === "object" && !Array.isArray(faction)) {
          pageKeys.push(faction.pageKey || faction.key || faction.page);
        }
      });
    }
    if (payload && payload.factionByPageKey && typeof payload.factionByPageKey === "object") {
      pageKeys = pageKeys.concat(Object.keys(payload.factionByPageKey));
    }

    pageKeys = normalizePageKeys(pageKeys);
    return pageKeys.length ? pageKeys : [pageConfig.pageKey];
  }

  function buildImportedFactionByPageKey(payload) {
    var factionByPageKey = {};

    function setFaction(pageKey, value) {
      var normalizedPageKey = String(pageKey || "").trim().toLowerCase();
      var label = "";
      if (typeof value === "string") {
        label = value;
      } else if (value && typeof value === "object" && !Array.isArray(value)) {
        label = value.label || value.name || value.faction || value.factionId || value.id || "";
      }
      label = String(label || "").trim();
      if (PAGE_CONFIGS[normalizedPageKey] && label) {
        factionByPageKey[normalizedPageKey] = label;
      }
    }

    if (payload && payload.factionByPageKey && typeof payload.factionByPageKey === "object") {
      Object.keys(payload.factionByPageKey).forEach(function (pageKey) {
        setFaction(pageKey, payload.factionByPageKey[pageKey]);
      });
    }

    if (Array.isArray(payload && payload.factions)) {
      payload.factions.forEach(function (faction) {
        if (!faction || typeof faction !== "object" || Array.isArray(faction)) return;
        setFaction(faction.pageKey || faction.key || faction.page, faction);
      });
    }

    if (payload && payload.faction) {
      setFaction(payload.pageKey || pageConfig.pageKey, payload.faction);
    }

    return factionByPageKey;
  }

  function buildImportedState(payload) {
    var nextState = buildInitialState();
    var boxes = Array.isArray(payload && payload.pcBoxes)
      ? payload.pcBoxes
      : Array.isArray(payload && payload.boxes)
        ? payload.boxes
        : [];
    var bagEntries = Array.isArray(payload && payload.bag) ? payload.bag : [];
    var interestEntries = Array.isArray(payload && payload.interestedPokemon)
      ? payload.interestedPokemon
      : Array.isArray(payload && payload.legendaryInterests)
        ? payload.legendaryInterests
        : [];

    nextState.trainerLabel = String(payload && payload.trainerLabel || "").trim();
    nextState.internalKey = String(payload && payload.internalKey || "").trim();
    nextState.pageKeys = buildImportedPageKeys(payload);
    nextState.factionByPageKey = buildImportedFactionByPageKey(payload);
    nextState.trainerTypeId = String(
      payload && payload.trainerClass && payload.trainerClass.trainerTypeId ||
      payload && payload.trainerTypeId ||
      ""
    ).trim();
    nextState.notes = String(payload && payload.notes || "").trim();
    nextState.interestedPokemon = interestEntries.length
      ? interestEntries.map(buildImportedInterestEntry)
      : [createInterestEntry("")];
    nextState.boxes = boxes.length
      ? boxes.map(buildImportedBox)
      : nextState.boxes;
    nextState.bag = bagEntries.length
      ? bagEntries.map(buildImportedBagEntry)
      : [createBagEntry("", 1, "")];
    return nextState;
  }

  function applyImportedPayload(payload, statusText) {
    state = buildImportedState(payload);
    hydrateStaticFields();
    renderTrainerClassOptions();
    renderQuickLoadOptions();
    renderPageAssignments();
    renderReferencePanel();
    renderBoxes();
    renderBag();
    renderInterestedPokemon();
    renderOutput();

    elements.copyStatus.classList.remove("is-error");
    elements.copyStatus.textContent = statusText || "Draft loaded.";
  }

  function quickLoadSelectedTrainer() {
    var trainerKey = elements.quickLoadSelect && elements.quickLoadSelect.value;
    if (!trainerKey) {
      throw new Error("Choose a trainer to quick load.");
    }

    var loader = getBlueprintLoader();
    var blueprint = loader && typeof loader.getByKey === "function"
      ? loader.getByKey(trainerKey)
      : null;
    if (!blueprint) {
      throw new Error("Selected trainer could not be found in the exported blueprint data.");
    }

    applyImportedPayload(
      blueprint,
      "Loaded " + (blueprint.displayName || blueprint.trainerLabel || blueprint.key) + " from trainer blueprint exports."
    );
    elements.quickLoadSelect.value = trainerKey;
  }

  function importDraftFromText(rawText) {
    var trimmedText = String(rawText || "").trim();
    if (!trimmedText) {
      throw new Error("Paste trainer creator JSON before importing.");
    }

    var parsed = JSON.parse(trimmedText);
    var payload = parsed && typeof parsed === "object" && parsed.payload && typeof parsed.payload === "object"
      ? parsed.payload
      : parsed;

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("Imported JSON must be an object payload.");
    }

    applyImportedPayload(
      payload,
      payload.pageKey && payload.pageKey !== pageConfig.pageKey
        ? "Draft imported from " + formatIdText(payload.pageKey) + "."
        : "Draft imported from JSON."
    );
    elements.importInput.value = "";
  }

  function buildSnapshot() {
    var trainerClass = getTrainerClassById(state.trainerTypeId);
    var warnings = [];

    if (!trainerClass) {
      warnings.push("Choose a valid trainer class before exporting.");
    }

    var boxPayload = state.boxes.map(function (box, boxIndex) {
      var invalidCount = 0;
      var pokemon = box.pokemon
        .map(function (entry) {
          var synced = syncPokemonSlotState(entry);
          var match = synced.species;
          var config = synced.config;
          if (!match) {
            if (String(entry.value || "").trim()) invalidCount += 1;
            return null;
          }

          if (!config) {
            invalidCount += 1;
            return null;
          }

          var abilityOption = config && config.abilityOptions.find(function (option) {
            return option.abilityId === entry.abilityId;
          });
          var teraType = entry.teraTypeId ? getTypeEntry(entry.teraTypeId) : null;
          var moves = [];

          entry.moves.forEach(function (moveValue, moveIndex) {
            var trimmedMoveValue = String(moveValue || "").trim();
            if (!trimmedMoveValue) return;

            var moveMatch = resolveMove(trimmedMoveValue);
            if (!moveMatch) {
              warnings.push(
                "PC Box " + String(boxIndex + 1) +
                " has an unknown move in slot " + String(moveIndex + 1) +
                " for " + match.name + "."
              );
              return;
            }

            if (!config.moveOptionMap[moveMatch.moveId]) {
              warnings.push(
                "PC Box " + String(boxIndex + 1) +
                " uses " + moveMatch.name +
                " on " + match.name +
                ", but it is outside the selected form movepool."
              );
              return;
            }

            var allowedMove = config.moveOptionMap[moveMatch.moveId];
            moves.push({
              moveId: allowedMove.moveId,
              name: allowedMove.name,
              type: allowedMove.type || null,
              category: allowedMove.category || null
            });
          });

          if (!abilityOption && entry.abilityId) {
            warnings.push(
              "PC Box " + String(boxIndex + 1) +
              " uses an invalid ability on " + match.name + "."
            );
          }

          if (entry.teraTypeId && !teraType) {
            warnings.push(
              "PC Box " + String(boxIndex + 1) +
              " uses an invalid Tera type on " + match.name + "."
            );
          }

          return {
            speciesId: match.speciesId,
            name: match.name,
            nationalDex: match.nationalDex || null,
            formName: config.formName || "Base",
            form: {
              rawFormIndex: config.rawFormIndex,
              name: config.formName || "Base"
            },
            types: config.types.slice(),
            ability: abilityOption
              ? {
                  abilityId: abilityOption.abilityId,
                  name: getAbilityEntry(abilityOption.abilityId)
                    ? getAbilityEntry(abilityOption.abilityId).name
                    : formatIdText(abilityOption.abilityId),
                  group: abilityOption.group
                }
              : null,
            moves: moves,
            gender: entry.gender
              ? (entry.gender === "genderless" ? "Genderless" : formatIdText(entry.gender))
              : null,
            shiny: entry.isShiny === true,
            isShadowPokemon: entry.isShadow === true && config.shadowEligible,
            teraType: teraType
              ? {
                  typeId: teraType.typeId,
                  name: teraType.name
                }
              : null,
            canGmax: config.gmaxAvailable && entry.canGmax === true,
            gmaxFormName: config.gmaxAvailable ? config.gmaxFormName : null
          };
        })
        .filter(Boolean);

      if (invalidCount > 0) {
        warnings.push(
          "PC Box " + String(boxIndex + 1) + " contains " + String(invalidCount) + " invalid Pokemon " +
          (invalidCount === 1 ? "entry." : "entries.")
        );
      }

      return {
        name: String(box.name || "").trim() || ("Box " + String(boxIndex + 1)),
        pokemon: pokemon
      };
    });

    if (!boxPayload.some(function (box) { return box.pokemon.length > 0; })) {
      warnings.push("Add at least one valid Pokemon to a PC box.");
    }

    var bagPayload = [];
    state.bag.forEach(function (entry, index) {
      var trimmedValue = String(entry.value || "").trim();
      if (!trimmedValue) return;

      var match = resolveItem(trimmedValue);
      if (!match) {
        warnings.push("Bag item " + String(index + 1) + " does not match a known item.");
        return;
      }

      bagPayload.push({
        itemId: match.itemId,
        name: match.name,
        quantity: Math.max(1, asNumber(entry.quantity, 1)),
        category: match.categoryKey,
        note: String(entry.note || "").trim() || null
      });
    });

    var interestedSpeciesIds = {};
    var interestedPokemonPayload = [];
    state.interestedPokemon.forEach(function (entry, index) {
      var trimmedValue = String(entry.value || "").trim();
      if (!trimmedValue) return;

      var match = resolveInterestSpecies(trimmedValue);
      if (!match) {
        warnings.push(
          "Legendary/Mythical interest " + String(index + 1) +
          " does not match a known legendary or mythical species."
        );
        return;
      }

      if (interestedSpeciesIds[match.speciesId]) {
        return;
      }
      interestedSpeciesIds[match.speciesId] = true;

      interestedPokemonPayload.push({
        speciesId: match.speciesId,
        name: match.name
      });
    });

    var pageKeys = getStatePageKeys();
    var factions = pageKeys
      .map(function (pageKey) {
        var label = String(state.factionByPageKey[pageKey] || "").trim();
        if (!label) return null;
        return {
          pageKey: pageKey,
          factionId: slugify(label),
          label: label
        };
      })
      .filter(Boolean);
    var factionByPageKey = {};
    factions.forEach(function (faction) {
      factionByPageKey[faction.pageKey] = faction.label;
    });

    return {
      warnings: warnings,
      payload: {
        pageKey: pageConfig.pageKey,
        pageKeys: pageKeys,
        factions: factions,
        factionByPageKey: factionByPageKey,
        trainerLabel: String(state.trainerLabel || "").trim() || null,
        internalKey: String(state.internalKey || "").trim() || null,
        trainerClass: trainerClass
          ? {
              trainerTypeId: trainerClass.trainerTypeId,
              label: trainerClass.label,
              categoryId: trainerClass.categoryId,
              categoryLabel: trainerClass.categoryLabel
            }
          : null,
        pcBoxes: boxPayload,
        bag: bagPayload,
        interestedPokemon: interestedPokemonPayload,
        notes: String(state.notes || "").trim() || null,
        rules: {
          onlyFinalStageSpecies: false,
          scalesOnInitialization: true,
          evolvesThroughBattlesOrTime: true
        }
      }
    };
  }

  function renderOutput() {
    var snapshot = buildSnapshot();
    elements.outputPre.textContent = JSON.stringify(snapshot.payload, null, 2);

    elements.warningList.replaceChildren();
    if (!snapshot.warnings.length) {
      var ok = createElement("li", "trainer-creator__warning trainer-creator__warning--ok",
        "No validation issues in the current draft."
      );
      elements.warningList.appendChild(ok);
    } else {
      snapshot.warnings.forEach(function (warning) {
        elements.warningList.appendChild(createElement(
          "li",
          "trainer-creator__warning",
          warning
        ));
      });
    }
  }

  function updateDeveloperModeState() {
    var enabled = !!(
      window.dragonscaleSiteOptions &&
      typeof window.dragonscaleSiteOptions.isDeveloperMode === "function" &&
      window.dragonscaleSiteOptions.isDeveloperMode()
    );

    elements.lockoutPanel.classList.toggle("is-hidden", enabled);
    elements.developerPanel.classList.toggle("is-hidden", !enabled);
    elements.developerSummaryValue.textContent = enabled ? "Dev On" : "Dev Off";
    elements.developerSummaryCopy.textContent = enabled
      ? "Internal creator tools are visible on this browser."
      : "Public view hides internal creator tools by default.";
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text);
    }

    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "readonly");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();

      try {
        var successful = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (successful) {
          resolve();
          return;
        }
      } catch (error) {
        document.body.removeChild(textarea);
        reject(error);
        return;
      }

      reject(new Error("Copy command failed."));
    });
  }

  function buildDatalist(id, entries, labelKey) {
    var datalist = document.createElement("datalist");
    datalist.id = id;

    entries.forEach(function (entry) {
      var option = document.createElement("option");
      option.value = entry[labelKey];
      datalist.appendChild(option);
    });

    return datalist;
  }

  function init() {
    var mount = document.querySelector("[data-trainer-creator-page]");
    if (!mount) return;

    pageConfig = PAGE_CONFIGS[mount.getAttribute("data-trainer-creator-page")];
    if (!pageConfig) return;

    buildLookup();

    document.body.appendChild(buildDatalist(
      "trainer-creator-species-list",
      cache.speciesLookup.entries,
      "label"
    ));
    document.body.appendChild(buildDatalist(
      "trainer-creator-item-list",
      cache.itemLookup.entries,
      "label"
    ));
    document.body.appendChild(buildDatalist(
      "trainer-creator-interest-species-list",
      cache.interestSpeciesLookup.entries,
      "label"
    ));

    state = buildInitialState();
    buildPage();
    hydrateStaticFields();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
    return;
  }

  init();
})();
