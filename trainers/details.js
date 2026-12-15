(function () {
  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });

  function getDocs() {
    return window.dragonscaleTrainerBlueprintDocs || null;
  }

  function getPokemonIndex() {
    return window.dragonscaleData &&
      window.dragonscaleData.pokemonIndex &&
      Array.isArray(window.dragonscaleData.pokemonIndex.pokemon)
      ? window.dragonscaleData.pokemonIndex
      : null;
  }

  function getPokemonEntry(speciesId) {
    var pokemonIndex = getPokemonIndex();
    var normalizedSpeciesId = String(speciesId || "").trim().toUpperCase();
    if (!pokemonIndex || !normalizedSpeciesId) return null;

    var position = pokemonIndex.pokemonBySpeciesId &&
      pokemonIndex.pokemonBySpeciesId[normalizedSpeciesId];
    if (!position) return null;

    return pokemonIndex.pokemon[position - 1] || null;
  }

  function getBasePokemonFields(entry) {
    if (!entry) return {};

    var baseForm = Array.isArray(entry.forms)
      ? entry.forms.find(function (form) {
          return Number(form && form.rawFormIndex) === 0;
        }) || entry.forms[0]
      : null;

    return baseForm && baseForm.fields
      ? baseForm.fields
      : entry.fields || {};
  }

  function parseIdList(value) {
    return String(value || "")
      .split(",")
      .map(function (item) {
        return String(item || "").trim();
      })
      .filter(Boolean);
  }

  function hasPokemonFlag(fields, targetFlag) {
    var normalizedTarget = String(targetFlag || "").trim().toUpperCase();
    if (!normalizedTarget) return false;

    return parseIdList(fields && fields.Flags).some(function (flag) {
      return String(flag || "").trim().toUpperCase() === normalizedTarget;
    });
  }

  function buildInterestPokemonModel(interest) {
    var docs = getDocs();
    var speciesId = String(interest && interest.speciesId || "").trim().toUpperCase();
    var pokemonEntry = getPokemonEntry(speciesId);
    var fields = getBasePokemonFields(pokemonEntry);
    var kindLabel = hasPokemonFlag(fields, "MYTHICAL")
      ? "Mythical"
      : hasPokemonFlag(fields, "LEGENDARY")
        ? "Legendary"
        : "Interest";

    return {
      speciesId: speciesId,
      name: pokemonEntry && pokemonEntry.name
        ? pokemonEntry.name
        : (interest && interest.name) || docs.formatIdText(speciesId),
      nationalDex: pokemonEntry && pokemonEntry.nationalDex ? pokemonEntry.nationalDex : null,
      types: parseIdList(fields.Types),
      interestKindLabel: kindLabel
    };
  }

  function createChip(text, modifierClass, href) {
    var docs = getDocs();
    var element = href
      ? document.createElement("a")
      : docs.createElement("span");

    element.className = "trainer-detail__chip";
    if (modifierClass) {
      element.className += " " + modifierClass;
    }
    element.textContent = text;

    if (href) {
      element.href = href;
    }

    return element;
  }

  function createFact(label, value, modifierClass) {
    var docs = getDocs();
    var item = docs.createElement("div", "trainer-detail__fact");
    if (modifierClass) {
      item.className += " " + modifierClass;
    }

    item.appendChild(docs.createElement("p", "trainer-detail__fact-label", label));

    var valueElement = docs.createElement("div", "trainer-detail__fact-value");
    if (value && value.nodeType) {
      valueElement.appendChild(value);
    } else {
      valueElement.textContent = value === null || value === undefined || value === ""
        ? "N/A"
        : String(value);
    }

    item.appendChild(valueElement);
    return item;
  }

  function buildTypeRow(types) {
    var docs = getDocs();
    if (!Array.isArray(types) || !types.length) return null;

    var row = docs.createElement("div", "trainer-detail__type-row");
    types.forEach(function (typeId) {
      var link = document.createElement("a");
      link.className = "trainer-detail__type-link";
      link.href = docs.buildTypeUrl(typeId);
      link.appendChild(docs.buildTypeBadge(typeId, types.length));
      row.appendChild(link);
    });

    return row;
  }

  function buildBackLink(entry) {
    var docs = getDocs();
    var pageInfo = docs.getPageInfo(entry && entry.pageKey);
    var link = docs.createElement(
      "a",
      "trainer-detail__back-link",
      "Back to " + pageInfo.label
    );
    link.href = docs.buildTrainerPageUrl(entry && entry.pageKey);
    return link;
  }

  function buildHeroArt(entry, trainerClassRecord) {
    var docs = getDocs();
    var panel = docs.createElement("section", "trainer-detail__panel trainer-detail__panel--art");
    var imageWrap = docs.createElement("div", "trainer-detail__image-wrap");
    var spriteFile = trainerClassRecord && trainerClassRecord.spriteFile;

    if (spriteFile) {
      var image = docs.createElement("img", "trainer-detail__image");
      image.src = docs.buildTrainerSpriteUrl(spriteFile);
      image.alt = entry.displayName + " trainer art";
      image.loading = "lazy";
      image.addEventListener("error", function () {
        imageWrap.replaceChildren(
          docs.createElement("p", "trainer-detail__image-fallback", entry.displayName)
        );
      });
      imageWrap.appendChild(image);
    } else {
      imageWrap.appendChild(
        docs.createElement("p", "trainer-detail__image-fallback", entry.displayName)
      );
    }

    panel.appendChild(imageWrap);

    var caption = docs.createElement(
      "p",
      "trainer-detail__art-note",
      entry.trainerClass && entry.trainerClass.label
        ? entry.trainerClass.label
        : docs.formatIdText(entry.trainerTypeId)
    );
    panel.appendChild(caption);
    return panel;
  }

  function buildRuleChips(entry) {
    var docs = getDocs();
    var rules = entry && entry.rules ? entry.rules : {};
    var row = docs.createElement("div", "trainer-detail__chip-row");

    row.appendChild(createChip(
      rules.onlyFinalStageSpecies ? "Final-stage only" : "Mixed-stage pool",
      rules.onlyFinalStageSpecies
        ? "trainer-detail__chip--rule-active"
        : "trainer-detail__chip--rule-inactive"
    ));
    row.appendChild(createChip(
      rules.scalesOnInitialization ? "Scales on initialization" : "Static initialization",
      rules.scalesOnInitialization
        ? "trainer-detail__chip--rule-active"
        : "trainer-detail__chip--rule-inactive"
    ));
    row.appendChild(createChip(
      rules.evolvesThroughBattlesOrTime ? "Battle/time evolution enabled" : "No growth evolution",
      rules.evolvesThroughBattlesOrTime
        ? "trainer-detail__chip--rule-active"
        : "trainer-detail__chip--rule-inactive"
    ));

    return row;
  }

  function buildHeroSummary(entry, trainerClassRecord) {
    var docs = getDocs();
    var meta = trainerClassRecord && trainerClassRecord.meta ? trainerClassRecord.meta : {};
    var pageInfo = docs.getPageInfo(entry.pageKey);
    var panel = docs.createElement("section", "trainer-detail__panel trainer-detail__panel--summary");

    panel.appendChild(docs.createElement(
      "p",
      "trainer-detail__eyebrow",
      entry.trainerClass && entry.trainerClass.categoryLabel
        ? entry.trainerClass.categoryLabel
        : pageInfo.label
    ));
    panel.appendChild(docs.createElement("h2", "trainer-detail__title", entry.displayName));

    panel.appendChild(docs.createElement(
      "p",
      "trainer-detail__subtitle",
      entry.trainerClass && entry.trainerClass.label
        ? entry.trainerClass.label
        : docs.formatIdText(entry.trainerTypeId)
    ));

    if (entry.internalKey) {
      panel.appendChild(docs.createElement(
        "p",
        "trainer-detail__internal-key",
        "Internal Key: " + entry.internalKey
      ));
    } else if (entry.trainerTypeId) {
      panel.appendChild(docs.createElement(
        "p",
        "trainer-detail__internal-key",
        "Trainer Type: " + entry.trainerTypeId
      ));
    }

    var chipRow = docs.createElement("div", "trainer-detail__chip-row");
    chipRow.appendChild(createChip(pageInfo.label, "trainer-detail__chip--page"));
    if (entry.trainerClass && entry.trainerClass.categoryLabel) {
      chipRow.appendChild(
        createChip(entry.trainerClass.categoryLabel, "trainer-detail__chip--category")
      );
    }
    if (meta.favoriteType) {
      chipRow.appendChild(
        createChip(
          docs.formatIdText(meta.favoriteType) + " Type",
          "trainer-detail__chip--type",
          docs.buildTypeUrl(meta.favoriteType)
        )
      );
    }
    panel.appendChild(chipRow);

    var facts = docs.createElement("div", "trainer-detail__fact-grid");
    facts.appendChild(createFact("Gender", meta.gender || "N/A"));
    facts.appendChild(createFact("Base Money", meta.baseMoney));
    facts.appendChild(createFact("Skill Level", meta.skillLevel));
    facts.appendChild(createFact("Battle Theme", meta.battleBgm, "trainer-detail__fact--wide"));
    facts.appendChild(createFact("Victory Theme", meta.victoryBgm, "trainer-detail__fact--wide"));
    facts.appendChild(createFact(
      "PC Boxes",
      entry.summary && entry.summary.boxCount
    ));
    facts.appendChild(createFact(
      "Stored Pokemon",
      entry.summary && entry.summary.pokemonCount
    ));
    facts.appendChild(createFact(
      "Bag Slots",
      entry.summary && entry.summary.bagEntryCount
    ));
    facts.appendChild(createFact(
      "Bag Item Total",
      entry.summary && entry.summary.bagItemCount
    ));
    facts.appendChild(createFact(
      "Interest Targets",
      entry.summary && entry.summary.interestedPokemonCount
    ));
    panel.appendChild(facts);

    var rulesSection = docs.createElement("div", "trainer-detail__rule-section");
    rulesSection.appendChild(docs.createElement("p", "trainer-detail__section-copy", "Blueprint rules"));
    rulesSection.appendChild(buildRuleChips(entry));
    panel.appendChild(rulesSection);

    if (entry.notes) {
      var notes = docs.createElement("div", "trainer-detail__notes");
      notes.appendChild(docs.createElement("h3", "trainer-detail__section-title", "Notes"));
      notes.appendChild(docs.createElement("p", "trainer-detail__section-copy", entry.notes));
      panel.appendChild(notes);
    }

    return panel;
  }

  function buildHero(entry, trainerClassRecord) {
    var docs = getDocs();
    var hero = docs.createElement("section", "trainer-detail__hero");
    hero.appendChild(buildHeroArt(entry, trainerClassRecord));
    hero.appendChild(buildHeroSummary(entry, trainerClassRecord));
    return hero;
  }

  function buildPokemonMedia(pokemon) {
    var docs = getDocs();
    var media = docs.createElement("div", "trainer-detail__pokemon-media");
    var spriteCandidates = typeof docs.buildPokemonSpriteCandidates === "function"
      ? docs.buildPokemonSpriteCandidates(pokemon)
      : [];
    var spriteCandidateIndex = 0;

    if (!spriteCandidates.length) {
      var fallbackSpriteUrl = docs.buildPokemonSpriteUrl(pokemon);
      if (fallbackSpriteUrl) {
        spriteCandidates.push({
          path: fallbackSpriteUrl,
          shadowTint: !!pokemon.isShadowPokemon
        });
      }
    }

    if (!spriteCandidates.length) {
      media.appendChild(
        docs.createElement("p", "trainer-detail__pokemon-fallback", pokemon.speciesId || "Pokemon")
      );
      return media;
    }

    var image = docs.createElement("img", "trainer-detail__pokemon-image");
    image.alt = pokemon.formName && pokemon.formName !== "Base"
      ? pokemon.name + " (" + pokemon.formName + ")"
      : pokemon.name;
    image.loading = "lazy";

    function applySpriteCandidate() {
      var candidate = spriteCandidates[spriteCandidateIndex];
      if (!candidate) return;
      image.classList.toggle("is-shadow-tinted", !!candidate.shadowTint);
      image.src = candidate.path;
    }

    image.addEventListener("error", function () {
      spriteCandidateIndex += 1;
      if (spriteCandidateIndex < spriteCandidates.length) {
        applySpriteCandidate();
        return;
      }
      media.replaceChildren(
        docs.createElement(
          "p",
          "trainer-detail__pokemon-fallback",
          pokemon.speciesId || pokemon.name || "Pokemon"
        )
      );
    });

    applySpriteCandidate();
    media.appendChild(image);
    return media;
  }

  function buildPokemonCard(pokemon) {
    var docs = getDocs();
    var card = docs.createElement("article", "trainer-detail__pokemon-card");
    card.appendChild(buildPokemonMedia(pokemon));

    var copy = docs.createElement("div", "trainer-detail__pokemon-copy");
    var title = docs.createElement("h4", "trainer-detail__pokemon-title");
    var titleLink = docs.createElement("a", "trainer-detail__pokemon-link", pokemon.name);
    titleLink.href = docs.buildPokemonUrl(pokemon.speciesId);
    title.appendChild(titleLink);
    copy.appendChild(title);

    if (pokemon.formName && pokemon.formName !== "Base") {
      copy.appendChild(docs.createElement("p", "trainer-detail__pokemon-form", pokemon.formName));
    }

    if (pokemon.nationalDex) {
      copy.appendChild(docs.createElement(
        "p",
        "trainer-detail__pokemon-meta",
        "#" + String(pokemon.nationalDex).padStart(4, "0")
      ));
    }

    var typeRow = buildTypeRow(pokemon.types);
    if (typeRow) {
      copy.appendChild(typeRow);
    }

    var chipRow = docs.createElement("div", "trainer-detail__chip-row");
    if (pokemon.interestKindLabel) {
      chipRow.appendChild(
        createChip(pokemon.interestKindLabel, "trainer-detail__chip--interest")
      );
    }
    if (pokemon.ability && pokemon.ability.name) {
      chipRow.appendChild(
        createChip(pokemon.ability.name, "trainer-detail__chip--ability")
      );
    }
    if (pokemon.gender) {
      chipRow.appendChild(createChip(pokemon.gender, "trainer-detail__chip--gender"));
    }
    if (pokemon.shiny) {
      chipRow.appendChild(createChip("Shiny", "trainer-detail__chip--shiny"));
    }
    if (pokemon.isShadowPokemon) {
      chipRow.appendChild(createChip("Shadow", "trainer-detail__chip--shadow"));
    }
    if (pokemon.teraType && pokemon.teraType.name) {
      chipRow.appendChild(
        createChip(
          "Tera " + pokemon.teraType.name,
          "trainer-detail__chip--tera"
        )
      );
    }
    if (pokemon.canGmax) {
      chipRow.appendChild(
        createChip(
          pokemon.gmaxFormName ? "G-Max " + pokemon.gmaxFormName : "Gigantamax",
          "trainer-detail__chip--gmax"
        )
      );
    }

    if (chipRow.childNodes.length) {
      copy.appendChild(chipRow);
    }

    if (pokemon.moves && pokemon.moves.length) {
      var moves = docs.createElement("div", "trainer-detail__moves");
      moves.appendChild(docs.createElement("p", "trainer-detail__moves-label", "Moves"));

      var moveList = docs.createElement("div", "trainer-detail__chip-row");
      pokemon.moves.forEach(function (move) {
        moveList.appendChild(
          createChip(move.name || docs.formatIdText(move.moveId), "trainer-detail__chip--move")
        );
      });

      moves.appendChild(moveList);
      copy.appendChild(moves);
    }

    card.appendChild(copy);
    return card;
  }

  function buildBoxSection(entry) {
    var docs = getDocs();
    var section = docs.createElement("section", "trainer-detail__section");
    section.appendChild(docs.createElement("h2", "trainer-detail__section-title", "PC Boxes"));
    section.appendChild(docs.createElement(
      "p",
      "trainer-detail__section-copy",
      "Stored roster pools are grouped by the exported PC box names for this trainer."
    ));

    if (!entry.pcBoxes || !entry.pcBoxes.length) {
      section.appendChild(docs.createElement(
        "p",
        "trainer-detail__empty",
        "No PC boxes were exported for this trainer."
      ));
      return section;
    }

    var list = docs.createElement("div", "trainer-detail__box-list");
    entry.pcBoxes.forEach(function (box) {
      var boxCard = docs.createElement("article", "trainer-detail__box");
      var header = docs.createElement("div", "trainer-detail__box-header");
      header.appendChild(docs.createElement("h3", "trainer-detail__box-title", box.name));
      header.appendChild(docs.createElement(
        "p",
        "trainer-detail__box-count",
        docs.formatCount(box.summary && box.summary.pokemonCount, "Pokemon")
      ));
      boxCard.appendChild(header);

      if (!box.pokemon || !box.pokemon.length) {
        boxCard.appendChild(docs.createElement(
          "p",
          "trainer-detail__empty",
          "This box is currently empty."
        ));
      } else {
        var pokemonGrid = docs.createElement("div", "trainer-detail__pokemon-grid");
        box.pokemon.forEach(function (pokemon) {
          pokemonGrid.appendChild(buildPokemonCard(pokemon));
        });
        boxCard.appendChild(pokemonGrid);
      }

      list.appendChild(boxCard);
    });

    section.appendChild(list);
    return section;
  }

  function buildBagCard(item) {
    var docs = getDocs();
    var card = docs.createElement("article", "trainer-detail__bag-card");
    var media = docs.createElement("div", "trainer-detail__bag-media");
    var iconUrl = docs.buildItemIconUrl(item.itemId);

    if (iconUrl) {
      var image = docs.createElement("img", "trainer-detail__bag-image");
      image.src = iconUrl;
      image.alt = item.name;
      image.loading = "lazy";
      image.addEventListener("error", function () {
        media.replaceChildren(
          docs.createElement("p", "trainer-detail__bag-fallback", item.itemId)
        );
      });
      media.appendChild(image);
    } else {
      media.appendChild(docs.createElement("p", "trainer-detail__bag-fallback", item.itemId));
    }

    card.appendChild(media);

    var copy = docs.createElement("div", "trainer-detail__bag-copy");
    copy.appendChild(docs.createElement("h3", "trainer-detail__bag-title", item.name));
    copy.appendChild(docs.createElement(
      "p",
      "trainer-detail__bag-meta",
      "x" + String(item.quantity) + (item.category ? " | " + docs.formatIdText(item.category) : "")
    ));
    copy.appendChild(docs.createElement("p", "trainer-detail__bag-id", item.itemId));

    if (item.note) {
      copy.appendChild(docs.createElement("p", "trainer-detail__bag-note", item.note));
    }

    card.appendChild(copy);
    return card;
  }

  function buildBagSection(entry) {
    var docs = getDocs();
    var section = docs.createElement("section", "trainer-detail__section");
    section.appendChild(docs.createElement("h2", "trainer-detail__section-title", "Bag"));
    section.appendChild(docs.createElement(
      "p",
      "trainer-detail__section-copy",
      "These are the carried items exported with the trainer blueprint."
    ));

    if (!entry.bag || !entry.bag.length) {
      section.appendChild(docs.createElement(
        "p",
        "trainer-detail__empty",
        "No bag items were exported for this trainer."
      ));
      return section;
    }

    var grid = docs.createElement("div", "trainer-detail__bag-grid");
    entry.bag.forEach(function (item) {
      grid.appendChild(buildBagCard(item));
    });
    section.appendChild(grid);
    return section;
  }

  function buildInterestSection(entry) {
    var docs = getDocs();
    var section = docs.createElement("section", "trainer-detail__section");
    section.appendChild(docs.createElement(
      "h2",
      "trainer-detail__section-title",
      "Legendary/Mythical Interests"
    ));
    section.appendChild(docs.createElement(
      "p",
      "trainer-detail__section-copy",
      "These species are marked as active interests in the trainer blueprint."
    ));

    var interests = Array.isArray(entry && entry.interestedPokemon)
      ? entry.interestedPokemon.slice()
      : [];

    interests.sort(function (left, right) {
      return collator.compare(
        String(left && (left.name || left.speciesId) || ""),
        String(right && (right.name || right.speciesId) || "")
      );
    });

    if (!interests.length) {
      section.appendChild(docs.createElement(
        "p",
        "trainer-detail__empty",
        "No legendary or mythical interests were exported for this trainer."
      ));
      return section;
    }

    var grid = docs.createElement("div", "trainer-detail__pokemon-grid");
    interests.forEach(function (interest) {
      grid.appendChild(buildPokemonCard(buildInterestPokemonModel(interest)));
    });

    section.appendChild(grid);
    return section;
  }

  function renderEmptyState(message) {
    var docs = getDocs();
    var mount = document.getElementById("trainer-detail-page");
    if (!mount) return;

    mount.classList.add("trainer-detail-page");

    var shell = docs.createElement("section", "trainer-detail__panel trainer-detail__panel--empty");
    shell.appendChild(docs.createElement("h2", "trainer-detail__section-title", "Trainer Not Found"));
    shell.appendChild(docs.createElement("p", "trainer-detail__section-copy", message));

    var linkRow = docs.createElement("div", "trainer-detail__chip-row");
    ["league", "rivals", "battle-facility", "enemies", "protagonists"].forEach(function (pageKey) {
      var pageInfo = docs.getPageInfo(pageKey);
      linkRow.appendChild(
        createChip(pageInfo.label, "trainer-detail__chip--page", docs.buildTrainerPageUrl(pageKey))
      );
    });
    shell.appendChild(linkRow);

    mount.replaceChildren(shell);
  }

  function setActivePageLink(pageKey) {
    document.querySelectorAll("[data-trainer-page-link]").forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-trainer-page-link") === pageKey);
    });
  }

  function updatePageMetadata(entry) {
    var docs = getDocs();
    var pageInfo = docs.getPageInfo(entry.pageKey);
    var eyebrow = document.getElementById("trainer-detail-eyebrow");
    var title = document.getElementById("trainer-detail-title");

    if (eyebrow) {
      eyebrow.textContent = pageInfo.eyebrow;
    }

    if (title) {
      title.textContent = entry.displayName;
    }

    document.title = entry.displayName +
      " | " +
      pageInfo.label +
      " | Trainers | Dragonscale Documentation";

    setActivePageLink(entry.pageKey);
  }

  function init() {
    var docs = getDocs();
    var mount = document.getElementById("trainer-detail-page");
    if (!docs || !mount) return;

    mount.classList.add("trainer-detail-page");

    var params = new URLSearchParams(window.location.search);
    var trainerKey = params.get("trainerKey");
    if (!trainerKey) {
      renderEmptyState("Select a trainer from one of the trainer section pages.");
      return;
    }

    var entry = docs.getBlueprintByKey(trainerKey);
    if (!entry) {
      renderEmptyState("This trainer key is not present in the current export file.");
      return;
    }

    updatePageMetadata(entry);

    var trainerClassRecord = docs.getTrainerClassRecord(entry.trainerTypeId);
    mount.replaceChildren(
      buildBackLink(entry),
      buildHero(entry, trainerClassRecord),
      buildInterestSection(entry),
      buildBoxSection(entry),
      buildBagSection(entry)
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
    return;
  }

  init();
})();
