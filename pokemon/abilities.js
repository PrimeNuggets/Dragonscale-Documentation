(function () {
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];

  var FLAG_LABELS = {
    FasterEggHatching: "Faster Egg Hatching"
  };

  var ROLE_ORDER = ["primary", "hidden", "innate"];
  var ROLE_LABELS = {
    primary: "Primary",
    hidden: "Hidden",
    innate: "Innate"
  };

  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });

  var state = {
    filterText: ""
  };

  var elements = null;
  var abilityData = null;
  var pokemonData = null;
  var abilityLookup = null;
  var usageIndex = null;

  function normalizeAbilityId(value) {
    return String(value || "").trim().toUpperCase();
  }

  function normalizeFormIndex(value) {
    var formIndex = Number(value);
    if (!Number.isInteger(formIndex) || formIndex < 0) return 0;
    return formIndex;
  }

  function getAbilityData() {
    if (!abilityData) {
      abilityData = window.dragonscaleData &&
        window.dragonscaleData.abilityIndex &&
        Array.isArray(window.dragonscaleData.abilityIndex.abilities)
          ? window.dragonscaleData.abilityIndex.abilities.slice()
          : [];
      abilityData.sort(function (left, right) {
        return collator.compare(left.name, right.name) ||
          collator.compare(left.abilityId, right.abilityId);
      });
    }
    return abilityData;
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

  function getAbilityLookup() {
    if (!abilityLookup) {
      abilityLookup = {};
      getAbilityData().forEach(function (ability) {
        abilityLookup[normalizeAbilityId(ability.abilityId)] = ability;
      });
    }
    return abilityLookup;
  }

  function findAbilityEntry(abilityId) {
    return getAbilityLookup()[normalizeAbilityId(abilityId)] || null;
  }

  function parseIdList(value) {
    return String(value || "")
      .split(",")
      .map(function (entry) {
        return normalizeAbilityId(entry);
      })
      .filter(Boolean);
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

  function getTypeIndex() {
    return window.dragonscaleData &&
      window.dragonscaleData.typeIndex &&
      Array.isArray(window.dragonscaleData.typeIndex.types)
        ? window.dragonscaleData.typeIndex
        : null;
  }

  function getTypeData(typeId) {
    var typeIndex = getTypeIndex();
    if (!typeIndex) return null;
    var typePosition = typeIndex.typesByTypeId
      ? typeIndex.typesByTypeId[String(typeId || "").trim().toUpperCase()]
      : undefined;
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
      var column = getTypeSheetColumn(typeCount || 1);
      sprite.className = "type-sprite";
      sprite.setAttribute("role", "img");
      sprite.setAttribute("aria-label", formatIdText(typeId) + " type");
      sprite.style.width = column.width + "px";
      sprite.style.height = TYPE_SHEET_ROW_HEIGHT + "px";
      sprite.style.backgroundImage = "url('" + TYPE_SHEET_PATH + "')";
      sprite.style.backgroundPosition =
        "-" + column.x + "px -" + (typeData.iconPosition * TYPE_SHEET_ROW_HEIGHT) + "px";
      return sprite;
    }

    var fallback = document.createElement("span");
    fallback.className = "type-badge";
    fallback.textContent = formatIdText(typeId);
    return fallback;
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

  function createEmptyUsageRecord() {
    return {
      primary: [],
      hidden: [],
      innate: [],
      roleKeys: {
        primary: new Set(),
        hidden: new Set(),
        innate: new Set()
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

  function buildAbilityUsageIndex() {
    if (usageIndex) return usageIndex;

    var index = {};
    getAbilityData().forEach(function (ability) {
      index[normalizeAbilityId(ability.abilityId)] = createEmptyUsageRecord();
    });

    getPokemonData().forEach(function (speciesEntry) {
      getFormEntries(speciesEntry).forEach(function (formEntry) {
        var matchEntry = {
          key: String(speciesEntry.speciesId || "") + ":" + String(formEntry.pokedexForm || 0),
          speciesId: speciesEntry.speciesId,
          nationalDex: Number(speciesEntry.nationalDex) || 0,
          name: speciesEntry.name || formatIdText(speciesEntry.speciesId),
          pokedexForm: normalizeFormIndex(formEntry.pokedexForm),
          rawFormIndex: normalizeFormIndex(formEntry.rawFormIndex),
          formName: getFormDisplayName(formEntry),
          fields: formEntry.fields || {}
        };

        var roleEntries = {
          primary: parseIdList(matchEntry.fields.Abilities),
          hidden: parseIdList(matchEntry.fields.HiddenAbilities),
          innate: parseIdList(matchEntry.fields.Innates)
        };

        ROLE_ORDER.forEach(function (roleKey) {
          var seenWithinRole = new Set();
          roleEntries[roleKey].forEach(function (abilityId) {
            if (!abilityId || seenWithinRole.has(abilityId)) return;
            seenWithinRole.add(abilityId);

            if (!index[abilityId]) {
              index[abilityId] = createEmptyUsageRecord();
            }

            var record = index[abilityId];
            if (!record.roleKeys[roleKey].has(matchEntry.key)) {
              record.roleKeys[roleKey].add(matchEntry.key);
              record[roleKey].push(matchEntry);
            }
            record.totalKeys.add(matchEntry.key);
          });
        });
      });
    });

    Object.keys(index).forEach(function (abilityId) {
      var record = index[abilityId];
      ROLE_ORDER.forEach(function (roleKey) {
        record[roleKey].sort(sortMatchEntries);
      });
      record.totalCount = record.totalKeys.size;
    });

    usageIndex = index;
    return usageIndex;
  }

  function getAbilityUsage(abilityId) {
    return buildAbilityUsageIndex()[normalizeAbilityId(abilityId)] || createEmptyUsageRecord();
  }

  function abilityMatchesFilter(ability, filterText) {
    if (!filterText) return true;
    var haystack = (
      String(ability.name || "") + " " + String(ability.abilityId || "")
    ).toLowerCase();
    return haystack.indexOf(filterText) !== -1;
  }

  function getFilteredAbilities() {
    var filterText = String(state.filterText || "").trim().toLowerCase();
    return getAbilityData().filter(function (ability) {
      return abilityMatchesFilter(ability, filterText);
    });
  }

  function getSelectedAbilityId() {
    var hashId = normalizeAbilityId(window.location.hash.replace(/^#/, ""));
    if (hashId && findAbilityEntry(hashId)) {
      return hashId;
    }

    var firstAbility = getAbilityData()[0];
    return firstAbility ? normalizeAbilityId(firstAbility.abilityId) : "";
  }

  function setSelectedAbility(abilityId) {
    var normalizedId = normalizeAbilityId(abilityId);
    if (!normalizedId) return;
    if (window.location.hash === "#" + normalizedId) {
      renderAbilityBrowser();
      return;
    }
    window.location.hash = normalizedId;
  }

  function buildSidebarShell() {
    var sidebar = document.createElement("aside");
    sidebar.className = "ability-dex__sidebar";

    var sidebarHeader = document.createElement("div");
    sidebarHeader.className = "ability-dex__sidebar-header";

    var title = document.createElement("h2");
    title.className = "ability-dex__sidebar-title";
    title.textContent = "All Abilities";

    var count = document.createElement("p");
    count.className = "ability-dex__sidebar-count";

    sidebarHeader.appendChild(title);
    sidebarHeader.appendChild(count);

    var search = document.createElement("input");
    search.className = "ability-dex__search";
    search.type = "search";
    search.placeholder = "Search abilities";
    search.autocomplete = "off";
    search.spellcheck = false;
    search.value = state.filterText;
    search.setAttribute("aria-label", "Search abilities");
    search.addEventListener("input", function () {
      state.filterText = search.value;
      var filtered = getFilteredAbilities();
      var selectedAbilityId = getSelectedAbilityId();
      var containsSelection = filtered.some(function (ability) {
        return normalizeAbilityId(ability.abilityId) === selectedAbilityId;
      });

      if (filtered.length && !containsSelection) {
        setSelectedAbility(filtered[0].abilityId);
        return;
      }

      renderAbilityBrowser();
    });

    var list = document.createElement("div");
    list.className = "ability-dex__list";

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
    panel.className = "ability-dex__panel";
    return panel;
  }

  function buildSidebarButton(ability, selectedAbilityId) {
    var usage = getAbilityUsage(ability.abilityId);
    var button = document.createElement("button");
    button.type = "button";
    button.className = "ability-dex__button";
    if (normalizeAbilityId(ability.abilityId) === normalizeAbilityId(selectedAbilityId)) {
      button.classList.add("is-selected");
      button.setAttribute("aria-current", "true");
    }

    var copy = document.createElement("div");
    copy.className = "ability-dex__button-copy";

    var name = document.createElement("p");
    name.className = "ability-dex__button-name";
    name.textContent = ability.name;

    var abilityId = document.createElement("p");
    abilityId.className = "ability-dex__button-id";
    abilityId.textContent = ability.abilityId;

    copy.appendChild(name);
    copy.appendChild(abilityId);

    var count = document.createElement("span");
    count.className = "ability-dex__button-count";
    count.textContent = usage.totalCount + " match" + (usage.totalCount === 1 ? "" : "es");

    button.appendChild(copy);
    button.appendChild(count);
    button.addEventListener("click", function () {
      setSelectedAbility(ability.abilityId);
    });

    return button;
  }

  function buildHero(ability, usage) {
    var hero = document.createElement("section");
    hero.className = "ability-dex__hero";

    var heroCopy = document.createElement("div");
    heroCopy.className = "ability-dex__hero-copy";

    var eyebrow = document.createElement("p");
    eyebrow.className = "ability-dex__eyebrow";
    eyebrow.textContent = "Ability Reference";

    var title = document.createElement("h2");
    title.className = "ability-dex__title";
    title.textContent = ability.name;

    var abilityId = document.createElement("p");
    abilityId.className = "ability-dex__id";
    abilityId.textContent = ability.abilityId;

    var description = document.createElement("p");
    description.className = "ability-dex__description";
    description.textContent = ability.fields && ability.fields.Description
      ? ability.fields.Description
      : "No description available.";

    var meta = document.createElement("div");
    meta.className = "ability-dex__meta";

    meta.appendChild(buildChip("Primary " + usage.primary.length, "ability-chip--role"));
    meta.appendChild(buildChip("Hidden " + usage.hidden.length, "ability-chip--role"));
    meta.appendChild(buildChip("Innate " + usage.innate.length, "ability-chip--role"));

    (ability.meta && ability.meta.sourceLabels ? ability.meta.sourceLabels : []).forEach(
      function (sourceLabel) {
        meta.appendChild(buildChip(sourceLabel, "ability-chip--source"));
      }
    );

    (ability.flags || []).forEach(function (flag) {
      meta.appendChild(
        buildChip(FLAG_LABELS[flag] || formatIdText(flag), "ability-chip--flag")
      );
    });

    heroCopy.appendChild(eyebrow);
    heroCopy.appendChild(title);
    heroCopy.appendChild(abilityId);
    heroCopy.appendChild(description);
    heroCopy.appendChild(meta);

    hero.appendChild(heroCopy);
    return hero;
  }

  function buildSummaryGrid(usage) {
    var summaryGrid = document.createElement("div");
    summaryGrid.className = "ability-dex__summary-grid";

    ROLE_ORDER.forEach(function (roleKey) {
      var card = document.createElement("article");
      card.className = "ability-dex__summary-card";

      var label = document.createElement("p");
      label.className = "ability-dex__summary-label";
      label.textContent = ROLE_LABELS[roleKey];

      var value = document.createElement("p");
      value.className = "ability-dex__summary-value";
      value.textContent = String(usage[roleKey].length);

      var copy = document.createElement("p");
      copy.className = "ability-dex__summary-copy";
      copy.textContent = usage[roleKey].length === 1 ? "Pokemon form" : "Pokemon forms";

      card.appendChild(label);
      card.appendChild(value);
      card.appendChild(copy);
      summaryGrid.appendChild(card);
    });

    return summaryGrid;
  }

  function buildPokemonCard(matchEntry) {
    var card = document.createElement("article");
    card.className = "dex-card ability-dex__pokemon-card";

    var imageWrap = document.createElement("div");
    imageWrap.className = "dex-card__image-wrap ability-dex__pokemon-image-wrap";

    var image = document.createElement("img");
    image.className = "dex-card__image ability-dex__pokemon-image";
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

    var typeIds = formatTypes(matchEntry.fields && matchEntry.fields.Types);
    if (typeIds.length) {
      var types = document.createElement("div");
      types.className = "dex-card__types ability-dex__types";
      typeIds.forEach(function (typeId) {
        types.appendChild(buildTypeBadge(typeId, typeIds.length));
      });
      card.appendChild(types);
    }

    return card;
  }

  function buildRoleSection(roleKey, entries) {
    var section = document.createElement("section");
    section.className = "dex-generation";

    var header = document.createElement("div");
    header.className = "dex-generation__header";

    var title = document.createElement("h3");
    title.className = "dex-generation__title";
    title.textContent = ROLE_LABELS[roleKey];

    var count = document.createElement("p");
    count.className = "dex-generation__count";
    count.textContent = entries.length + " match" + (entries.length === 1 ? "" : "es");

    header.appendChild(title);
    header.appendChild(count);
    section.appendChild(header);

    if (!entries.length) {
      var empty = document.createElement("p");
      empty.className = "ability-dex__empty";
      empty.textContent =
        "No Pokemon forms currently list this ability as " + ROLE_LABELS[roleKey].toLowerCase() + ".";
      section.appendChild(empty);
      return section;
    }

    var grid = document.createElement("div");
    grid.className = "dex-grid ability-dex__match-grid";
    entries.forEach(function (entry) {
      grid.appendChild(buildPokemonCard(entry));
    });

    section.appendChild(grid);
    return section;
  }

  function buildDetail(selectedAbilityId) {
    var ability = findAbilityEntry(selectedAbilityId);
    if (!ability) {
      var empty = document.createElement("p");
      empty.className = "ability-dex__empty";
      empty.textContent = "No ability data is available for this selection.";
      return empty;
    }

    var usage = getAbilityUsage(selectedAbilityId);
    var detail = document.createElement("div");
    detail.className = "ability-dex__detail";

    detail.appendChild(buildHero(ability, usage));
    detail.appendChild(buildSummaryGrid(usage));
    detail.appendChild(buildRoleSection("primary", usage.primary));
    detail.appendChild(buildRoleSection("hidden", usage.hidden));
    detail.appendChild(buildRoleSection("innate", usage.innate));

    return detail;
  }

  function ensureLayout() {
    if (elements) return elements;

    var mount = document.querySelector("[data-abilities-page]");
    if (!mount) return null;

    var sidebar = buildSidebarShell();
    var panel = buildPanelShell();
    mount.replaceChildren(sidebar.sidebar, panel);

    elements = {
      mount: mount,
      sidebarCount: sidebar.count,
      search: sidebar.search,
      list: sidebar.list,
      panel: panel
    };
    return elements;
  }

  function renderAbilityBrowser() {
    var layout = ensureLayout();
    if (!layout) return;

    var abilities = getAbilityData();
    var pokemon = getPokemonData();

    if (!abilities.length || !pokemon.length) {
      var empty = document.createElement("p");
      empty.className = "ability-dex__empty";
      empty.textContent = "Ability or Pokemon data is not available for this page.";
      layout.mount.replaceChildren(empty);
      return;
    }

    layout.search.value = state.filterText;

    var filteredAbilities = getFilteredAbilities();
    var selectedAbilityId = getSelectedAbilityId();
    var previousScrollTop = layout.list.scrollTop;

    layout.sidebarCount.textContent = filteredAbilities.length + " shown / " +
      abilities.length + " total";
    layout.list.innerHTML = "";

    if (!filteredAbilities.length) {
      var noResults = document.createElement("p");
      noResults.className = "ability-dex__empty ability-dex__empty--sidebar";
      noResults.textContent = "No abilities match that search.";
      layout.list.appendChild(noResults);
    } else {
      filteredAbilities.forEach(function (ability) {
        layout.list.appendChild(buildSidebarButton(ability, selectedAbilityId));
      });
    }

    layout.list.scrollTop = previousScrollTop;

    layout.panel.replaceChildren(buildDetail(selectedAbilityId));

    var selectedAbility = findAbilityEntry(selectedAbilityId);
    document.title = (selectedAbility ? selectedAbility.name + " | " : "") +
      "Abilities | Pokemon | Dragonscale Documentation";
  }

  window.addEventListener("hashchange", renderAbilityBrowser);
  document.addEventListener("DOMContentLoaded", renderAbilityBrowser);
})();
