(function () {
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];
  var STAT_FILTERS = [
    { key: "hp", label: "HP", index: 0 },
    { key: "attack", label: "Attack", shortLabel: "Atk", index: 1 },
    { key: "defense", label: "Defense", shortLabel: "Def", index: 2 },
    { key: "speed", label: "Speed", shortLabel: "Spe", index: 3 },
    { key: "specialAttack", label: "Sp. Atk", shortLabel: "SpA", index: 4 },
    { key: "specialDefense", label: "Sp. Def", shortLabel: "SpD", index: 5 }
  ];
  var filterState = createDefaultFilterState();
  var allPokemon = [];
  var controls = null;

  function createElement(tagName, className, textContent) {
    var element = document.createElement(tagName);
    if (className) element.className = className;
    if (textContent !== undefined) element.textContent = textContent;
    return element;
  }

  function toDisplayName(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/(^|[\s/-])([a-z])/g, function (match, prefix, letter) {
        return prefix + letter.toUpperCase();
      });
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeToken(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
  }

  function parseList(value) {
    return String(value || "")
      .split(",")
      .map(function (entry) {
        return entry.trim();
      })
      .filter(Boolean);
  }

  function createDefaultFilterState() {
    return {
      query: "",
      types: [],
      ability: "",
      eggGroups: [],
      move: "",
      bstMin: "",
      bstMax: "",
      stats: {},
      regionalDex: "",
      gimmickForms: ""
    };
  }

  function getEntryFieldVariants(entry) {
    var variants = [entry && entry.fields].filter(Boolean);
    if (Array.isArray(entry && entry.forms)) {
      entry.forms.forEach(function (form) {
        if (form && form.fields) variants.push(form.fields);
      });
    }
    return variants;
  }

  function normalizeFormIndex(value) {
    var formIndex = Number(value);
    if (!Number.isInteger(formIndex) || formIndex < 0) return 0;
    return formIndex;
  }

  function getFormEntries(entry) {
    if (entry && Array.isArray(entry.forms) && entry.forms.length) {
      return entry.forms.slice().sort(function (left, right) {
        var leftPokedexForm = normalizeFormIndex(left && left.pokedexForm);
        var rightPokedexForm = normalizeFormIndex(right && right.pokedexForm);
        if (leftPokedexForm !== rightPokedexForm) return leftPokedexForm - rightPokedexForm;
        return normalizeFormIndex(left && left.rawFormIndex) - normalizeFormIndex(right && right.rawFormIndex);
      });
    }

    return [{
      rawFormIndex: 0,
      pokedexForm: 0,
      formName: "Base",
      fields: entry && entry.fields ? entry.fields : {}
    }];
  }

  function getBaseFormEntry(entry) {
    var forms = getFormEntries(entry);
    return forms.find(function (formEntry) {
      return normalizeFormIndex(formEntry.pokedexForm) === 0;
    }) || forms[0] || null;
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

  function buildDetailsUrl(speciesId, pokedexForm) {
    var url = "details.html?speciesId=" + encodeURIComponent(String(speciesId || ""));
    var normalizedForm = normalizeFormIndex(pokedexForm);
    if (normalizedForm > 0) {
      url += "&form=" + encodeURIComponent(String(normalizedForm));
    }
    return url;
  }

  function buildDisplayEntry(speciesEntry, formEntry) {
    if (!speciesEntry || !formEntry) return null;
    return {
      nationalDex: speciesEntry.nationalDex,
      speciesId: speciesEntry.speciesId,
      name: speciesEntry.name,
      fields: formEntry.fields || speciesEntry.fields || {},
      rawFormIndex: normalizeFormIndex(formEntry.rawFormIndex),
      pokedexForm: normalizeFormIndex(formEntry.pokedexForm),
      formName: getFormDisplayName(formEntry)
    };
  }

  function hasActiveFilters() {
    return !!(
      normalizeText(filterState.query) ||
      filterState.types.length ||
      normalizeToken(filterState.ability) ||
      filterState.eggGroups.length ||
      normalizeToken(filterState.move) ||
      filterState.bstMin ||
      filterState.bstMax ||
      getActiveStatRanges().length ||
      filterState.regionalDex ||
      filterState.gimmickForms
    );
  }

  function isGimmickFormEntry(entry) {
    if (!entry || normalizeFormIndex(entry.pokedexForm) <= 0) return false;
    var formName = normalizeText(entry.formName || (entry.fields && entry.fields.FormName) || "");
    if (!formName) return false;

    return [
      "mega",
      "gigantamax",
      "gmax",
      "eternamax",
      "primal",
      "ultra",
      "school",
      "zen mode"
    ].some(function (keyword) {
      return formName.indexOf(keyword) !== -1;
    });
  }

  function getAllTypes() {
    var typeIndex =
      window.dragonscaleData &&
      window.dragonscaleData.typeIndex &&
      Array.isArray(window.dragonscaleData.typeIndex.types)
        ? window.dragonscaleData.typeIndex
        : null;
    if (!typeIndex) return [];
    return typeIndex.types
      .map(function (type) {
        return type.typeId || type.id || type.name;
      })
      .filter(Boolean);
  }

  function getAllEggGroups(entries) {
    var seen = {};
    entries.forEach(function (entry) {
      getEntryFieldVariants(entry).forEach(function (fields) {
        parseList(fields.EggGroups).forEach(function (group) {
          seen[group] = true;
        });
      });
    });
    return Object.keys(seen).sort(function (a, b) {
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    });
  }

  function getRegionalDexIndex() {
    return window.dragonscaleData &&
      window.dragonscaleData.regionalDexIndex &&
      Array.isArray(window.dragonscaleData.regionalDexIndex.regions)
      ? window.dragonscaleData.regionalDexIndex
      : null;
  }

  function getRegionalDexOptions() {
    var regionalDexIndex = getRegionalDexIndex();
    return regionalDexIndex ? regionalDexIndex.regions.slice() : [];
  }

  function getRegionalSpeciesSet(regionKey) {
    var regionalDexIndex = getRegionalDexIndex();
    if (!regionalDexIndex || !regionKey) return null;
    var position = regionalDexIndex.regionsByKey && regionalDexIndex.regionsByKey[regionKey];
    var region = position !== undefined && position !== null
      ? regionalDexIndex.regions[position]
      : null;
    if (!region || !Array.isArray(region.speciesIds)) return null;

    var speciesSet = {};
    region.speciesIds.forEach(function (speciesId) {
      speciesSet[String(speciesId || "").toUpperCase()] = true;
    });
    return speciesSet;
  }

  function getBaseStatTotal(fields) {
    return parseList(fields && fields.BaseStats).reduce(function (total, value) {
      var number = Number(value);
      return Number.isFinite(number) ? total + number : total;
    }, 0);
  }

  function getBaseStats(fields) {
    return parseList(fields && fields.BaseStats).map(function (value) {
      var number = Number(value);
      return Number.isFinite(number) ? number : null;
    });
  }

  function getEntryBaseStatTotals(entry) {
    return getEntryFieldVariants(entry)
      .map(getBaseStatTotal)
      .filter(function (total) {
        return total > 0;
      });
  }

  function getActiveStatRanges() {
    return STAT_FILTERS.map(function (stat) {
      var range = filterState.stats && filterState.stats[stat.key] || {};
      return {
        stat: stat,
        min: range.min ? Number(range.min) : null,
        max: range.max ? Number(range.max) : null
      };
    }).filter(function (range) {
      return range.min !== null || range.max !== null;
    });
  }

  function getCountInputValue(input) {
    var text = String(input && input.value || "").trim();
    if (!text) return "";
    var number = Number(text);
    return Number.isFinite(number) ? String(Math.max(0, Math.floor(number))) : "";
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

  function buildCard(entry) {
    var card = document.createElement("article");
    card.className = "dex-card";

    var imageWrap = document.createElement("div");
    imageWrap.className = "dex-card__image-wrap";

    var image = document.createElement("img");
    image.className = "dex-card__image";
    image.src = getFrontSpritePath(entry.speciesId, entry.rawFormIndex);
    image.alt = entry.pokedexForm > 0
      ? entry.name + " (" + entry.formName + ")"
      : entry.name;
    image.loading = "lazy";
    image.addEventListener("error", function () {
      image.classList.add("is-hidden");
      fallback.classList.remove("is-hidden");
    });

    var fallback = document.createElement("div");
    fallback.className = "dex-card__image-fallback is-hidden";
    fallback.textContent = getFormSpriteId(entry.speciesId, entry.rawFormIndex);

    imageWrap.appendChild(image);
    imageWrap.appendChild(fallback);

    var dexNumber = document.createElement("p");
    dexNumber.className = "dex-card__number";
    dexNumber.textContent = "#" + String(entry.nationalDex).padStart(4, "0");

    var title = document.createElement("h2");
    title.className = "dex-card__name";

    var titleLink = document.createElement("a");
    titleLink.className = "dex-card__name-link";
    titleLink.href = buildDetailsUrl(entry.speciesId, entry.pokedexForm);
    titleLink.textContent = entry.name;
    title.appendChild(titleLink);

    var typeList = document.createElement("div");
    typeList.className = "dex-card__types";
    var types = formatTypes(entry.fields.Types);
    types.forEach(function (typeId) {
      typeList.appendChild(buildTypeBadge(typeId, types.length));
    });

    card.appendChild(imageWrap);
    card.appendChild(dexNumber);
    card.appendChild(title);
    if (entry.pokedexForm > 0) {
      card.appendChild(createElement("p", "dex-card__form", entry.formName));
    }
    card.appendChild(typeList);
    return card;
  }

  function createTextField(labelText, placeholder, type) {
    var field = createElement("label", "dex-filter__field");
    field.appendChild(createElement("span", "dex-filter__label", labelText));
    var input = createElement("input", "dex-filter__input");
    input.type = type || "text";
    input.placeholder = placeholder || "";
    if (type === "number") {
      input.min = "0";
      input.step = "1";
      input.inputMode = "numeric";
    }
    field.appendChild(input);
    return {
      field: field,
      input: input
    };
  }

  function createSelectField(labelText, options) {
    var field = createElement("label", "dex-filter__field");
    field.appendChild(createElement("span", "dex-filter__label", labelText));
    var select = createElement("select", "dex-filter__input dex-filter__select");
    options.forEach(function (optionData) {
      var option = document.createElement("option");
      option.value = optionData.value;
      option.textContent = optionData.label;
      select.appendChild(option);
    });
    field.appendChild(select);
    return {
      field: field,
      input: select
    };
  }

  function createMultiSelect(labelText, values, stateKey) {
    var field = createElement("details", "dex-filter__multi");
    var summary = createElement("summary", "dex-filter__multi-summary");
    var title = createElement("span", "dex-filter__multi-title", labelText);
    var count = createElement("span", "dex-filter__multi-count", "Any");
    summary.appendChild(title);
    summary.appendChild(count);
    field.appendChild(summary);

    var list = createElement("div", "dex-filter__multi-list");

    function updateCount() {
      var selectedCount = list.querySelectorAll(".dex-filter__check-input:checked").length;
      count.textContent = selectedCount ? String(selectedCount) + " selected" : "Any";
    }

    values.forEach(function (value) {
      var normalizedValue = String(value || "").trim();
      var label = createElement("label", "dex-filter__check");
      var input = createElement("input", "dex-filter__check-input");
      input.type = "checkbox";
      input.value = normalizedValue;
      label.appendChild(input);
      label.appendChild(createElement("span", "dex-filter__check-label", toDisplayName(normalizedValue)));
      list.appendChild(label);

      input.addEventListener("change", function () {
        var selected = Array.prototype.slice.call(
          list.querySelectorAll(".dex-filter__check-input:checked")
        ).map(function (checkedInput) {
          return checkedInput.value;
        });
        filterState[stateKey] = selected;
        updateCount();
        renderFilteredDex();
      });
    });

    field.appendChild(list);
    return {
      field: field,
      list: list,
      updateCount: updateCount
    };
  }

  function createStatRangeFilter() {
    var field = createElement("details", "dex-filter__stat-ranges");
    var summary = createElement("summary", "dex-filter__multi-summary");
    var title = createElement("span", "dex-filter__multi-title", "Stats");
    var count = createElement("span", "dex-filter__multi-count", "Any");
    var inputs = {};
    summary.appendChild(title);
    summary.appendChild(count);
    field.appendChild(summary);

    var grid = createElement("div", "dex-filter__stat-grid");
    var bstRow = createElement("div", "dex-filter__stat-row dex-filter__stat-row--bst");
    bstRow.appendChild(createElement("span", "dex-filter__stat-label", "BST"));

    var bstMin = createElement("input", "dex-filter__input dex-filter__stat-input");
    bstMin.type = "number";
    bstMin.min = "0";
    bstMin.step = "1";
    bstMin.inputMode = "numeric";
    bstMin.placeholder = "Min";
    bstMin.setAttribute("aria-label", "Base stat total minimum");

    var bstMax = createElement("input", "dex-filter__input dex-filter__stat-input");
    bstMax.type = "number";
    bstMax.min = "0";
    bstMax.step = "1";
    bstMax.inputMode = "numeric";
    bstMax.placeholder = "Max";
    bstMax.setAttribute("aria-label", "Base stat total maximum");

    bstRow.appendChild(bstMin);
    bstRow.appendChild(bstMax);
    grid.appendChild(bstRow);

    STAT_FILTERS.forEach(function (stat) {
      var row = createElement("div", "dex-filter__stat-row");
      row.appendChild(createElement("span", "dex-filter__stat-label", stat.shortLabel || stat.label));

      var min = createElement("input", "dex-filter__input dex-filter__stat-input");
      min.type = "number";
      min.min = "0";
      min.step = "1";
      min.inputMode = "numeric";
      min.placeholder = "Min";
      min.setAttribute("aria-label", stat.label + " minimum");

      var max = createElement("input", "dex-filter__input dex-filter__stat-input");
      max.type = "number";
      max.min = "0";
      max.step = "1";
      max.inputMode = "numeric";
      max.placeholder = "Max";
      max.setAttribute("aria-label", stat.label + " maximum");

      inputs[stat.key] = {
        min: min,
        max: max
      };

      row.appendChild(min);
      row.appendChild(max);
      grid.appendChild(row);
    });
    field.appendChild(grid);

    function updateCount() {
      var activeCount = getActiveStatRanges().length;
      if (filterState.bstMin || filterState.bstMax) activeCount += 1;
      count.textContent = activeCount ? String(activeCount) + " set" : "Any";
    }

    return {
      field: field,
      bstMin: bstMin,
      bstMax: bstMax,
      inputs: inputs,
      updateCount: updateCount
    };
  }

  function buildFilterPanel(entries) {
    var panel = createElement("section", "dex-filter");

    var header = createElement("div", "dex-filter__header");
    var copy = createElement("div", "dex-filter__copy");
    copy.appendChild(createElement("h2", "dex-filter__title", "Search National Dex"));
    controls = {
      resultCount: createElement("p", "dex-filter__result-count")
    };
    var headerActions = createElement("div", "dex-filter__header-actions");
    var collapseToggle = createElement("button", "dex-filter__collapse", "Collapse");
    collapseToggle.type = "button";
    collapseToggle.setAttribute("aria-expanded", "true");
    header.appendChild(copy);
    headerActions.appendChild(controls.resultCount);
    headerActions.appendChild(collapseToggle);
    header.appendChild(headerActions);
    panel.appendChild(header);

    var grid = createElement("div", "dex-filter__grid");

    var search = createTextField("Search", "Name, species ID, or dex number", "search");
    var ability = createTextField("Abilities", "Base, hidden, or innate ability", "search");
    var move = createTextField("Learns Move", "Move name or ID", "search");
    var regional = createSelectField(
      "Regional Dex",
      [{ value: "", label: "All regions" }].concat(getRegionalDexOptions().map(function (region) {
        return {
          value: region.key,
          label: region.name
        };
      }))
    );
    var gimmickForms = createSelectField("Gimmick Forms", [
      { value: "", label: "Any forms" },
      { value: "only", label: "Only gimmick forms" },
      { value: "exclude", label: "Exclude gimmick forms" }
    ]);

    controls.search = search.input;
    controls.ability = ability.input;
    controls.move = move.input;
    controls.regionalDex = regional.input;
    controls.gimmickForms = gimmickForms.input;

    [search, ability, move, regional, gimmickForms].forEach(function (control) {
      grid.appendChild(control.field);
    });
    panel.appendChild(grid);

    var typeMulti = createMultiSelect("Types", getAllTypes(), "types");
    var eggGroupMulti = createMultiSelect("Egg Groups", getAllEggGroups(entries), "eggGroups");
    var statRanges = createStatRangeFilter();
    controls.bstMin = statRanges.bstMin;
    controls.bstMax = statRanges.bstMax;
    controls.stats = statRanges.inputs;

    var multiRow = createElement("div", "dex-filter__multi-row");
    multiRow.appendChild(typeMulti.field);
    multiRow.appendChild(eggGroupMulti.field);
    multiRow.appendChild(statRanges.field);
    panel.appendChild(multiRow);

    var actions = createElement("div", "dex-filter__actions");
    var resetButton = createElement("button", "dex-filter__reset", "Reset Filters");
    resetButton.type = "button";
    actions.appendChild(resetButton);
    panel.appendChild(actions);

    [search.input, ability.input, move.input].forEach(function (input) {
      input.addEventListener("input", function () {
        filterState.query = controls.search.value;
        filterState.ability = controls.ability.value;
        filterState.move = controls.move.value;
        renderFilteredDex();
      });
    });
    [statRanges.bstMin, statRanges.bstMax].forEach(function (input) {
      input.addEventListener("input", function () {
        filterState.bstMin = getCountInputValue(statRanges.bstMin);
        filterState.bstMax = getCountInputValue(statRanges.bstMax);
        statRanges.updateCount();
        renderFilteredDex();
      });
    });
    STAT_FILTERS.forEach(function (stat) {
      var pair = statRanges.inputs[stat.key];
      [pair.min, pair.max].forEach(function (input) {
        input.addEventListener("input", function () {
          if (!filterState.stats) filterState.stats = {};
          filterState.stats[stat.key] = {
            min: getCountInputValue(pair.min),
            max: getCountInputValue(pair.max)
          };
          if (!filterState.stats[stat.key].min && !filterState.stats[stat.key].max) {
            delete filterState.stats[stat.key];
          }
          statRanges.updateCount();
          renderFilteredDex();
        });
      });
    });
    regional.input.addEventListener("change", function () {
      filterState.regionalDex = controls.regionalDex.value;
      renderFilteredDex();
    });
    gimmickForms.input.addEventListener("change", function () {
      filterState.gimmickForms = controls.gimmickForms.value;
      renderFilteredDex();
    });
    resetButton.addEventListener("click", function () {
      filterState = createDefaultFilterState();
      controls.search.value = "";
      controls.ability.value = "";
      controls.move.value = "";
      controls.bstMin.value = "";
      controls.bstMax.value = "";
      controls.regionalDex.value = "";
      controls.gimmickForms.value = "";
      STAT_FILTERS.forEach(function (stat) {
        controls.stats[stat.key].min.value = "";
        controls.stats[stat.key].max.value = "";
      });
      panel.querySelectorAll(".dex-filter__check-input").forEach(function (input) {
        input.checked = false;
      });
      typeMulti.updateCount();
      eggGroupMulti.updateCount();
      statRanges.updateCount();
      renderFilteredDex();
    });
    collapseToggle.addEventListener("click", function () {
      var isCollapsed = panel.classList.toggle("dex-filter--collapsed");
      collapseToggle.textContent = isCollapsed ? "Expand" : "Collapse";
      collapseToggle.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
    });

    return panel;
  }

  function buildSection(title, entries) {
    var section = document.createElement("section");
    section.className = "dex-generation";

    var header = document.createElement("div");
    header.className = "dex-generation__header";

    var heading = document.createElement("h2");
    heading.className = "dex-generation__title";
    heading.textContent = title;

    var count = document.createElement("p");
    count.className = "dex-generation__count";
    count.textContent = entries.length + (hasActiveFilters() ? " forms" : " species");

    var grid = document.createElement("div");
    grid.className = "dex-grid";
    entries.forEach(function (entry) {
      grid.appendChild(buildCard(entry));
    });

    header.appendChild(heading);
    header.appendChild(count);
    section.appendChild(header);
    section.appendChild(grid);
    return section;
  }

  function fieldsMatchTypeFilter(fields) {
    if (!filterState.types.length) return true;
    var types = formatTypes(fields && fields.Types).map(function (typeId) {
      return String(typeId || "").toUpperCase();
    });
    return filterState.types.every(function (selectedType) {
      return types.indexOf(String(selectedType || "").toUpperCase()) !== -1;
    });
  }

  function fieldsMatchEggGroupFilter(fields) {
    if (!filterState.eggGroups.length) return true;
    var eggGroups = parseList(fields && fields.EggGroups).map(normalizeToken);
    return filterState.eggGroups.every(function (selectedGroup) {
      return eggGroups.indexOf(normalizeToken(selectedGroup)) !== -1;
    });
  }

  function fieldsMatchAbilityFilter(fields) {
    var abilityQuery = normalizeToken(filterState.ability);
    if (!abilityQuery) return true;

    return normalizeToken([
      fields && fields.Abilities,
      fields && fields.HiddenAbilities,
      fields && fields.Innates
    ].join(",")).indexOf(abilityQuery) !== -1;
  }

  function fieldsMatchMoveFilter(fields) {
    var moveQuery = normalizeToken(filterState.move);
    if (!moveQuery) return true;

    return normalizeToken([
      fields && fields.Moves,
      fields && fields.TutorMoves,
      fields && fields.EggMoves
    ].join(",")).indexOf(moveQuery) !== -1;
  }

  function fieldsMatchBaseStatTotalFilter(fields) {
    var min = filterState.bstMin ? Number(filterState.bstMin) : null;
    var max = filterState.bstMax ? Number(filterState.bstMax) : null;
    if (min === null && max === null) return true;

    var total = getBaseStatTotal(fields);
    if (!total) return false;
    if (min !== null && total < min) return false;
    if (max !== null && total > max) return false;
    return true;
  }

  function fieldsMatchStatRangeFilter(fields) {
    var activeRanges = getActiveStatRanges();
    if (!activeRanges.length) return true;

    var stats = getBaseStats(fields);
    return activeRanges.every(function (range) {
      var value = stats[range.stat.index];
      if (!Number.isFinite(value)) return false;
      if (range.min !== null && value < range.min) return false;
      if (range.max !== null && value > range.max) return false;
      return true;
    });
  }

  function displayEntryMatchesSearch(entry) {
    var query = normalizeText(filterState.query);
    if (!query) return true;

    var haystack = normalizeText([
      entry.name,
      entry.formName,
      entry.speciesId,
      entry.nationalDex,
      entry.fields && entry.fields.InternalName,
      entry.fields && entry.fields.FormName
    ].join(" "));
    return haystack.indexOf(query) !== -1;
  }

  function displayEntryMatchesFilters(entry, regionalSpeciesSet) {
    if (regionalSpeciesSet && !regionalSpeciesSet[String(entry.speciesId || "").toUpperCase()]) return false;
    if (filterState.gimmickForms === "only" && !isGimmickFormEntry(entry)) return false;
    if (filterState.gimmickForms === "exclude" && isGimmickFormEntry(entry)) return false;
    if (!displayEntryMatchesSearch(entry)) return false;
    if (!fieldsMatchTypeFilter(entry.fields)) return false;
    if (!fieldsMatchAbilityFilter(entry.fields)) return false;
    if (!fieldsMatchEggGroupFilter(entry.fields)) return false;
    if (!fieldsMatchMoveFilter(entry.fields)) return false;
    if (!fieldsMatchBaseStatTotalFilter(entry.fields)) return false;
    if (!fieldsMatchStatRangeFilter(entry.fields)) return false;
    return true;
  }

  function filterDexEntries(entries) {
    var regionalSpeciesSet = getRegionalSpeciesSet(filterState.regionalDex);
    var includeForms = hasActiveFilters();
    var filteredEntries = [];

    entries.forEach(function (speciesEntry) {
      var formEntries = includeForms ? getFormEntries(speciesEntry) : [getBaseFormEntry(speciesEntry)];
      formEntries.forEach(function (formEntry) {
        var displayEntry = buildDisplayEntry(speciesEntry, formEntry);
        if (displayEntry && displayEntryMatchesFilters(displayEntry, regionalSpeciesSet)) {
          filteredEntries.push(displayEntry);
        }
      });
    });

    return filteredEntries;
  }

  function renderDexSections(entries) {
    var mount = document.getElementById("pokedex-sections");
    if (!mount) return;
    mount.replaceChildren();

    if (!entries.length) {
      var empty = document.createElement("p");
      empty.className = "dex-empty";
      empty.textContent = allPokemon.length
        ? "No Pokemon match the current filters."
        : "No Pokemon data is available.";
      mount.appendChild(empty);
      return;
    }

    var generationBuckets = new Map();
    var fakemonBucket = [];

    entries.forEach(function (entry) {
      var generation = entry.fields && entry.fields.Generation;
      if (!generation) {
        fakemonBucket.push(entry);
        return;
      }
      if (!generationBuckets.has(generation)) {
        generationBuckets.set(generation, []);
      }
      generationBuckets.get(generation).push(entry);
    });

    Array.from(generationBuckets.keys())
      .sort(function (a, b) {
        return Number(a) - Number(b);
      })
      .forEach(function (generation) {
        mount.appendChild(
          buildSection("Generation " + generation, generationBuckets.get(generation))
        );
      });

    if (fakemonBucket.length) {
      mount.appendChild(buildSection("Fakemon", fakemonBucket));
    }
  }

  function renderFilteredDex() {
    var filteredEntries = filterDexEntries(allPokemon);
    if (controls && controls.resultCount) {
      var noun = hasActiveFilters() ? " forms shown" : " shown";
      controls.resultCount.textContent =
        filteredEntries.length + noun + " of " + allPokemon.length + " species";
    }
    renderDexSections(filteredEntries);
  }

  function renderNationalDex() {
    var mount = document.getElementById("pokedex-sections");
    if (!mount) return;

    allPokemon =
      window.dragonscaleData &&
      window.dragonscaleData.pokemonIndex &&
      Array.isArray(window.dragonscaleData.pokemonIndex.pokemon)
        ? window.dragonscaleData.pokemonIndex.pokemon
        : [];

    var frame = mount.closest(".pokedex-frame");
    if (frame && !frame.querySelector(".dex-filter")) {
      frame.insertBefore(buildFilterPanel(allPokemon), mount);
    }

    renderFilteredDex();
  }

  document.addEventListener("DOMContentLoaded", renderNationalDex);
})();
