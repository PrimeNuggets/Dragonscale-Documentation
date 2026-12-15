(function () {
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];

  var TYPE_TRAITS = {
    ELECTRIC: {
      title: "Special Traits",
      entries: [
        "Naturally immune to Paralysis."
      ]
    },
    FIRE: {
      title: "Special Traits",
      entries: [
        "Naturally immune to Burn."
      ]
    },
    GRASS: {
      title: "Special Traits",
      entries: [
        "Naturally immune to Spore Moves (Ex: Stun Spore)."
      ]
    },
    ICE: {
      title: "Special Traits",
      entries: [
        "Naturally immune to Frostbite and Freeze."
      ]
    },
    POISON: {
      title: "Special Traits",
      entries: [
        "Naturally immune to the poison status."
      ]
    },
    STEEL: {
      title: "Special Traits",
      entries: [
        "Naturally immune to the poison status."
      ]
    },
    STELLAR: {
      title: "Stellar Properties",
      entries: [
        "Uniquely, the Stellar type has no defensive properties, as a Stellar-type Tera Pokemon will always retain its original type's defensive characteristics.",
        "Outside of Terastallizing, any attempts to change a Pokemon's type into the Stellar type (such as the moves Conversion 2 or Reflect Type) will fail.",
        "Becoming Stellar-type is a form of Terastalization and as such, Stellar-type Pokemon are in practice always weak to Stellar-type moves, in addition to any weaknesses of their original type.",
        "When a Pokemon Terastallizes into the Stellar type, it gains an attack boost for every move's type, but only once per type; 2x for the Pokemon's original types and 1.2x (4915/4096) for every other type, including Stellar.",
        "After a move is used, no other moves of that same type will receive this boost from being Terastallized."
      ],
      source: {
        href: "https://bulbapedia.bulbagarden.net/wiki/Stellar_(type)",
        label: "Bulbapedia: Stellar (type)"
      }
    }
  };

  function normalizeTypeId(value) {
    return String(value || "").trim().toUpperCase();
  }

  function toDisplayName(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/(^|[\s/-])([a-z])/g, function (match, prefix, letter) {
        return prefix + letter.toUpperCase();
      });
  }

  function getTypeIndex() {
    return window.dragonscaleData &&
      window.dragonscaleData.typeIndex &&
      Array.isArray(window.dragonscaleData.typeIndex.types)
      ? window.dragonscaleData.typeIndex
      : null;
  }

  function getTypes() {
    var typeIndex = getTypeIndex();
    return typeIndex ? typeIndex.types : [];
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

  function formatTypes(value) {
    return String(value || "")
      .split(",")
      .map(function (typeId) {
        return normalizeTypeId(typeId);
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
    return left.name.localeCompare(right.name);
  }

  function findTypeEntry(typeId) {
    var targetId = normalizeTypeId(typeId);
    return getTypes().find(function (entry) {
      return normalizeTypeId(entry.typeId) === targetId;
    }) || null;
  }

  function getTypeSheetColumn(typeCount) {
    if (typeCount <= 2) return TYPE_SHEET_COLUMNS[0];
    if (typeCount <= 4) return TYPE_SHEET_COLUMNS[1];
    return TYPE_SHEET_COLUMNS[2];
  }

  function buildTypeBadge(typeId, typeCount) {
    var typeEntry = findTypeEntry(typeId);
    if (typeEntry && Number.isInteger(typeEntry.iconPosition)) {
      var sprite = document.createElement("span");
      var column = getTypeSheetColumn(typeCount || 1);
      sprite.className = "type-sprite";
      sprite.setAttribute("role", "img");
      sprite.setAttribute("aria-label", toDisplayName(typeId) + " type");
      sprite.style.width = column.width + "px";
      sprite.style.height = TYPE_SHEET_ROW_HEIGHT + "px";
      sprite.style.backgroundImage = "url('" + TYPE_SHEET_PATH + "')";
      sprite.style.backgroundPosition =
        "-" + column.x + "px -" + (typeEntry.iconPosition * TYPE_SHEET_ROW_HEIGHT) + "px";
      return sprite;
    }

    var fallback = document.createElement("span");
    fallback.className = "type-badge";
    fallback.textContent = toDisplayName(typeId);
    return fallback;
  }

  function getSelectedTypeId() {
    var hashTypeId = normalizeTypeId(window.location.hash.replace(/^#/, ""));
    if (hashTypeId && findTypeEntry(hashTypeId)) {
      return hashTypeId;
    }
    var firstType = getTypes()[0];
    return firstType ? firstType.typeId : "";
  }

  function setSelectedType(typeId) {
    var normalizedTypeId = normalizeTypeId(typeId);
    if (!normalizedTypeId) return;
    if (window.location.hash === "#" + normalizedTypeId) {
      renderTypeBrowser();
      return;
    }
    window.location.hash = normalizedTypeId;
  }

  function buildTypeButton(typeEntry, selectedTypeId) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "type-browser__button";
    button.title = typeEntry.name;
    button.setAttribute("aria-label", "View " + typeEntry.name + " type");
    if (normalizeTypeId(typeEntry.typeId) === normalizeTypeId(selectedTypeId)) {
      button.classList.add("is-selected");
      button.setAttribute("aria-current", "true");
    }

    button.appendChild(buildTypeBadge(typeEntry.typeId, 1));
    button.addEventListener("click", function () {
      setSelectedType(typeEntry.typeId);
    });
    return button;
  }

  function buildTypeSelector(selectedTypeId) {
    var sidebar = document.createElement("aside");
    sidebar.className = "type-browser__sidebar";

    var title = document.createElement("h2");
    title.className = "type-browser__sidebar-title";
    title.textContent = "All Types";

    var list = document.createElement("div");
    list.className = "type-browser__list";

    getTypes().forEach(function (typeEntry) {
      list.appendChild(buildTypeButton(typeEntry, selectedTypeId));
    });

    sidebar.appendChild(title);
    sidebar.appendChild(list);
    return sidebar;
  }

  function buildTypeToken(typeId) {
    var typeEntry = findTypeEntry(typeId);
    if (!typeEntry) {
      var fallback = document.createElement("span");
      fallback.className = "type-browser__empty";
      fallback.textContent = toDisplayName(typeId);
      return fallback;
    }

    var button = document.createElement("button");
    button.type = "button";
    button.className = "type-browser__matchup-button";
    button.title = typeEntry.name;
    button.setAttribute("aria-label", "View " + typeEntry.name + " type");
    button.appendChild(buildTypeBadge(typeEntry.typeId, 1));
    button.addEventListener("click", function () {
      setSelectedType(typeEntry.typeId);
    });
    return button;
  }

  function buildMatchupGroup(titleText, typeIds) {
    var group = document.createElement("article");
    group.className = "type-browser__matchup-group";

    var title = document.createElement("h4");
    title.className = "type-browser__matchup-title";
    title.textContent = titleText;

    var content = document.createElement("div");
    content.className = "type-browser__token-list";

    if (typeIds.length) {
      typeIds.forEach(function (typeId) {
        content.appendChild(buildTypeToken(typeId));
      });
    } else {
      var empty = document.createElement("p");
      empty.className = "type-browser__empty";
      empty.textContent = "None";
      content.appendChild(empty);
    }

    group.appendChild(title);
    group.appendChild(content);
    return group;
  }

  function computeOffensiveMatchups(typeEntry) {
    var typeId = normalizeTypeId(typeEntry.typeId);
    var superEffective = [];
    var resisted = [];
    var noEffect = [];

    getTypes().forEach(function (targetType) {
      var targetId = normalizeTypeId(targetType.typeId);
      if (targetType.immunities.indexOf(typeId) !== -1) {
        noEffect.push(targetId);
        return;
      }
      if (targetType.weaknesses.indexOf(typeId) !== -1) {
        superEffective.push(targetId);
        return;
      }
      if (targetType.resistances.indexOf(typeId) !== -1) {
        resisted.push(targetId);
      }
    });

    return {
      superEffective: superEffective,
      resisted: resisted,
      noEffect: noEffect
    };
  }

  function getTypePokemonMatches(typeId) {
    var targetTypeId = normalizeTypeId(typeId);
    var matches = [];
    var seen = new Set();

    getPokemonData().forEach(function (speciesEntry) {
      getFormEntries(speciesEntry).forEach(function (formEntry) {
        var formTypes = formatTypes(formEntry.fields && formEntry.fields.Types);
        if (formTypes.indexOf(targetTypeId) === -1) return;

        var matchKey = String(speciesEntry.speciesId || "") + ":" +
          String(normalizeFormIndex(formEntry.pokedexForm));
        if (seen.has(matchKey)) return;
        seen.add(matchKey);

        matches.push({
          speciesId: speciesEntry.speciesId,
          nationalDex: Number(speciesEntry.nationalDex) || 0,
          name: speciesEntry.name || toDisplayName(speciesEntry.speciesId),
          pokedexForm: normalizeFormIndex(formEntry.pokedexForm),
          rawFormIndex: normalizeFormIndex(formEntry.rawFormIndex),
          formName: getFormDisplayName(formEntry),
          fields: formEntry.fields || {}
        });
      });
    });

    matches.sort(sortMatchEntries);
    return matches;
  }

  function buildPokemonCard(matchEntry) {
    var card = document.createElement("article");
    card.className = "dex-card type-browser__pokemon-card";

    var imageWrap = document.createElement("div");
    imageWrap.className = "dex-card__image-wrap type-browser__pokemon-image-wrap";

    var image = document.createElement("img");
    image.className = "dex-card__image type-browser__pokemon-image";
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

    var cardTypes = document.createElement("div");
    cardTypes.className = "dex-card__types";
    var formTypes = formatTypes(matchEntry.fields && matchEntry.fields.Types);
    formTypes.forEach(function (formTypeId) {
      cardTypes.appendChild(buildTypeBadge(formTypeId, formTypes.length));
    });

    card.appendChild(imageWrap);
    card.appendChild(dexNumber);
    card.appendChild(title);
    if (matchEntry.pokedexForm > 0) {
      var form = document.createElement("p");
      form.className = "dex-card__form";
      form.textContent = matchEntry.formName;
      card.appendChild(form);
    }
    card.appendChild(cardTypes);

    return card;
  }

  function buildPokemonSection(typeEntry, matches) {
    var section = document.createElement("section");
    section.className = "type-browser__panel type-browser__pokemon-panel";

    var header = document.createElement("div");
    header.className = "dex-generation__header";

    var title = document.createElement("h3");
    title.className = "type-browser__panel-title";
    title.textContent = "Pokemon With This Type";

    var count = document.createElement("p");
    count.className = "dex-generation__count";
    count.textContent = matches.length + " Pokemon form" + (matches.length === 1 ? "" : "s");

    header.appendChild(title);
    header.appendChild(count);
    section.appendChild(header);

    if (!matches.length) {
      var empty = document.createElement("p");
      empty.className = "type-browser__empty";
      empty.textContent = "No Pokemon forms currently list this type.";
      section.appendChild(empty);
      return section;
    }

    var grid = document.createElement("div");
    grid.className = "dex-grid type-browser__pokemon-grid";
    matches.forEach(function (matchEntry) {
      grid.appendChild(buildPokemonCard(matchEntry));
    });
    section.appendChild(grid);
    return section;
  }

  function buildTraitSection(typeEntry) {
    var traitData = TYPE_TRAITS[normalizeTypeId(typeEntry.typeId)];
    if (!traitData) return null;

    var section = document.createElement("section");
    section.className = "type-browser__panel type-browser__panel--notes";

    var title = document.createElement("h3");
    title.className = "type-browser__panel-title";
    title.textContent = traitData.title;

    var list = document.createElement("div");
    list.className = "type-browser__notes";

    traitData.entries.forEach(function (entryText) {
      var note = document.createElement("p");
      note.className = "type-browser__note";
      note.textContent = entryText;
      list.appendChild(note);
    });

    section.appendChild(title);
    section.appendChild(list);

    if (traitData.source) {
      var source = document.createElement("a");
      source.className = "type-browser__source-link";
      source.href = traitData.source.href;
      source.target = "_blank";
      source.rel = "noreferrer";
      source.textContent = traitData.source.label;
      section.appendChild(source);
    }

    return section;
  }

  function buildTypeDetail(typeEntry) {
    var detail = document.createElement("section");
    detail.className = "type-browser__detail";
    var pokemonMatches = getTypePokemonMatches(typeEntry.typeId);

    var hero = document.createElement("div");
    hero.className = "type-browser__hero";

    var heroIcon = document.createElement("div");
    heroIcon.className = "type-browser__hero-icon";
    heroIcon.appendChild(buildTypeBadge(typeEntry.typeId, 1));

    var heroCopy = document.createElement("div");
    heroCopy.className = "type-browser__hero-copy";

    var eyebrow = document.createElement("p");
    eyebrow.className = "type-browser__eyebrow";
    eyebrow.textContent = "Type Matchups";

    var title = document.createElement("h2");
    title.className = "type-browser__title";
    title.textContent = typeEntry.name;

    var tags = document.createElement("div");
    tags.className = "type-browser__meta";
    if (typeEntry.isSpecialType) {
      var specialTag = document.createElement("span");
      specialTag.className = "type-browser__meta-tag";
      specialTag.textContent = "Special Type";
      tags.appendChild(specialTag);
    }
    if (typeEntry.isPseudoType) {
      var pseudoTag = document.createElement("span");
      pseudoTag.className = "type-browser__meta-tag";
      pseudoTag.textContent = "Pseudo Type";
      tags.appendChild(pseudoTag);
    }

    heroCopy.appendChild(eyebrow);
    heroCopy.appendChild(title);
    if (tags.childNodes.length) {
      heroCopy.appendChild(tags);
    }

    hero.appendChild(heroIcon);
    hero.appendChild(heroCopy);

    var offensive = computeOffensiveMatchups(typeEntry);
    var matchupGrid = document.createElement("div");
    matchupGrid.className = "type-browser__matchup-grid";

    var offensivePanel = document.createElement("section");
    offensivePanel.className = "type-browser__panel";
    var offensiveTitle = document.createElement("h3");
    offensiveTitle.className = "type-browser__panel-title";
    offensiveTitle.textContent = "Offensive Matchups";
    offensivePanel.appendChild(offensiveTitle);
    offensivePanel.appendChild(
      buildMatchupGroup("Super Effective Against", offensive.superEffective)
    );
    offensivePanel.appendChild(
      buildMatchupGroup("Not Very Effective Against", offensive.resisted)
    );
    offensivePanel.appendChild(
      buildMatchupGroup("No Effect Against", offensive.noEffect)
    );

    var defensivePanel = document.createElement("section");
    defensivePanel.className = "type-browser__panel";
    var defensiveTitle = document.createElement("h3");
    defensiveTitle.className = "type-browser__panel-title";
    defensiveTitle.textContent = "Defensive Matchups";
    defensivePanel.appendChild(defensiveTitle);

    if (normalizeTypeId(typeEntry.typeId) === "STELLAR") {
      var stellarNote = document.createElement("p");
      stellarNote.className = "type-browser__panel-copy";
      stellarNote.textContent =
        "Stellar does not define a standalone defensive chart. Its defensive behavior depends on the Pokemon's original type while Terastallized.";
      defensivePanel.appendChild(stellarNote);
    }

    defensivePanel.appendChild(
      buildMatchupGroup("Weak To", typeEntry.weaknesses || [])
    );
    defensivePanel.appendChild(
      buildMatchupGroup("Resists", typeEntry.resistances || [])
    );
    defensivePanel.appendChild(
      buildMatchupGroup("Immune To", typeEntry.immunities || [])
    );

    matchupGrid.appendChild(offensivePanel);
    matchupGrid.appendChild(defensivePanel);

    detail.appendChild(hero);
    detail.appendChild(matchupGrid);

    var traitSection = buildTraitSection(typeEntry);
    if (traitSection) {
      detail.appendChild(traitSection);
    }

    detail.appendChild(buildPokemonSection(typeEntry, pokemonMatches));

    return detail;
  }

  function renderTypeBrowser() {
    var mount = document.getElementById("type-browser-page");
    if (!mount) return;

    var selectedTypeId = getSelectedTypeId();
    var selectedType = findTypeEntry(selectedTypeId);
    if (!selectedType) {
      mount.replaceChildren();
      return;
    }

    var fragment = document.createDocumentFragment();
    fragment.appendChild(buildTypeSelector(selectedType.typeId));
    fragment.appendChild(buildTypeDetail(selectedType));
    mount.replaceChildren(fragment);
    document.title = selectedType.name + " Type | Pokemon | Dragonscale Documentation";
  }

  window.addEventListener("hashchange", renderTypeBrowser);
  document.addEventListener("DOMContentLoaded", renderTypeBrowser);
})();
