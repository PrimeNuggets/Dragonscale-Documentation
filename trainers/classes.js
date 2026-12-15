(function () {
  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });

  var state = {
    filterText: ""
  };

  var elements = null;
  var trainerTypeData = null;
  var sectionCache = null;

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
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
      .trim();
  }

  function formatListPreview(values, limit, preserveOrder) {
    if (!Array.isArray(values) || !values.length) {
      return "";
    }

    var normalizedValues = preserveOrder
      ? values.slice()
      : values.slice().sort(function (left, right) {
          return collator.compare(left, right);
        });

    if (normalizedValues.length <= limit) {
      return normalizedValues.join(", ");
    }

    return normalizedValues.slice(0, limit).join(", ") +
      " +" + String(normalizedValues.length - limit) + " more";
  }

  function asNumber(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function getTrainerTypeData() {
    if (!trainerTypeData) {
      trainerTypeData = window.dragonscaleData &&
        window.dragonscaleData.trainerTypeIndex &&
        Array.isArray(window.dragonscaleData.trainerTypeIndex.trainerTypes)
          ? window.dragonscaleData.trainerTypeIndex
          : {
              categories: [],
              trainerTypes: []
            };
    }
    return trainerTypeData;
  }

  function getTrainerTypes() {
    return getTrainerTypeData().trainerTypes || [];
  }

  function buildTypeUrl(typeId) {
    var normalizedTypeId = String(typeId || "").trim().toUpperCase();
    if (!normalizedTypeId) return "";
    return "../pokemon/types.html#" + encodeURIComponent(normalizedTypeId);
  }

  function buildPokemonUrl(speciesId) {
    return "../pokemon/details.html?speciesId=" +
      encodeURIComponent(String(speciesId || "").trim().toUpperCase());
  }

  function buildTrainerSpriteUrl(spriteFile) {
    if (!spriteFile) return "";
    return "../assets/graphics/Trainers/" + encodeURIComponent(String(spriteFile));
  }

  function buildSearchText(parts) {
    return normalizeText(parts.filter(Boolean).join(" "));
  }

  function matchesFilter(searchText) {
    var query = normalizeText(state.filterText);
    if (!query) return true;
    return searchText.indexOf(query) !== -1;
  }

  function buildClassSignature(entry) {
    var fields = entry && entry.fields ? entry.fields : {};
    var keys = Object.keys(fields).sort();
    var parts = [entry.className || entry.familyDisplayName || entry.trainerTypeId || ""];

    keys.forEach(function (key) {
      parts.push(key + ":" + String(fields[key] || ""));
    });

    return parts.join("|");
  }

  function getEntryVariantLabel(entry) {
    if (entry && entry.isNamedVariant && entry.displayName) {
      return String(entry.displayName);
    }
    return formatIdText(entry && entry.trainerTypeId);
  }

  function appendUnique(list, value) {
    if (!value) return;
    if (list.indexOf(value) === -1) {
      list.push(value);
    }
  }

  function getSharedMetaValue(entries, key) {
    var values = entries
      .map(function (entry) {
        return entry && entry.meta ? entry.meta[key] : null;
      })
      .filter(function (value) {
        return value !== undefined && value !== null && String(value).trim() !== "";
      });

    if (!values.length) return null;
    if (entries.length > 1 && values.length !== entries.length) {
      return null;
    }

    var firstValue = String(values[0]);
    var hasMismatch = values.some(function (value) {
      return String(value) !== firstValue;
    });

    return hasMismatch ? null : values[0];
  }

  function aggregateGroupUsage(entries) {
    var speciesCounts = {};
    var trainerCount = 0;

    entries.forEach(function (entry) {
      var usage = entry && entry.usage ? entry.usage : null;
      if (!usage) return;

      trainerCount += asNumber(usage.trainerCount);
      (usage.pokemonCounts || []).forEach(function (pokemonUsage) {
        var speciesId = String(pokemonUsage.speciesId || "").trim().toUpperCase();
        if (!speciesId) return;
        speciesCounts[speciesId] = (speciesCounts[speciesId] || 0) +
          asNumber(pokemonUsage.trainerCount);
      });
    });

    var commonPokemon = Object.keys(speciesCounts)
      .map(function (speciesId) {
        return {
          speciesId: speciesId,
          trainerCount: speciesCounts[speciesId]
        };
      })
      .filter(function (entry) {
        return entry.trainerCount >= 2;
      })
      .sort(function (left, right) {
        return (right.trainerCount - left.trainerCount) ||
          collator.compare(left.speciesId, right.speciesId);
      });

    return {
      trainerCount: trainerCount,
      commonPokemon: commonPokemon
    };
  }

  function buildGroupSharedMeta(entries) {
    return {
      gender: getSharedMetaValue(entries, "gender"),
      baseMoney: getSharedMetaValue(entries, "baseMoney"),
      skillLevel: getSharedMetaValue(entries, "skillLevel"),
      favoriteType: getSharedMetaValue(entries, "favoriteType"),
      battleBgm: getSharedMetaValue(entries, "battleBgm"),
      victoryBgm: getSharedMetaValue(entries, "victoryBgm")
    };
  }

  function buildGroupInitialState(categoryId, entry) {
    return {
      kind: "class-group",
      categoryId: categoryId,
      title: entry.isNamedVariant
        ? (entry.familyDisplayName || entry.className || formatIdText(entry.familyId))
        : (entry.className || entry.familyDisplayName || formatIdText(entry.trainerTypeId)),
      classId: entry.isNamedVariant ? entry.familyId : null,
      entries: [],
      ids: [],
      variantLabels: [],
      roleLabels: [],
      namedVariantCount: 0,
      sourceOrder: asNumber(entry.sourceOrder)
    };
  }

  function getGroupKey(categoryId, entry) {
    if (entry.isNamedVariant) {
      return "family:" + String(entry.familyId || entry.trainerTypeId);
    }
    if (categoryId === "classes") {
      return "signature:" + buildClassSignature(entry);
    }
    return "type:" + String(entry.trainerTypeId || "");
  }

  function selectGroupSpriteFile(group) {
    if (!group || !Array.isArray(group.entries) || !group.entries.length) {
      return null;
    }

    var sortedEntries = group.entries.slice().sort(function (left, right) {
      return asNumber(left.sourceOrder) - asNumber(right.sourceOrder);
    });

    if (group.namedVariantCount > 0) {
      for (var index = 0; index < sortedEntries.length; index += 1) {
        if (sortedEntries[index].spriteFile) {
          return sortedEntries[index].spriteFile;
        }
      }
    }

    for (var familyIndex = 0; familyIndex < sortedEntries.length; familyIndex += 1) {
      if (sortedEntries[familyIndex].familySpriteFile) {
        return sortedEntries[familyIndex].familySpriteFile;
      }
    }

    for (var entryIndex = 0; entryIndex < sortedEntries.length; entryIndex += 1) {
      if (sortedEntries[entryIndex].spriteFile) {
        return sortedEntries[entryIndex].spriteFile;
      }
    }

    return null;
  }

  function finalizeGroup(group) {
    group.entryCount = group.entries.length;
    group.sharedMeta = buildGroupSharedMeta(group.entries);
    group.usage = aggregateGroupUsage(group.entries);
    group.spriteFile = selectGroupSpriteFile(group);
    group.idsText = group.classId || formatListPreview(group.ids, 4, true);
    group.searchText = buildSearchText([
      group.title,
      group.classId,
      group.ids.join(" "),
      group.variantLabels.join(" "),
      group.roleLabels.join(" "),
      group.sharedMeta.gender,
      group.sharedMeta.baseMoney,
      group.sharedMeta.skillLevel,
      group.sharedMeta.favoriteType,
      group.sharedMeta.battleBgm,
      group.sharedMeta.victoryBgm,
      group.usage.commonPokemon
        .map(function (pokemonEntry) {
          return pokemonEntry.speciesId + " " + formatIdText(pokemonEntry.speciesId);
        })
        .join(" ")
    ]);
    return group;
  }

  function buildSection(category, entries) {
    var groupsByKey = {};
    var items = [];

    entries.forEach(function (entry) {
      var groupKey = getGroupKey(category.categoryId, entry);
      var group = groupsByKey[groupKey];

      if (!group) {
        group = buildGroupInitialState(category.categoryId, entry);
        groupsByKey[groupKey] = group;
        items.push(group);
      }

      group.entries.push(entry);
      appendUnique(group.ids, entry.trainerTypeId);
      appendUnique(group.variantLabels, getEntryVariantLabel(entry));
      appendUnique(group.roleLabels, entry.roleLabel);
      if (entry.isNamedVariant) {
        group.namedVariantCount += 1;
      }
      group.sourceOrder = Math.min(group.sourceOrder, asNumber(entry.sourceOrder));
    });

    items = items
      .map(finalizeGroup)
      .sort(function (left, right) {
        return collator.compare(left.title, right.title) ||
          (left.sourceOrder - right.sourceOrder);
      });

    return {
      categoryId: category.categoryId,
      label: category.label,
      description: category.description,
      items: items
    };
  }

  function getSections() {
    if (sectionCache) return sectionCache;

    var data = getTrainerTypeData();
    var entriesByCategory = {};

    getTrainerTypes().forEach(function (entry) {
      var categoryId = entry.categoryId || "other";
      if (!entriesByCategory[categoryId]) {
        entriesByCategory[categoryId] = [];
      }
      entriesByCategory[categoryId].push(entry);
    });

    sectionCache = (data.categories || [])
      .map(function (category) {
        var categoryEntries = entriesByCategory[category.categoryId] || [];
        if (!categoryEntries.length) return null;
        return buildSection(category, categoryEntries);
      })
      .filter(Boolean);

    return sectionCache;
  }

  function getVisibleSections() {
    return getSections()
      .map(function (section) {
        var visibleItems = section.items.filter(function (item) {
          return matchesFilter(item.searchText || "");
        });
        if (!visibleItems.length) return null;

        return {
          categoryId: section.categoryId,
          label: section.label,
          description: section.description,
          items: visibleItems
        };
      })
      .filter(Boolean);
  }

  function computeSummary(visibleSections) {
    var summary = {
      rawTrainerTypeCount: 0,
      classCardCount: 0,
      trainerCount: 0,
      commonPokemonCount: 0,
      sectionCount: visibleSections.length
    };

    visibleSections.forEach(function (section) {
      summary.classCardCount += section.items.length;
      section.items.forEach(function (item) {
        summary.rawTrainerTypeCount += item.entryCount || 0;
        summary.trainerCount += item.usage ? asNumber(item.usage.trainerCount) : 0;
        summary.commonPokemonCount += item.usage && item.usage.commonPokemon
          ? item.usage.commonPokemon.length
          : 0;
      });
    });

    return summary;
  }

  function buildChip(label, modifierClass, href) {
    var chip = href ? document.createElement("a") : document.createElement("span");
    chip.className = "item-chip trainer-class-card__chip";
    if (modifierClass) {
      chip.classList.add(modifierClass);
    }
    if (href) {
      chip.href = href;
    }
    chip.textContent = label;
    return chip;
  }

  function buildMetadataItem(label, value, modifierClass) {
    if (!value) return null;

    var row = document.createElement("div");
    row.className = "trainer-class-card__meta-item";
    if (modifierClass) {
      row.classList.add(modifierClass);
    }

    var itemLabel = document.createElement("p");
    itemLabel.className = "trainer-class-card__meta-label";
    itemLabel.textContent = label;
    row.appendChild(itemLabel);

    var itemValue = document.createElement("p");
    itemValue.className = "trainer-class-card__meta-value";
    itemValue.textContent = value;
    row.appendChild(itemValue);

    return row;
  }

  function buildCardChips(group) {
    var chips = document.createElement("div");
    chips.className = "trainer-class-card__chips";

    var meta = group.sharedMeta || {};

    if (meta.gender) {
      chips.appendChild(buildChip(String(meta.gender), "trainer-class-card__chip--gender"));
    }
    if (meta.baseMoney !== null && meta.baseMoney !== undefined) {
      chips.appendChild(
        buildChip("Base Money " + String(meta.baseMoney), "trainer-class-card__chip--money")
      );
    }
    if (meta.skillLevel !== null && meta.skillLevel !== undefined) {
      chips.appendChild(
        buildChip("Skill " + String(meta.skillLevel), "trainer-class-card__chip--skill")
      );
    }
    if (meta.favoriteType) {
      chips.appendChild(
        buildChip(
          formatIdText(meta.favoriteType) + " Type",
          "trainer-class-card__chip--type",
          buildTypeUrl(meta.favoriteType)
        )
      );
    }

    return chips;
  }

  function buildCardMedia(group) {
    var media = document.createElement("div");
    media.className = "trainer-class-card__media";

    if (group.spriteFile) {
      var image = document.createElement("img");
      image.className = "trainer-class-card__image";
      image.src = buildTrainerSpriteUrl(group.spriteFile);
      image.alt = group.title + " trainer art";
      image.loading = "lazy";
      media.appendChild(image);
      return media;
    }

    var placeholder = document.createElement("p");
    placeholder.className = "trainer-class-card__placeholder";
    placeholder.textContent = group.classId || group.title;
    media.appendChild(placeholder);
    return media;
  }

  function buildCommonPokemonSection(group) {
    var usage = group && group.usage ? group.usage : null;
    if (!usage) return null;

    var commonPokemon = usage.commonPokemon || [];
    if (!commonPokemon.length && asNumber(usage.trainerCount) <= 1) {
      return null;
    }

    var section = document.createElement("div");
    section.className = "trainer-class-card__common";

    var title = document.createElement("p");
    title.className = "trainer-class-card__common-title";
    title.textContent = "Most Common Pokemon";
    section.appendChild(title);

    if (!commonPokemon.length) {
      var note = document.createElement("p");
      note.className = "trainer-class-card__common-note";
      note.textContent = "No species appear on more than one trainer team for this class.";
      section.appendChild(note);
      return section;
    }

    var list = document.createElement("div");
    list.className = "trainer-class-card__common-list";
    section.appendChild(list);

    commonPokemon.slice(0, 8).forEach(function (pokemonEntry) {
      list.appendChild(
        buildChip(
          formatIdText(pokemonEntry.speciesId) +
            " (" + String(pokemonEntry.trainerCount) + " trainers)",
          "trainer-class-card__chip--pokemon",
          buildPokemonUrl(pokemonEntry.speciesId)
        )
      );
    });

    if (commonPokemon.length > 8) {
      var overflowNote = document.createElement("p");
      overflowNote.className = "trainer-class-card__common-note";
      overflowNote.textContent =
        "+" + String(commonPokemon.length - 8) + " more shared species in the trainer PBS data.";
      section.appendChild(overflowNote);
    }

    return section;
  }

  function buildClassCard(group) {
    var card = document.createElement("article");
    card.className = "trainer-class-card trainer-class-card--group";

    card.appendChild(buildCardMedia(group));

    var eyebrow = document.createElement("p");
    eyebrow.className = "trainer-class-card__eyebrow";
    if (group.namedVariantCount > 0) {
      eyebrow.textContent = group.namedVariantCount === 1
        ? "1 named variant"
        : String(group.namedVariantCount) + " named variants";
    } else if (group.entryCount > 1) {
      eyebrow.textContent = String(group.entryCount) + " trainer-type variants";
    } else {
      eyebrow.textContent = "Trainer class";
    }
    card.appendChild(eyebrow);

    var title = document.createElement("h3");
    title.className = "trainer-class-card__title";
    title.textContent = group.title;
    card.appendChild(title);

    var idLine = document.createElement("p");
    idLine.className = "trainer-class-card__id";
    idLine.textContent = group.idsText;
    card.appendChild(idLine);

    var chips = buildCardChips(group);
    if (chips.childNodes.length) {
      card.appendChild(chips);
    }

    var metaGrid = document.createElement("div");
    metaGrid.className = "trainer-class-card__meta";

    var typeIdsItem = buildMetadataItem(
      "Type IDs",
      formatListPreview(group.ids, 6, true),
      "trainer-class-card__meta-item--wide"
    );
    if (typeIdsItem) metaGrid.appendChild(typeIdsItem);

    if (group.variantLabels.length > 0 && (group.namedVariantCount > 0 || group.entryCount > 1)) {
      var variantsItem = buildMetadataItem(
        "Variants",
        formatListPreview(group.variantLabels, 8, true),
        "trainer-class-card__meta-item--wide"
      );
      if (variantsItem) metaGrid.appendChild(variantsItem);
    }

    if (group.roleLabels.length > 0) {
      var titlesItem = buildMetadataItem(
        "Titles",
        formatListPreview(group.roleLabels, 4, true),
        "trainer-class-card__meta-item--wide"
      );
      if (titlesItem) metaGrid.appendChild(titlesItem);
    }

    var trainersItem = buildMetadataItem(
      "Distinct Trainers",
      group.usage && group.usage.trainerCount
        ? String(group.usage.trainerCount)
        : "0"
    );
    if (trainersItem) metaGrid.appendChild(trainersItem);

    var battleItem = buildMetadataItem(
      "Battle Theme",
      group.sharedMeta && group.sharedMeta.battleBgm,
      "trainer-class-card__meta-item--wide"
    );
    if (battleItem) metaGrid.appendChild(battleItem);

    var victoryItem = buildMetadataItem(
      "Victory Theme",
      group.sharedMeta && group.sharedMeta.victoryBgm,
      "trainer-class-card__meta-item--wide"
    );
    if (victoryItem) metaGrid.appendChild(victoryItem);

    if (metaGrid.childNodes.length) {
      card.appendChild(metaGrid);
    }

    var commonPokemonSection = buildCommonPokemonSection(group);
    if (commonPokemonSection) {
      card.appendChild(commonPokemonSection);
    }

    return card;
  }

  function buildSectionElement(section) {
    var sectionElement = document.createElement("section");
    sectionElement.className = "dex-generation trainer-class-section";
    sectionElement.id = "trainer-class-section-" + section.categoryId;

    var header = document.createElement("div");
    header.className = "dex-generation__header";
    sectionElement.appendChild(header);

    var copyWrap = document.createElement("div");
    copyWrap.className = "trainer-class-section__copy-wrap";
    header.appendChild(copyWrap);

    var title = document.createElement("h2");
    title.className = "dex-generation__title";
    title.textContent = section.label;
    copyWrap.appendChild(title);

    var copy = document.createElement("p");
    copy.className = "trainer-class-section__copy";
    copy.textContent = section.description;
    copyWrap.appendChild(copy);

    var count = document.createElement("p");
    count.className = "dex-generation__count";
    count.textContent = String(section.items.length) + " class cards";
    header.appendChild(count);

    var grid = document.createElement("div");
    grid.className = "trainer-class-grid";
    sectionElement.appendChild(grid);

    section.items.forEach(function (item) {
      grid.appendChild(buildClassCard(item));
    });

    return sectionElement;
  }

  function renderSummary(visibleSections) {
    var summary = computeSummary(visibleSections);
    elements.summaryGrid.textContent = "";

    [
      {
        label: "Trainer Type IDs",
        value: String(summary.rawTrainerTypeCount),
        copy: state.filterText ? "matching the current filter" : "loaded from trainer type PBS"
      },
      {
        label: "Class Cards",
        value: String(summary.classCardCount),
        copy: "grouped by shared class family or class definition"
      },
      {
        label: "Distinct Trainers",
        value: String(summary.trainerCount),
        copy: "aggregated from the trainers PBS files"
      },
      {
        label: "Shared Pokemon",
        value: String(summary.commonPokemonCount),
        copy: "species used by at least two trainers in a card"
      }
    ].forEach(function (item) {
      var card = document.createElement("article");
      card.className = "trainer-class-browser__summary-card";

      var label = document.createElement("p");
      label.className = "trainer-class-browser__summary-label";
      label.textContent = item.label;
      card.appendChild(label);

      var value = document.createElement("p");
      value.className = "trainer-class-browser__summary-value";
      value.textContent = item.value;
      card.appendChild(value);

      var copy = document.createElement("p");
      copy.className = "trainer-class-browser__summary-copy";
      copy.textContent = item.copy;
      card.appendChild(copy);

      elements.summaryGrid.appendChild(card);
    });
  }

  function renderJumpLinks(visibleSections) {
    elements.jumpList.textContent = "";

    if (!visibleSections.length) {
      elements.jumpHint.textContent = "No matching sections.";
      return;
    }

    elements.jumpHint.textContent = "Jump to a visible trainer-class category:";

    visibleSections.forEach(function (section) {
      var link = document.createElement("a");
      link.className = "trainer-class-browser__jump-link";
      link.href = "#trainer-class-section-" + section.categoryId;
      link.textContent = section.label;
      elements.jumpList.appendChild(link);
    });
  }

  function renderSections(visibleSections) {
    elements.sections.textContent = "";

    if (!visibleSections.length) {
      var empty = document.createElement("section");
      empty.className = "trainer-class-browser__empty";

      var emptyTitle = document.createElement("h2");
      emptyTitle.className = "trainer-class-browser__empty-title";
      emptyTitle.textContent = "No trainer classes matched that filter.";
      empty.appendChild(emptyTitle);

      var emptyCopy = document.createElement("p");
      emptyCopy.className = "trainer-class-browser__empty-copy";
      emptyCopy.textContent =
        "Search by class name, variant name, trainer type ID, battle theme, or common Pokemon.";
      empty.appendChild(emptyCopy);

      elements.sections.appendChild(empty);
      return;
    }

    visibleSections.forEach(function (section) {
      elements.sections.appendChild(buildSectionElement(section));
    });
  }

  function renderPage() {
    var visibleSections = getVisibleSections();
    renderSummary(visibleSections);
    renderJumpLinks(visibleSections);
    renderSections(visibleSections);
  }

  function handleSearchInput(event) {
    state.filterText = event.target.value || "";
    renderPage();
  }

  function initPage() {
    var root = document.getElementById("trainer-class-page");
    if (!root) return;

    root.textContent = "";
    root.classList.add("trainer-class-page");

    var browser = document.createElement("div");
    browser.className = "trainer-class-browser";
    root.appendChild(browser);

    var intro = document.createElement("section");
    intro.className = "trainer-class-browser__intro";
    browser.appendChild(intro);

    var hero = document.createElement("div");
    hero.className = "trainer-class-browser__hero";
    intro.appendChild(hero);

    var eyebrow = document.createElement("p");
    eyebrow.className = "trainer-class-browser__eyebrow";
    eyebrow.textContent = "Trainer Types, Sprites, and Parties";
    hero.appendChild(eyebrow);

    var title = document.createElement("h2");
    title.className = "trainer-class-browser__title";
    title.textContent = "Trainer class index";
    hero.appendChild(title);

    var copy = document.createElement("p");
    copy.className = "trainer-class-browser__copy";
    copy.textContent =
      "This page merges the trainer type PBS files, trainer battle PBS files, and trainer sprites. Named variants such as CHAMPION_Name and POKEMONTRAINER_Name roll up under their base class, while the common Pokemon list only shows species used by at least two distinct trainers in that class card.";
    hero.appendChild(copy);

    elements = {
      summaryGrid: document.createElement("div"),
      searchInput: document.createElement("input"),
      jumpHint: document.createElement("p"),
      jumpList: document.createElement("div"),
      sections: document.createElement("div")
    };

    elements.summaryGrid.className = "trainer-class-browser__summary-grid";
    intro.appendChild(elements.summaryGrid);

    var controls = document.createElement("section");
    controls.className = "trainer-class-browser__controls";
    browser.appendChild(controls);

    var searchWrap = document.createElement("label");
    searchWrap.className = "trainer-class-browser__search-wrap";
    controls.appendChild(searchWrap);

    var searchLabel = document.createElement("span");
    searchLabel.className = "trainer-class-browser__search-label";
    searchLabel.textContent = "Filter trainer classes";
    searchWrap.appendChild(searchLabel);

    elements.searchInput.className = "trainer-class-browser__search";
    elements.searchInput.type = "search";
    elements.searchInput.placeholder = "Search classes, variants, IDs, battle themes, or Pokemon...";
    elements.searchInput.autocomplete = "off";
    elements.searchInput.addEventListener("input", handleSearchInput);
    searchWrap.appendChild(elements.searchInput);

    var supportCopy = document.createElement("p");
    supportCopy.className = "trainer-class-browser__controls-copy";
    supportCopy.textContent =
      "Generic gender suffixes like _M and _F stay separate. Name-style suffixes roll back into their base class family.";
    controls.appendChild(supportCopy);

    var jumpPanel = document.createElement("div");
    jumpPanel.className = "trainer-class-browser__jump-panel";
    controls.appendChild(jumpPanel);

    elements.jumpHint.className = "trainer-class-browser__jump-hint";
    jumpPanel.appendChild(elements.jumpHint);

    elements.jumpList.className = "trainer-class-browser__jump-list";
    jumpPanel.appendChild(elements.jumpList);

    elements.sections.className = "trainer-class-browser__sections";
    browser.appendChild(elements.sections);

    renderPage();
  }

  document.addEventListener("DOMContentLoaded", initPage);
})();
