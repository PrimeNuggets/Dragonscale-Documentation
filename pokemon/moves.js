(function () {
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var CATEGORY_SHEET_PATH = "../assets/graphics/UI/category.png";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var CATEGORY_ICON_WIDTH = 64;
  var CATEGORY_ICON_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];
  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });
  var CATEGORY_LABELS = {
    Physical: "Physical",
    Special: "Special",
    Status: "Status"
  };
  var CATEGORY_ICON_ROWS = {
    Physical: 0,
    Special: 1,
    Status: 2
  };
  var TARGET_LABELS = {
    NearOther: "Single Target",
    AllNearFoes: "All Near Foes",
    User: "Self",
    UserSide: "User Side",
    BothSides: "Both Sides",
    AllBattlers: "All Battlers",
    AllOtherPokemon: "All Other Pokemon",
    NearAlly: "Near Ally",
    UserOrNearAlly: "Self or Ally",
    RandomNearFoe: "Random Near Foe",
    FoeSide: "Foe Side"
  };
  var METHOD_ORDER = ["level", "tutor", "egg"];
  var METHOD_LABELS = {
    level: "Level Up",
    tutor: "Tutor",
    egg: "Egg"
  };
  var state = {
    filterText: ""
  };
  var elements = null;
  var moveData = null;
  var pokemonData = null;
  var moveLookup = null;
  var usageIndex = null;

  function getMoveData() {
    if (!moveData) {
      moveData = window.dragonscaleData &&
        window.dragonscaleData.moveIndex &&
        Array.isArray(window.dragonscaleData.moveIndex.moves)
        ? window.dragonscaleData.moveIndex.moves.slice()
        : [];
      moveData.sort(function (left, right) {
        return collator.compare(left.name, right.name) || collator.compare(left.moveId, right.moveId);
      });
    }
    return moveData;
  }

  function getPokemonData() {
    if (!pokemonData) {
      pokemonData = window.dragonscaleData &&
        window.dragonscaleData.pokemonIndex &&
        Array.isArray(window.dragonscaleData.pokemonIndex.pokemon)
        ? window.dragonscaleData.pokemonIndex.pokemon
        : [];
    }
    return pokemonData;
  }

  function normalizeMoveId(value) {
    return String(value || "").trim().toUpperCase();
  }

  function normalizeFormIndex(value) {
    var formIndex = Number(value);
    if (!Number.isInteger(formIndex) || formIndex < 0) return 0;
    return formIndex;
  }

  function getMoveLookup() {
    if (!moveLookup) {
      moveLookup = {};
      getMoveData().forEach(function (move) {
        moveLookup[normalizeMoveId(move.moveId)] = move;
      });
    }
    return moveLookup;
  }

  function findMoveEntry(moveId) {
    return getMoveLookup()[normalizeMoveId(moveId)] || null;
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

  function getTypeSheetColumn(typeCount) {
    if (typeCount <= 2) return TYPE_SHEET_COLUMNS[0];
    if (typeCount <= 4) return TYPE_SHEET_COLUMNS[1];
    return TYPE_SHEET_COLUMNS[2];
  }

  function buildTypeBadge(typeId, typeCount) {
    var typeEntry = getTypeData(typeId);
    if (typeEntry && Number.isInteger(typeEntry.iconPosition)) {
      var sprite = document.createElement("span");
      var column = getTypeSheetColumn(typeCount || 1);
      sprite.className = "type-sprite";
      sprite.setAttribute("role", "img");
      sprite.setAttribute("aria-label", (typeEntry.name || typeId) + " type");
      sprite.style.width = column.width + "px";
      sprite.style.height = TYPE_SHEET_ROW_HEIGHT + "px";
      sprite.style.backgroundImage = "url('" + TYPE_SHEET_PATH + "')";
      sprite.style.backgroundPosition =
        "-" + column.x + "px -" + (typeEntry.iconPosition * TYPE_SHEET_ROW_HEIGHT) + "px";
      return sprite;
    }

    var fallback = document.createElement("span");
    fallback.className = "type-badge";
    fallback.textContent = String(typeId || "Unknown");
    return fallback;
  }

  function toDisplayName(value) {
    return String(value || "")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/[_-]+/g, " ")
      .trim();
  }

  function formatMoveName(value) {
    return String(value || "").replace(/(\d)_(?=\d)/g, "$1,");
  }

  function formatIdText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/(^|[\s/_-])([a-z])/g, function (match, prefix, letter) {
        return prefix + letter.toUpperCase();
      })
      .replace(/[_-]+/g, " ")
      .trim();
  }

  function formatTypes(value) {
    return String(value || "")
      .split(",")
      .map(function (typeId) {
        return String(typeId || "").trim().toUpperCase();
      })
      .filter(Boolean);
  }

  function parseMoveList(value) {
    return String(value || "")
      .split(",")
      .map(function (entry) {
        return normalizeMoveId(entry);
      })
      .filter(Boolean);
  }

  function parseLevelMoves(value) {
    var parts = String(value || "")
      .split(",")
      .map(function (entry) {
        return String(entry || "").trim();
      })
      .filter(Boolean);
    var entries = [];

    for (var index = 0; index < parts.length - 1; index += 2) {
      var level = Number(parts[index]);
      var moveId = normalizeMoveId(parts[index + 1]);
      if (!moveId) continue;
      entries.push({
        moveId: moveId,
        level: Number.isFinite(level) ? level : null
      });
    }

    return entries;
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
      fields: entry && entry.fields ? entry.fields : {}
    }];
  }

  function getFormDisplayName(formEntry) {
    if (!formEntry) return "Base";

    var normalizedForm = normalizeFormIndex(formEntry.pokedexForm);
    var explicitFormName = formEntry.formName ? String(formEntry.formName).trim() : "";
    var fieldFormName = formEntry.fields && formEntry.fields.FormName
      ? String(formEntry.fields.FormName).trim()
      : "";

    if (normalizedForm === 0) {
      if (explicitFormName && explicitFormName !== "Base") return explicitFormName;
      if (fieldFormName) return fieldFormName;
      return "Base";
    }

    return explicitFormName || fieldFormName || ("Form " + String(normalizedForm));
  }

  function buildDetailsUrl(speciesId, pokedexForm) {
    var url = "details.html?speciesId=" + encodeURIComponent(String(speciesId || ""));
    var normalizedForm = normalizeFormIndex(pokedexForm);
    if (normalizedForm > 0) {
      url += "&form=" + encodeURIComponent(String(normalizedForm));
    }
    return url;
  }

  function getFormSpriteId(speciesId, rawFormIndex) {
    var normalizedForm = normalizeFormIndex(rawFormIndex);
    if (normalizedForm > 0) {
      return String(speciesId || "") + "_" + String(normalizedForm);
    }
    return String(speciesId || "");
  }

  function getFrontSpritePath(speciesId, rawFormIndex) {
    return "../assets/graphics/Pokemon/Front/" + getFormSpriteId(speciesId, rawFormIndex) + ".png";
  }

  function buildChip(label, modifierClass) {
    var chip = document.createElement("span");
    chip.className = "item-chip";
    if (modifierClass) {
      chip.classList.add(modifierClass);
    }
    chip.textContent = label;
    return chip;
  }

  function buildCategoryBadge(categoryId) {
    var rowIndex = CATEGORY_ICON_ROWS[categoryId];
    if (rowIndex === undefined) {
      return buildChip(CATEGORY_LABELS[categoryId] || categoryId || "Unknown", "move-chip--category");
    }

    var sprite = document.createElement("span");
    sprite.className = "move-category-sprite";
    sprite.setAttribute("role", "img");
    sprite.setAttribute("aria-label", (CATEGORY_LABELS[categoryId] || categoryId) + " move");
    sprite.title = CATEGORY_LABELS[categoryId] || categoryId;
    sprite.style.width = CATEGORY_ICON_WIDTH + "px";
    sprite.style.height = CATEGORY_ICON_HEIGHT + "px";
    sprite.style.backgroundImage = "url('" + CATEGORY_SHEET_PATH + "')";
    sprite.style.backgroundPosition = "0 -" + (rowIndex * CATEGORY_ICON_HEIGHT) + "px";
    return sprite;
  }

  function buildFact(label, value) {
    var fact = document.createElement("span");
    fact.className = "move-card__fact";
    fact.textContent = label + ": " + value;
    return fact;
  }

  function createEmptyUsageRecord() {
    return {
      level: [],
      tutor: [],
      egg: [],
      methodKeys: {
        level: new Set(),
        tutor: new Set(),
        egg: new Set()
      },
      totalKeys: new Set(),
      totalCount: 0
    };
  }

  function sortMatchEntries(left, right) {
    if (left.nationalDex !== right.nationalDex) {
      return left.nationalDex - right.nationalDex;
    }
    if (left.pokedexForm !== right.pokedexForm) {
      return left.pokedexForm - right.pokedexForm;
    }
    return collator.compare(left.name, right.name);
  }

  function sortLevelMatchEntries(left, right) {
    var leftLevel = Number.isFinite(left.learnSortValue) ? left.learnSortValue : 9999;
    var rightLevel = Number.isFinite(right.learnSortValue) ? right.learnSortValue : 9999;
    if (leftLevel !== rightLevel) return leftLevel - rightLevel;
    return sortMatchEntries(left, right);
  }

  function buildPokemonMatchEntry(speciesEntry, formEntry) {
    return {
      key: String(speciesEntry.speciesId || "") + ":" + String(formEntry.pokedexForm || 0),
      speciesId: speciesEntry.speciesId,
      nationalDex: Number(speciesEntry.nationalDex) || 0,
      name: speciesEntry.name || formatIdText(speciesEntry.speciesId),
      pokedexForm: normalizeFormIndex(formEntry.pokedexForm),
      rawFormIndex: normalizeFormIndex(formEntry.rawFormIndex),
      formName: getFormDisplayName(formEntry),
      fields: formEntry.fields || {},
      learnDetails: []
    };
  }

  function pushUsageEntry(record, methodKey, matchEntry, detailLabel) {
    if (!record || !record.methodKeys[methodKey].has(matchEntry.key)) {
      if (!record) return;
      record.methodKeys[methodKey].add(matchEntry.key);
      record[methodKey].push(matchEntry);
    }

    if (detailLabel && matchEntry.learnDetails.indexOf(detailLabel) === -1) {
      matchEntry.learnDetails.push(detailLabel);
    }
    record.totalKeys.add(matchEntry.key);
  }

  function buildMoveUsageIndex() {
    if (usageIndex) return usageIndex;

    var index = {};
    getMoveData().forEach(function (move) {
      index[normalizeMoveId(move.moveId)] = createEmptyUsageRecord();
    });

    getPokemonData().forEach(function (speciesEntry) {
      getFormEntries(speciesEntry).forEach(function (formEntry) {
        var fields = formEntry.fields || {};
        var baseMatchEntry = buildPokemonMatchEntry(speciesEntry, formEntry);

        var levelGroups = {};
        parseLevelMoves(fields.Moves).forEach(function (levelMove) {
          if (!levelMove.moveId) return;
          if (!index[levelMove.moveId]) {
            index[levelMove.moveId] = createEmptyUsageRecord();
          }
          if (!levelGroups[levelMove.moveId]) {
            levelGroups[levelMove.moveId] = [];
          }
          if (levelMove.level !== null && levelGroups[levelMove.moveId].indexOf(levelMove.level) === -1) {
            levelGroups[levelMove.moveId].push(levelMove.level);
          }
        });

        Object.keys(levelGroups).forEach(function (moveId) {
          var levels = levelGroups[moveId].sort(function (left, right) { return left - right; });
          var matchEntry = Object.assign({}, baseMatchEntry, {
            learnDetails: [],
            learnSortValue: levels.length ? levels[0] : 9999
          });
          pushUsageEntry(
            index[moveId],
            "level",
            matchEntry,
            levels.length ? "Level " + levels.join(", ") : "Level Up"
          );
        });

        parseMoveList(fields.TutorMoves).forEach(function (moveId) {
          if (!index[moveId]) {
            index[moveId] = createEmptyUsageRecord();
          }
          pushUsageEntry(
            index[moveId],
            "tutor",
            Object.assign({}, baseMatchEntry, { learnDetails: [] }),
            "Tutor"
          );
        });

        parseMoveList(fields.EggMoves).forEach(function (moveId) {
          if (!index[moveId]) {
            index[moveId] = createEmptyUsageRecord();
          }
          pushUsageEntry(
            index[moveId],
            "egg",
            Object.assign({}, baseMatchEntry, { learnDetails: [] }),
            "Egg Move"
          );
        });
      });
    });

    Object.keys(index).forEach(function (moveId) {
      var record = index[moveId];
      record.level.sort(sortLevelMatchEntries);
      record.tutor.sort(sortMatchEntries);
      record.egg.sort(sortMatchEntries);
      record.totalCount = record.totalKeys.size;
    });

    usageIndex = index;
    return usageIndex;
  }

  function getMoveUsage(moveId) {
    return buildMoveUsageIndex()[normalizeMoveId(moveId)] || createEmptyUsageRecord();
  }

  function formatPower(move) {
    if (move.category === "Status") return "--";
    return move.power === null || move.power === undefined ? "--" : String(move.power);
  }

  function formatAccuracy(move) {
    return move.accuracy === null || move.accuracy === undefined ? "--" : String(move.accuracy);
  }

  function formatPriority(value) {
    if (value === null || value === undefined || value === 0) return null;
    return value > 0 ? "+" + value : String(value);
  }

  function buildMoveCard(move) {
    var card = document.createElement("article");
    card.className = "move-card";

    var header = document.createElement("div");
    header.className = "move-card__header";

    var typeWrap = document.createElement("div");
    typeWrap.className = "move-card__type";
    typeWrap.appendChild(buildTypeBadge(move.type, 1));

    var category = buildCategoryBadge(move.category);

    header.appendChild(typeWrap);
    header.appendChild(category);

    var name = document.createElement("h2");
    name.className = "move-card__name";
    name.textContent = formatMoveName(move.name);

    var moveId = document.createElement("p");
    moveId.className = "move-card__id";
    moveId.textContent = move.moveId;

    var sources = document.createElement("div");
    sources.className = "move-card__chips";
    (move.meta && move.meta.sourceLabels ? move.meta.sourceLabels : []).forEach(function (sourceLabel) {
      sources.appendChild(buildChip(sourceLabel, "move-chip--source"));
    });

    var facts = document.createElement("div");
    facts.className = "move-card__facts";
    facts.appendChild(buildFact("Power", formatPower(move)));
    facts.appendChild(buildFact("Acc", formatAccuracy(move)));
    facts.appendChild(buildFact("PP", move.totalPP === null || move.totalPP === undefined ? "--" : move.totalPP));
    if (move.target) {
      facts.appendChild(buildFact("Target", TARGET_LABELS[move.target] || toDisplayName(move.target)));
    }
    if (formatPriority(move.priority) !== null) {
      facts.appendChild(buildFact("Priority", formatPriority(move.priority)));
    }
    if (move.effectChance !== null && move.effectChance !== undefined) {
      facts.appendChild(buildFact("Effect", move.effectChance + "%"));
    }

    var description = document.createElement("p");
    description.className = "move-card__description";
    description.textContent = move.fields && move.fields.Description
      ? move.fields.Description
      : "No description available.";

    var extras = document.createElement("div");
    extras.className = "move-card__chips";
    if (move.functionCode && move.functionCode !== "None") {
      extras.appendChild(buildChip(toDisplayName(move.functionCode), "move-chip--function"));
    }
    (move.flags || []).forEach(function (flag) {
      extras.appendChild(buildChip(toDisplayName(flag), "move-chip--flag"));
    });

    card.appendChild(header);
    card.appendChild(name);
    card.appendChild(moveId);
    if (sources.childNodes.length) card.appendChild(sources);
    card.appendChild(facts);
    card.appendChild(description);
    if (extras.childNodes.length) card.appendChild(extras);
    return card;
  }

  function moveMatchesFilter(move, filterText) {
    if (!filterText) return true;
    var haystack = (
      String(move.name || "") + " " + String(move.moveId || "")
    ).toLowerCase();
    return haystack.indexOf(filterText) !== -1;
  }

  function getFilteredMoves() {
    var filterText = String(state.filterText || "").trim().toLowerCase();
    return getMoveData().filter(function (move) {
      return moveMatchesFilter(move, filterText);
    });
  }

  function getSelectedMoveId() {
    var hashId = normalizeMoveId(window.location.hash.replace(/^#/, ""));
    if (hashId && findMoveEntry(hashId)) {
      return hashId;
    }

    var firstMove = getMoveData()[0];
    return firstMove ? normalizeMoveId(firstMove.moveId) : "";
  }

  function setSelectedMove(moveId) {
    var normalizedId = normalizeMoveId(moveId);
    if (!normalizedId) return;
    if (window.location.hash === "#" + normalizedId) {
      renderMoveBrowser();
      return;
    }
    window.location.hash = normalizedId;
  }

  function buildSidebarShell() {
    var sidebar = document.createElement("aside");
    sidebar.className = "move-dex__sidebar";

    var sidebarHeader = document.createElement("div");
    sidebarHeader.className = "move-dex__sidebar-header";

    var title = document.createElement("h2");
    title.className = "move-dex__sidebar-title";
    title.textContent = "All Moves";

    var count = document.createElement("p");
    count.className = "move-dex__sidebar-count";

    sidebarHeader.appendChild(title);
    sidebarHeader.appendChild(count);

    var search = document.createElement("input");
    search.className = "move-dex__search";
    search.type = "search";
    search.placeholder = "Search moves";
    search.autocomplete = "off";
    search.spellcheck = false;
    search.value = state.filterText;
    search.setAttribute("aria-label", "Search moves");
    search.addEventListener("input", function () {
      state.filterText = search.value;
      var filtered = getFilteredMoves();
      var selectedMoveId = getSelectedMoveId();
      var containsSelection = filtered.some(function (move) {
        return normalizeMoveId(move.moveId) === selectedMoveId;
      });

      if (filtered.length && !containsSelection) {
        setSelectedMove(filtered[0].moveId);
        return;
      }

      renderMoveBrowser();
    });

    var list = document.createElement("div");
    list.className = "move-dex__list";

    sidebar.appendChild(sidebarHeader);
    sidebar.appendChild(search);
    sidebar.appendChild(list);

    return {
      sidebar: sidebar,
      count: count,
      search: search,
      list: list
    };
  }

  function buildPanelShell() {
    var panel = document.createElement("section");
    panel.className = "move-dex__panel";
    return panel;
  }

  function buildSidebarButton(move, selectedMoveId) {
    var usage = getMoveUsage(move.moveId);
    var button = document.createElement("button");
    button.type = "button";
    button.className = "move-dex__button";
    if (normalizeMoveId(move.moveId) === normalizeMoveId(selectedMoveId)) {
      button.classList.add("is-selected");
      button.setAttribute("aria-current", "true");
    }

    var copy = document.createElement("div");
    copy.className = "move-dex__button-copy";

    var name = document.createElement("p");
    name.className = "move-dex__button-name";
    name.textContent = formatMoveName(move.name);

    var moveId = document.createElement("p");
    moveId.className = "move-dex__button-id";
    moveId.textContent = move.moveId;

    copy.appendChild(name);
    copy.appendChild(moveId);

    var count = document.createElement("span");
    count.className = "move-dex__button-count";
    count.textContent = usage.totalCount + " learner" + (usage.totalCount === 1 ? "" : "s");

    button.appendChild(copy);
    button.appendChild(count);
    button.addEventListener("click", function () {
      setSelectedMove(move.moveId);
    });

    return button;
  }

  function buildSummaryGrid(usage) {
    var summaryGrid = document.createElement("div");
    summaryGrid.className = "move-dex__summary-grid";

    METHOD_ORDER.forEach(function (methodKey) {
      var card = document.createElement("article");
      card.className = "move-dex__summary-card";

      var label = document.createElement("p");
      label.className = "move-dex__summary-label";
      label.textContent = METHOD_LABELS[methodKey];

      var value = document.createElement("p");
      value.className = "move-dex__summary-value";
      value.textContent = String(usage[methodKey].length);

      var copy = document.createElement("p");
      copy.className = "move-dex__summary-copy";
      copy.textContent = usage[methodKey].length === 1 ? "Pokemon form" : "Pokemon forms";

      card.appendChild(label);
      card.appendChild(value);
      card.appendChild(copy);
      summaryGrid.appendChild(card);
    });

    return summaryGrid;
  }

  function pokemonHasStabForMove(matchEntry, move) {
    if (!move || move.category === "Status") return false;
    var moveType = normalizeMoveId(move.type);
    if (!moveType) return false;
    return formatTypes(matchEntry.fields && matchEntry.fields.Types).some(function (typeId) {
      return normalizeMoveId(typeId) === moveType;
    });
  }

  function buildPokemonCard(matchEntry, move) {
    var card = document.createElement("article");
    card.className = "dex-card move-dex__pokemon-card";

    var imageWrap = document.createElement("div");
    imageWrap.className = "dex-card__image-wrap move-dex__pokemon-image-wrap";

    var image = document.createElement("img");
    image.className = "dex-card__image move-dex__pokemon-image";
    image.src = getFrontSpritePath(matchEntry.speciesId, matchEntry.rawFormIndex);
    image.alt = matchEntry.pokedexForm > 0
      ? matchEntry.name + " (" + matchEntry.formName + ")"
      : matchEntry.name;
    image.loading = "lazy";

    var fallback = document.createElement("div");
    fallback.className = "dex-card__image-fallback is-hidden";
    fallback.textContent = getFormSpriteId(matchEntry.speciesId, matchEntry.rawFormIndex);

    image.addEventListener("error", function () {
      image.classList.add("is-hidden");
      fallback.classList.remove("is-hidden");
    });

    imageWrap.appendChild(image);
    imageWrap.appendChild(fallback);

    var dexNumber = document.createElement("p");
    dexNumber.className = "dex-card__number";
    dexNumber.textContent = "#" + String(matchEntry.nationalDex).padStart(4, "0");

    var title = document.createElement("h3");
    title.className = "dex-card__name";

    var titleLink = document.createElement("a");
    titleLink.className = "dex-card__name-link";
    titleLink.href = buildDetailsUrl(matchEntry.speciesId, matchEntry.pokedexForm);
    titleLink.textContent = matchEntry.name;
    title.appendChild(titleLink);

    card.appendChild(imageWrap);
    card.appendChild(dexNumber);
    card.appendChild(title);

    if (matchEntry.pokedexForm > 0) {
      var form = document.createElement("p");
      form.className = "dex-card__form";
      form.textContent = matchEntry.formName;
      card.appendChild(form);
    }

    var hasStab = pokemonHasStabForMove(matchEntry, move);
    if (matchEntry.learnDetails.length || hasStab) {
      var learnDetails = document.createElement("div");
      learnDetails.className = "move-dex__learn-details";
      matchEntry.learnDetails.forEach(function (detail) {
        learnDetails.appendChild(buildChip(detail, "move-chip--learn"));
      });
      if (hasStab) {
        learnDetails.appendChild(buildChip("STAB", "move-chip--stab"));
      }
      card.appendChild(learnDetails);
    }

    var typeIds = formatTypes(matchEntry.fields && matchEntry.fields.Types);
    if (typeIds.length) {
      var types = document.createElement("div");
      types.className = "dex-card__types move-dex__types";
      typeIds.forEach(function (typeId) {
        types.appendChild(buildTypeBadge(typeId, typeIds.length));
      });
      card.appendChild(types);
    }

    return card;
  }

  function buildMethodSection(methodKey, entries, move) {
    var section = document.createElement("section");
    section.className = "dex-generation";

    var header = document.createElement("div");
    header.className = "dex-generation__header";

    var title = document.createElement("h3");
    title.className = "dex-generation__title";
    title.textContent = METHOD_LABELS[methodKey];

    var count = document.createElement("p");
    count.className = "dex-generation__count";
    count.textContent = entries.length + " match" + (entries.length === 1 ? "" : "es");

    header.appendChild(title);
    header.appendChild(count);
    section.appendChild(header);

    if (!entries.length) {
      var empty = document.createElement("p");
      empty.className = "move-dex__empty";
      empty.textContent =
        "No Pokemon forms currently learn this move by " + METHOD_LABELS[methodKey].toLowerCase() + ".";
      section.appendChild(empty);
      return section;
    }

    var grid = document.createElement("div");
    grid.className = "dex-grid move-dex__match-grid";
    entries.forEach(function (entry) {
      grid.appendChild(buildPokemonCard(entry, move));
    });

    var body = document.createElement("div");
    body.className = "move-dex__method-body";
    body.appendChild(grid);
    section.appendChild(body);
    return section;
  }

  function buildDetail(selectedMoveId) {
    var move = findMoveEntry(selectedMoveId);
    if (!move) {
      var empty = document.createElement("p");
      empty.className = "move-dex__empty";
      empty.textContent = "No move data is available for this selection.";
      return empty;
    }

    var usage = getMoveUsage(selectedMoveId);
    var detail = document.createElement("div");
    detail.className = "move-dex__detail";

    detail.appendChild(buildMoveCard(move));
    detail.appendChild(buildSummaryGrid(usage));
    detail.appendChild(buildMethodSection("level", usage.level, move));
    detail.appendChild(buildMethodSection("tutor", usage.tutor, move));
    detail.appendChild(buildMethodSection("egg", usage.egg, move));

    return detail;
  }

  function ensureLayout() {
    if (elements) return elements;

    var mount = document.querySelector("[data-moves-page]");
    if (!mount) return null;

    var sidebar = buildSidebarShell();
    var panel = buildPanelShell();
    mount.replaceChildren(sidebar.sidebar, panel);
    mount.classList.add("move-dex-page");

    elements = {
      mount: mount,
      sidebarCount: sidebar.count,
      search: sidebar.search,
      list: sidebar.list,
      panel: panel
    };
    return elements;
  }

  function renderMoveBrowser() {
    var layout = ensureLayout();
    if (!layout) return;

    var moves = getMoveData();
    var pokemon = getPokemonData();

    if (!moves.length || !pokemon.length) {
      var empty = document.createElement("p");
      empty.className = "move-dex__empty";
      empty.textContent = "Move or Pokemon data is not available for this page.";
      layout.mount.replaceChildren(empty);
      return;
    }

    layout.search.value = state.filterText;

    var filteredMoves = getFilteredMoves();
    var selectedMoveId = getSelectedMoveId();
    var previousScrollTop = layout.list.scrollTop;

    layout.sidebarCount.textContent = filteredMoves.length + " shown / " +
      moves.length + " total";
    layout.list.innerHTML = "";

    if (!filteredMoves.length) {
      var noResults = document.createElement("p");
      noResults.className = "move-dex__empty move-dex__empty--sidebar";
      noResults.textContent = "No moves match that search.";
      layout.list.appendChild(noResults);
    } else {
      filteredMoves.forEach(function (move) {
        layout.list.appendChild(buildSidebarButton(move, selectedMoveId));
      });
    }

    layout.list.scrollTop = previousScrollTop;
    layout.panel.replaceChildren(buildDetail(selectedMoveId));

    var selectedMove = findMoveEntry(selectedMoveId);
    document.title = (selectedMove ? selectedMove.name + " | " : "") +
      "Moves | Pokemon | Dragonscale Documentation";
  }

  window.addEventListener("hashchange", renderMoveBrowser);
  document.addEventListener("DOMContentLoaded", renderMoveBrowser);
})();
