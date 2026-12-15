(function () {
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
  var LEGENDARY_GROUPS = [
    "Ancestor",
    "Bestial",
    "Enchanted",
    "Nebulous",
    "Overlord",
    "SkyCrest",
    "Titan",
    "Ultra"
  ];
  var DISPLAY_LABELS = {
    Unknown: "Unknown",
    Undiscovered: "Undiscovered",
    Monster: "Monster",
    Water1: "Water 1",
    Bug: "Bug",
    Flying: "Flying",
    Field: "Field",
    Fairy: "Fairy",
    Grass: "Grass",
    HumanLike: "Human-like",
    Water3: "Water 3",
    Mineral: "Mineral",
    Amorphous: "Amorphous",
    Water2: "Water 2",
    Ditto: "Ditto",
    Dragon: "Dragon",
    Ancestor: "Ancestor",
    SkyCrest: "Skycrest",
    Bestial: "Bestial",
    Titan: "Titan",
    Overlord: "Overlord",
    Nebulous: "Nebulous",
    Enchanted: "Enchanted",
    Ultra: "Ultra"
  };
  var GROUP_NOTES = {
    Unknown: {
      breedingNote: "Unknown is a fallback display group for unmapped values. It does not define breeding compatibility.",
      effects: []
    },
    Undiscovered: {
      breedingNote: "Undiscovered Pokemon cannot breed.",
      effects: []
    },
    Monster: {
      effects: [
        "1.1x offenses."
      ]
    },
    Water1: {
      effects: [
        "x/1.5 when hit by a Water-type move (traditional resistance is x/2).",
        "1.15x offenses in rain weathers."
      ]
    },
    Bug: {
      effects: [
        "Immune to the confusion status."
      ]
    },
    Flying: {
      effects: [
        "Considered airborne and naturally immune to Ground-type moves."
      ]
    },
    Field: {
      effects: [
        "1.15x defenses."
      ]
    },
    Fairy: {
      effects: [
        "1.3x special defense."
      ]
    },
    Grass: {
      effects: [
        "1.3x offenses in sun weathers."
      ]
    },
    HumanLike: {
      effects: [
        "1.1x offenses."
      ]
    },
    Water3: {
      effects: [
        "x/1.5 when hit by a Water-type move.",
        "1.15x special attack."
      ]
    },
    Mineral: {
      effects: [
        "Immune to sandstorm damage.",
        "1.3x offenses in sandstorm weather."
      ]
    },
    Amorphous: {
      effects: [
        "1.3x physical defense."
      ]
    },
    Water2: {
      effects: [
        "x/1.5 when hit by a Water-type move.",
        "Granted Water-type STAB."
      ]
    },
    Ditto: {
      breedingNote: "Ditto can breed with any non-legendary egg group except Undiscovered. It does not breed with itself.",
      effects: []
    },
    Dragon: {
      effects: [
        "1.1x offenses.",
        "1.1x defenses."
      ]
    },
    Ancestor: {
      breedingNote: "Ancestor can breed with every defined egg group except Undiscovered. Ditto remains excluded by the Ditto breeding rule.",
      effects: []
    },
    SkyCrest: {
      effects: [
        "Considered airborne and immune to Ground-type moves.",
        "1.3x defenses in Strong Winds."
      ]
    },
    Bestial: {
      effects: [
        "Takes no weather damage (for example hail or sandstorm).",
        "1.15x defenses."
      ]
    },
    Titan: {
      effects: [
        "1.15x offenses.",
        "1.3x physical defense."
      ]
    },
    Overlord: {
      effects: [
        "x/1.25 when hit by a Dragon-type move.",
        "Deals 1.25x Dragon-type damage."
      ]
    },
    Nebulous: {
      effects: [
        "Immune to indirect damage."
      ]
    },
    Enchanted: {
      effects: [
        "Immunity to status effects."
      ]
    },
    Ultra: {
      effects: [
        "1.15x defenses.",
        "1.3x special defense. (effectively: Sp. Def * 1.15 * 1.3)"
      ]
    }
  };

  function getActualEggGroups() {
    return EGG_GROUP_ROWS.filter(function (groupKey) {
      return groupKey !== "Unknown";
    });
  }

  function getPokemonData() {
    return window.dragonscaleData &&
      window.dragonscaleData.pokemonIndex &&
      Array.isArray(window.dragonscaleData.pokemonIndex.pokemon)
        ? window.dragonscaleData.pokemonIndex.pokemon
        : [];
  }

  function normalizeFormIndex(value) {
    var formIndex = Number(value);
    if (!Number.isInteger(formIndex) || formIndex < 0) return 0;
    return formIndex;
  }

  function parseEggGroups(value) {
    return String(value || "")
      .split(",")
      .map(function (groupKey) {
        return normalizeEggGroupId(groupKey);
      })
      .filter(Boolean);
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

  function sortMatchEntries(left, right) {
    if (left.nationalDex !== right.nationalDex) {
      return left.nationalDex - right.nationalDex;
    }
    if (left.pokedexForm !== right.pokedexForm) {
      return left.pokedexForm - right.pokedexForm;
    }
    return String(left.name || "").localeCompare(String(right.name || ""));
  }

  function getNonLegendaryBreedableGroups() {
    return getActualEggGroups().filter(function (groupKey) {
      return groupKey !== "Undiscovered" &&
        groupKey !== "Ditto" &&
        LEGENDARY_GROUPS.indexOf(groupKey) === -1;
    });
  }

  function getEggGroupDisplayName(groupKey) {
    return DISPLAY_LABELS[groupKey] || groupKey;
  }

  function normalizeEggGroupId(value) {
    return String(value || "").trim();
  }

  function isLegendaryGroup(groupKey) {
    return LEGENDARY_GROUPS.indexOf(groupKey) !== -1;
  }

  function buildEggGroupCompatibility() {
    var compatibility = {};
    var actualGroups = getActualEggGroups();
    actualGroups.forEach(function (groupKey) {
      compatibility[groupKey] = [];
    });

    var nonLegendaryGroups = getNonLegendaryBreedableGroups();

    actualGroups.forEach(function (groupKey) {
      if (groupKey === "Undiscovered") {
        compatibility[groupKey] = [];
        return;
      }
      if (groupKey === "Ditto") {
        compatibility[groupKey] = nonLegendaryGroups.slice();
        return;
      }
      if (groupKey === "Ancestor") {
        compatibility[groupKey] = actualGroups.filter(function (partnerKey) {
          return partnerKey !== "Undiscovered" && partnerKey !== "Ditto";
        });
        return;
      }

      var partners = [groupKey];
      if (groupKey !== "Ditto" && groupKey !== "Undiscovered") {
        if (nonLegendaryGroups.indexOf(groupKey) !== -1) {
          partners.push("Ditto");
        }
        partners.push("Ancestor");
      }
      compatibility[groupKey] = partners.filter(function (partnerKey, index, array) {
        return array.indexOf(partnerKey) === index;
      });
    });

    return compatibility;
  }

  var EGG_GROUP_COMPATIBILITY = buildEggGroupCompatibility();

  function resolveEggGroupIconData(groupKey) {
    var canonicalRow = EGG_GROUP_ROWS.indexOf(groupKey);
    if (canonicalRow === -1) {
      return {
        row: 0,
        column: 0,
        label: "Unknown"
      };
    }
    return {
      row: canonicalRow,
      column: 0,
      label: getEggGroupDisplayName(groupKey)
    };
  }

  function buildEggGroupIcon(groupKey) {
    var iconData = resolveEggGroupIconData(groupKey);
    var icon = document.createElement("span");
    icon.className = "egg-group-browser__icon";
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", iconData.label + " egg group");
    icon.title = iconData.label;
    icon.style.backgroundImage = "url('" + EGG_GROUP_SHEET_PATH + "')";
    icon.style.backgroundPosition =
      "-" + (iconData.column * EGG_GROUP_ICON_WIDTH) + "px -" +
      (iconData.row * EGG_GROUP_ICON_HEIGHT) + "px";
    return icon;
  }

  function getSelectedGroupId() {
    var hashGroupId = normalizeEggGroupId(window.location.hash.replace(/^#/, ""));
    if (EGG_GROUP_ROWS.indexOf(hashGroupId) !== -1) {
      return hashGroupId;
    }
    return "Monster";
  }

  function setSelectedGroup(groupKey) {
    if (!groupKey) return;
    if (window.location.hash === "#" + groupKey) {
      renderEggGroupBrowser();
      return;
    }
    window.location.hash = groupKey;
  }

  function buildGroupButton(groupKey, selectedGroupKey) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "egg-group-browser__button";
    button.title = getEggGroupDisplayName(groupKey);
    button.setAttribute("aria-label", "View " + getEggGroupDisplayName(groupKey) + " egg group");
    if (groupKey === selectedGroupKey) {
      button.classList.add("is-selected");
      button.setAttribute("aria-current", "true");
    }

    var icon = buildEggGroupIcon(groupKey);
    var name = document.createElement("span");
    name.className = "egg-group-browser__button-name";
    name.textContent = getEggGroupDisplayName(groupKey);

    button.appendChild(icon);
    button.appendChild(name);
    button.addEventListener("click", function () {
      setSelectedGroup(groupKey);
    });
    return button;
  }

  function buildSidebar(selectedGroupKey) {
    var sidebar = document.createElement("aside");
    sidebar.className = "egg-group-browser__sidebar";

    var title = document.createElement("h2");
    title.className = "egg-group-browser__sidebar-title";
    title.textContent = "All Egg Groups";

    var list = document.createElement("div");
    list.className = "egg-group-browser__list";

    EGG_GROUP_ROWS.forEach(function (groupKey) {
      list.appendChild(buildGroupButton(groupKey, selectedGroupKey));
    });

    sidebar.appendChild(title);
    sidebar.appendChild(list);
    return sidebar;
  }

  function buildMetaTags(groupKey) {
    var meta = document.createElement("div");
    meta.className = "egg-group-browser__meta";

    if (groupKey === "Unknown") {
      var fallbackTag = document.createElement("span");
      fallbackTag.className = "egg-group-browser__meta-tag";
      fallbackTag.textContent = "Fallback";
      meta.appendChild(fallbackTag);
    }

    if (groupKey === "Undiscovered") {
      var undiscoveredTag = document.createElement("span");
      undiscoveredTag.className = "egg-group-browser__meta-tag";
      undiscoveredTag.textContent = "Non-Breedable";
      meta.appendChild(undiscoveredTag);
    }

    if (groupKey === "Ditto") {
      var dittoTag = document.createElement("span");
      dittoTag.className = "egg-group-browser__meta-tag";
      dittoTag.textContent = "Special Pairing";
      meta.appendChild(dittoTag);
    }

    if (isLegendaryGroup(groupKey)) {
      var legendaryTag = document.createElement("span");
      legendaryTag.className = "egg-group-browser__meta-tag";
      legendaryTag.textContent = "Legendary Group";
      meta.appendChild(legendaryTag);
    }

    return meta;
  }

  function buildCompatibilityToken(groupKey) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "egg-group-browser__partner";
    button.title = getEggGroupDisplayName(groupKey);
    button.setAttribute("aria-label", "View " + getEggGroupDisplayName(groupKey) + " egg group");
    button.appendChild(buildEggGroupIcon(groupKey));

    var text = document.createElement("span");
    text.className = "egg-group-browser__partner-name";
    text.textContent = getEggGroupDisplayName(groupKey);
    button.appendChild(text);

    button.addEventListener("click", function () {
      setSelectedGroup(groupKey);
    });
    return button;
  }

  function buildCompatibilitySection(groupKey) {
    var section = document.createElement("section");
    section.className = "egg-group-browser__panel";

    var title = document.createElement("h3");
    title.className = "egg-group-browser__panel-title";
    title.textContent = "Breed With";

    var note = document.createElement("p");
    note.className = "egg-group-browser__panel-copy";
    note.textContent = (GROUP_NOTES[groupKey] && GROUP_NOTES[groupKey].breedingNote)
      ? GROUP_NOTES[groupKey].breedingNote
      : "Most groups can breed with themselves. Special compatibility is listed below.";

    var tokenList = document.createElement("div");
    tokenList.className = "egg-group-browser__partner-list";

    var compatibleGroups = EGG_GROUP_COMPATIBILITY[groupKey] || [];
    if (compatibleGroups.length) {
      compatibleGroups.forEach(function (partnerKey) {
        tokenList.appendChild(buildCompatibilityToken(partnerKey));
      });
    } else {
      var empty = document.createElement("p");
      empty.className = "egg-group-browser__empty";
      empty.textContent = "No compatible egg groups.";
      tokenList.appendChild(empty);
    }

    section.appendChild(title);
    section.appendChild(note);
    section.appendChild(tokenList);
    return section;
  }

  function buildEffectsSection(groupKey) {
    var section = document.createElement("section");
    section.className = "egg-group-browser__panel";

    var title = document.createElement("h3");
    title.className = "egg-group-browser__panel-title";
    title.textContent = "In-Battle Effects";

    var notes = document.createElement("div");
    notes.className = "egg-group-browser__notes";

    var effects = (GROUP_NOTES[groupKey] && GROUP_NOTES[groupKey].effects) || [];
    if (effects.length) {
      effects.forEach(function (effectText) {
        var note = document.createElement("p");
        note.className = "egg-group-browser__note";
        note.textContent = effectText;
        notes.appendChild(note);
      });
    } else {
      var empty = document.createElement("p");
      empty.className = "egg-group-browser__empty";
      empty.textContent = "No special in-battle effects listed.";
      notes.appendChild(empty);
    }

    section.appendChild(title);
    section.appendChild(notes);
    return section;
  }

  function getEggGroupPokemonMatches(groupKey) {
    var targetGroupKey = normalizeEggGroupId(groupKey);
    var matches = [];
    var seen = new Set();

    getPokemonData().forEach(function (speciesEntry) {
      getFormEntries(speciesEntry).forEach(function (formEntry) {
        var formGroups = parseEggGroups(formEntry.fields && formEntry.fields.EggGroups);
        if (formGroups.indexOf(targetGroupKey) === -1) return;

        var matchKey = String(speciesEntry.speciesId || "") + ":" +
          String(normalizeFormIndex(formEntry.pokedexForm));
        if (seen.has(matchKey)) return;
        seen.add(matchKey);

        matches.push({
          speciesId: speciesEntry.speciesId,
          nationalDex: Number(speciesEntry.nationalDex) || 0,
          name: speciesEntry.name || speciesEntry.speciesId,
          pokedexForm: normalizeFormIndex(formEntry.pokedexForm),
          rawFormIndex: normalizeFormIndex(formEntry.rawFormIndex),
          formName: getFormDisplayName(formEntry)
        });
      });
    });

    matches.sort(sortMatchEntries);
    return matches;
  }

  function buildPokemonCard(matchEntry) {
    var card = document.createElement("article");
    card.className = "dex-card egg-group-browser__pokemon-card";

    var imageWrap = document.createElement("div");
    imageWrap.className = "dex-card__image-wrap egg-group-browser__pokemon-image-wrap";

    var image = document.createElement("img");
    image.className = "dex-card__image egg-group-browser__pokemon-image";
    image.src = getFrontSpritePath(matchEntry.speciesId, matchEntry.rawFormIndex);
    image.alt = matchEntry.pokedexForm > 0
      ? matchEntry.name + " (" + matchEntry.formName + ")"
      : matchEntry.name;
    image.loading = "lazy";
    image.addEventListener("error", function () {
      image.classList.add("is-hidden");
      fallback.classList.remove("is-hidden");
    });

    var fallback = document.createElement("div");
    fallback.className = "dex-card__image-fallback is-hidden";
    fallback.textContent = getFormSpriteId(matchEntry.speciesId, matchEntry.rawFormIndex);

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

    return card;
  }

  function buildPokemonSection(groupKey, matches) {
    var section = document.createElement("section");
    section.className = "egg-group-browser__panel egg-group-browser__pokemon-panel";

    var header = document.createElement("div");
    header.className = "dex-generation__header";

    var title = document.createElement("h3");
    title.className = "egg-group-browser__panel-title";
    title.textContent = "Pokemon In This Egg Group";

    var count = document.createElement("p");
    count.className = "dex-generation__count";
    count.textContent = matches.length + " Pokemon form" + (matches.length === 1 ? "" : "s");

    header.appendChild(title);
    header.appendChild(count);
    section.appendChild(header);

    if (!matches.length) {
      var empty = document.createElement("p");
      empty.className = "egg-group-browser__empty";
      empty.textContent = "No Pokemon forms currently list this egg group.";
      section.appendChild(empty);
      return section;
    }

    var grid = document.createElement("div");
    grid.className = "dex-grid egg-group-browser__pokemon-grid";
    matches.forEach(function (matchEntry) {
      grid.appendChild(buildPokemonCard(matchEntry));
    });

    section.appendChild(grid);
    return section;
  }

  function buildDetailPanel(groupKey) {
    var detail = document.createElement("section");
    detail.className = "egg-group-browser__detail";
    var pokemonMatches = getEggGroupPokemonMatches(groupKey);

    var hero = document.createElement("div");
    hero.className = "egg-group-browser__hero";

    var heroIcon = document.createElement("div");
    heroIcon.className = "egg-group-browser__hero-icon";
    heroIcon.appendChild(buildEggGroupIcon(groupKey));

    var heroCopy = document.createElement("div");
    heroCopy.className = "egg-group-browser__hero-copy";

    var eyebrow = document.createElement("p");
    eyebrow.className = "egg-group-browser__eyebrow";
    eyebrow.textContent = "Breeding and Battle Effects";

    var title = document.createElement("h2");
    title.className = "egg-group-browser__title";
    title.textContent = getEggGroupDisplayName(groupKey);

    var meta = buildMetaTags(groupKey);

    heroCopy.appendChild(eyebrow);
    heroCopy.appendChild(title);
    if (meta.childNodes.length) {
      heroCopy.appendChild(meta);
    }

    hero.appendChild(heroIcon);
    hero.appendChild(heroCopy);

    var panelGrid = document.createElement("div");
    panelGrid.className = "egg-group-browser__panel-grid";
    panelGrid.appendChild(buildCompatibilitySection(groupKey));
    panelGrid.appendChild(buildEffectsSection(groupKey));

    detail.appendChild(hero);
    detail.appendChild(panelGrid);
    detail.appendChild(buildPokemonSection(groupKey, pokemonMatches));
    return detail;
  }

  function renderEggGroupBrowser() {
    var mount = document.getElementById("egg-group-browser-page");
    if (!mount) return;

    var selectedGroupKey = getSelectedGroupId();
    var fragment = document.createDocumentFragment();
    fragment.appendChild(buildSidebar(selectedGroupKey));
    fragment.appendChild(buildDetailPanel(selectedGroupKey));
    mount.replaceChildren(fragment);
    document.title = getEggGroupDisplayName(selectedGroupKey) + " Egg Group | Pokemon | Dragonscale Documentation";
  }

  window.addEventListener("hashchange", renderEggGroupBrowser);
  document.addEventListener("DOMContentLoaded", renderEggGroupBrowser);
})();
