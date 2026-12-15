(function () {
  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });

  function getDocs() {
    return window.dragonscaleTrainerBlueprintDocs || null;
  }

  function createChip(text, modifierClass, href) {
    var docs = getDocs();
    var element = href
      ? document.createElement("a")
      : docs.createElement("span");

    element.className = "trainer-blueprint-card__chip";
    if (modifierClass) {
      element.className += " " + modifierClass;
    }
    element.textContent = text;

    if (href) {
      element.href = href;
    }

    return element;
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getEntryPageKeys(entry) {
    return Array.isArray(entry && entry.pageKeys) && entry.pageKeys.length
      ? entry.pageKeys.slice()
      : [entry && entry.pageKey].filter(Boolean);
  }

  function getEntryFaction(entry, pageKey) {
    var faction = entry &&
      entry.factionByPageKey &&
      entry.factionByPageKey[pageKey];
    if (faction && faction.label) return faction.label;
    if (typeof faction === "string") return faction;

    var factions = Array.isArray(entry && entry.factions) ? entry.factions : [];
    for (var index = 0; index < factions.length; index += 1) {
      if (factions[index] && factions[index].pageKey === pageKey) {
        return factions[index].label || factions[index].factionId || "";
      }
    }

    return "";
  }

  function getEntryGender(entry) {
    var docs = getDocs();
    var trainerClassRecord = docs.getTrainerClassRecord(entry.trainerTypeId);
    return trainerClassRecord && trainerClassRecord.meta
      ? String(trainerClassRecord.meta.gender || "")
      : "";
  }

  function buildCardMedia(entry, trainerClassRecord) {
    var docs = getDocs();
    var media = docs.createElement("div", "trainer-blueprint-card__media");
    var spriteFile = trainerClassRecord && trainerClassRecord.spriteFile;

    if (spriteFile) {
      var image = docs.createElement("img", "trainer-blueprint-card__image");
      image.src = docs.buildTrainerSpriteUrl(spriteFile);
      image.alt = entry.displayName + " trainer art";
      image.loading = "lazy";
      image.addEventListener("error", function () {
        media.replaceChildren(
          docs.createElement("p", "trainer-blueprint-card__placeholder", entry.displayName)
        );
      });
      media.appendChild(image);
      return media;
    }

    media.appendChild(docs.createElement("p", "trainer-blueprint-card__placeholder", entry.displayName));
    return media;
  }

  function buildSpeciesPreview(entry) {
    var docs = getDocs();
    var speciesPreview = docs.collectSpeciesPreview(entry, 4);
    if (!speciesPreview.length) return null;

    var section = docs.createElement("div", "trainer-blueprint-card__preview");
    section.appendChild(docs.createElement("p", "trainer-blueprint-card__preview-label", "Pokemon Preview"));

    var chips = docs.createElement("div", "trainer-blueprint-card__chip-row");
    speciesPreview.forEach(function (pokemon) {
      chips.appendChild(
        createChip(
          pokemon.name,
          "trainer-blueprint-card__chip--pokemon",
          docs.buildPokemonUrl(pokemon.speciesId)
        )
      );
    });

    section.appendChild(chips);
    return section;
  }

  function buildCard(entry, pageKey) {
    var docs = getDocs();
    var trainerClassRecord = docs.getTrainerClassRecord(entry.trainerTypeId);
    var meta = trainerClassRecord && trainerClassRecord.meta ? trainerClassRecord.meta : {};
    var card = docs.createElement("article", "trainer-blueprint-card");

    card.appendChild(buildCardMedia(entry, trainerClassRecord));

    var eyebrow = docs.createElement(
      "p",
      "trainer-blueprint-card__eyebrow",
      entry.trainerClass && entry.trainerClass.categoryLabel
        ? entry.trainerClass.categoryLabel
        : docs.getPageInfo(entry.pageKey).label
    );
    card.appendChild(eyebrow);

    var title = docs.createElement("h3", "trainer-blueprint-card__title");
    var titleLink = docs.createElement("a", "trainer-blueprint-card__title-link", entry.displayName);
    titleLink.href = docs.buildTrainerDetailUrl(entry.key);
    title.appendChild(titleLink);
    card.appendChild(title);

    card.appendChild(docs.createElement(
      "p",
      "trainer-blueprint-card__subtitle",
      entry.trainerClass && entry.trainerClass.label
        ? entry.trainerClass.label
        : docs.formatIdText(entry.trainerTypeId)
    ));

    card.appendChild(docs.createElement(
      "p",
      "trainer-blueprint-card__id",
      entry.internalKey || entry.trainerTypeId || entry.key
    ));

    var chips = docs.createElement("div", "trainer-blueprint-card__chip-row");
    if (meta.gender) {
      chips.appendChild(createChip(String(meta.gender), "trainer-blueprint-card__chip--gender"));
    }
    var factionLabel = getEntryFaction(entry, pageKey);
    if (factionLabel) {
      chips.appendChild(createChip(factionLabel, "trainer-blueprint-card__chip--faction"));
    }
    if (meta.baseMoney !== null && meta.baseMoney !== undefined) {
      chips.appendChild(
        createChip(
          "Base Money " + String(meta.baseMoney),
          "trainer-blueprint-card__chip--money"
        )
      );
    }
    if (meta.favoriteType) {
      chips.appendChild(
        createChip(
          docs.formatIdText(meta.favoriteType) + " Type",
          "trainer-blueprint-card__chip--type",
          docs.buildTypeUrl(meta.favoriteType)
        )
      );
    }
    chips.appendChild(
      createChip(
        docs.formatCount(entry.summary && entry.summary.pokemonCount, "stored Pokemon"),
        "trainer-blueprint-card__chip--count"
      )
    );
    if (entry.summary && entry.summary.interestedPokemonCount) {
      chips.appendChild(
        createChip(
          docs.formatCount(entry.summary.interestedPokemonCount, "interest"),
          "trainer-blueprint-card__chip--interest"
        )
      );
    }

    card.appendChild(chips);

    card.appendChild(docs.createElement(
      "p",
      "trainer-blueprint-card__summary",
      docs.formatCount(entry.summary && entry.summary.boxCount, "box") +
        ", " +
        docs.formatCount(entry.summary && entry.summary.bagEntryCount, "bag slot")
    ));

    var boxNames = (entry.pcBoxes || [])
      .map(function (box) {
        return box.name;
      })
      .filter(Boolean);

    if (boxNames.length) {
      card.appendChild(docs.createElement(
        "p",
        "trainer-blueprint-card__boxes",
        "Boxes: " + boxNames.join(", ")
      ));
    }

    var preview = buildSpeciesPreview(entry);
    if (preview) {
      card.appendChild(preview);
    }

    return card;
  }

  function createSelect(labelText, options) {
    var docs = getDocs();
    var field = docs.createElement("label", "trainer-blueprint-browser__field");
    field.appendChild(docs.createElement("span", "trainer-blueprint-browser__field-label", labelText));
    var select = docs.createElement("select", "trainer-blueprint-browser__select");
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

  function createCountRange(labelText) {
    var docs = getDocs();
    var field = docs.createElement("div", "trainer-blueprint-browser__field");
    field.appendChild(docs.createElement("span", "trainer-blueprint-browser__field-label", labelText));

    var range = docs.createElement("div", "trainer-blueprint-browser__range");
    var minInput = docs.createElement("input", "trainer-blueprint-browser__input trainer-blueprint-browser__input--count");
    minInput.type = "number";
    minInput.min = "0";
    minInput.step = "1";
    minInput.inputMode = "numeric";
    minInput.placeholder = "Min";
    minInput.setAttribute("aria-label", labelText + " minimum");

    var maxInput = docs.createElement("input", "trainer-blueprint-browser__input trainer-blueprint-browser__input--count");
    maxInput.type = "number";
    maxInput.min = "0";
    maxInput.step = "1";
    maxInput.inputMode = "numeric";
    maxInput.placeholder = "Max";
    maxInput.setAttribute("aria-label", labelText + " maximum");

    range.appendChild(minInput);
    range.appendChild(maxInput);
    field.appendChild(range);

    return {
      field: field,
      min: minInput,
      max: maxInput
    };
  }

  function createBrowserControls(pageKey, entries, onChange) {
    var docs = getDocs();
    var controls = docs.createElement("div", "trainer-blueprint-browser__controls");

    var searchField = docs.createElement("label", "trainer-blueprint-browser__field trainer-blueprint-browser__field--search");
    searchField.appendChild(docs.createElement("span", "trainer-blueprint-browser__field-label", "Search Trainers"));
    var searchInput = docs.createElement("input", "trainer-blueprint-browser__input");
    searchInput.type = "search";
    searchInput.placeholder = "Search by trainer, class, faction, or key";
    searchField.appendChild(searchInput);
    controls.appendChild(searchField);

    var factionsByLabel = {};
    entries.forEach(function (entry) {
      var faction = getEntryFaction(entry, pageKey);
      if (faction) factionsByLabel[faction] = true;
    });
    var factionOptions = [{ value: "", label: "All factions" }]
      .concat(Object.keys(factionsByLabel).sort(collator.compare).map(function (faction) {
        return { value: faction, label: faction };
      }));

    var genderSelect = createSelect("Gender", [
      { value: "", label: "All genders" },
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
      { value: "unknown", label: "Unknown" }
    ]);
    var factionSelect = createSelect("Faction", factionOptions);
    var pokemonRange = createCountRange("Pokemon");
    var interestRange = createCountRange("Interests");

    [genderSelect, factionSelect, pokemonRange, interestRange].forEach(function (control) {
      controls.appendChild(control.field);
    });

    var resetButton = docs.createElement("button", "trainer-blueprint-browser__reset", "Reset");
    resetButton.type = "button";
    controls.appendChild(resetButton);

    var inputs = {
      search: searchInput,
      gender: genderSelect.input,
      faction: factionSelect.input,
      pokemonMin: pokemonRange.min,
      pokemonMax: pokemonRange.max,
      interestsMin: interestRange.min,
      interestsMax: interestRange.max
    };

    Object.keys(inputs).forEach(function (key) {
      inputs[key].addEventListener(key === "search" ? "input" : "change", onChange);
    });
    resetButton.addEventListener("click", function () {
      Object.keys(inputs).forEach(function (key) {
        inputs[key].value = "";
      });
      onChange();
    });

    return {
      element: controls,
      inputs: inputs
    };
  }

  function normalizeCountInput(input) {
    var text = String(input && input.value || "").trim();
    if (!text) return null;
    var value = Number(text);
    if (!Number.isFinite(value)) return null;
    return Math.max(0, Math.floor(value));
  }

  function matchesCountRange(value, minInput, maxInput) {
    var count = Number(value) || 0;
    var min = normalizeCountInput(minInput);
    var max = normalizeCountInput(maxInput);
    if (min !== null && count < min) return false;
    if (max !== null && count > max) return false;
    return true;
  }

  function filterEntries(pageKey, entries, inputs) {
    var query = normalizeText(inputs.search.value);
    var genderFilter = inputs.gender.value;
    var factionFilter = inputs.faction.value;

    return entries.filter(function (entry) {
      var gender = getEntryGender(entry);
      var faction = getEntryFaction(entry, pageKey);
      var pokemonCount = entry.summary && entry.summary.pokemonCount;
      var interestCount = entry.summary && entry.summary.interestedPokemonCount;
      var haystack = normalizeText([
        entry.displayName,
        entry.trainerLabel,
        entry.internalKey,
        entry.trainerTypeId,
        entry.trainerClass && entry.trainerClass.label,
        faction,
        getEntryPageKeys(entry).join(" ")
      ].join(" "));

      if (query && haystack.indexOf(query) === -1) return false;
      if (genderFilter === "unknown" && gender) return false;
      if (genderFilter && genderFilter !== "unknown" && normalizeText(gender) !== genderFilter) return false;
      if (factionFilter && faction !== factionFilter) return false;
      if (!matchesCountRange(pokemonCount, inputs.pokemonMin, inputs.pokemonMax)) return false;
      if (!matchesCountRange(interestCount, inputs.interestsMin, inputs.interestsMax)) return false;
      return true;
    });
  }

  function buildSummaryCard(entries) {
    var docs = getDocs();
    var summaryCard = docs.createElement("article", "trainer-creator__summary-card");
    summaryCard.setAttribute("data-trainer-blueprint-summary", "true");
    summaryCard.appendChild(docs.createElement("p", "trainer-creator__summary-label", "Published Blueprints"));
    summaryCard.appendChild(docs.createElement(
      "p",
      "trainer-creator__summary-value",
      String(entries.length)
    ));
    summaryCard.appendChild(docs.createElement(
      "p",
      "trainer-creator__summary-copy",
      entries.length
        ? "Pulled from the current trainer blueprint export file."
        : "No exported trainers are assigned to this section yet."
    ));
    return summaryCard;
  }

  function buildBrowserSection(pageKey, entries) {
    var docs = getDocs();
    var section = docs.createElement("section", "trainer-blueprint-browser");
    section.setAttribute("data-trainer-blueprint-browser", "true");

    var header = docs.createElement("div", "trainer-blueprint-browser__header");
    header.appendChild(docs.createElement("p", "trainer-creator__eyebrow", "Public Documentation"));
    header.appendChild(docs.createElement("h3", "trainer-creator__section-title", "Trainer Blueprints"));
    header.appendChild(docs.createElement(
      "p",
      "trainer-blueprint-browser__copy",
      entries.length
        ? "These trainers are filtered from the shared export file by the current page key."
        : "This section will populate automatically when the export file contains trainers for " +
            docs.getPageInfo(pageKey).label + "."
    ));
    section.appendChild(header);

    if (!entries.length) {
      section.appendChild(docs.createElement(
        "p",
        "trainer-blueprint-browser__empty",
        "No exported trainers are available for this page yet."
      ));
      return section;
    }

    var controls = createBrowserControls(pageKey, entries, renderFilteredEntries);
    section.appendChild(controls.element);

    var resultCount = docs.createElement("p", "trainer-blueprint-browser__result-count");
    section.appendChild(resultCount);

    var grid = docs.createElement("div", "trainer-blueprint-browser__grid");
    section.appendChild(grid);

    function renderFilteredEntries() {
      var filteredEntries = filterEntries(pageKey, entries, controls.inputs);
      grid.replaceChildren();
      resultCount.textContent = docs.formatCount(filteredEntries.length, "trainer") +
        " shown of " +
        docs.formatCount(entries.length, "trainer") +
        ".";

      if (!filteredEntries.length) {
        grid.appendChild(docs.createElement(
          "p",
          "trainer-blueprint-browser__empty trainer-blueprint-browser__empty--filtered",
          "No trainers match the current filters."
        ));
        return;
      }

      filteredEntries.forEach(function (entry) {
        grid.appendChild(buildCard(entry, pageKey));
      });
    }

    renderFilteredEntries();
    return section;
  }

  function sortEntries(entries) {
    return entries.slice().sort(function (left, right) {
      return collator.compare(left.displayName, right.displayName) ||
        collator.compare(left.trainerTypeId || "", right.trainerTypeId || "");
    });
  }

  function init() {
    var docs = getDocs();
    if (!docs) return;

    var mount = document.querySelector("[data-trainer-creator-page]");
    if (!mount) return;

    var publicPanel = mount.querySelector(".trainer-creator__panel--public");
    if (!publicPanel || publicPanel.querySelector("[data-trainer-blueprint-browser]")) {
      return;
    }

    var pageKey = mount.getAttribute("data-trainer-creator-page");
    var entries = sortEntries(docs.getBlueprintEntries(pageKey));
    publicPanel.appendChild(buildBrowserSection(pageKey, entries));

    var summaryGrid = mount.querySelector(".trainer-creator__summary-grid");
    if (summaryGrid && !summaryGrid.querySelector("[data-trainer-blueprint-summary]")) {
      summaryGrid.insertBefore(buildSummaryCard(entries), summaryGrid.lastElementChild);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
    return;
  }

  init();
})();
