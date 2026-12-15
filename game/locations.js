(function () {
  var TYPE_SHEET_PATH = "../assets/graphics/UI/types.png";
  var FRONT_SPRITE_PATH = "../assets/graphics/Pokemon/Front/";
  var TYPE_SHEET_ROW_HEIGHT = 28;
  var TYPE_SHEET_COLUMNS = [
    { x: 2, width: 60 },
    { x: 66, width: 30 },
    { x: 99, width: 30 }
  ];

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

  function getPokemonDexData() {
    return window.dragonscaleData &&
      window.dragonscaleData.pokemonIndex &&
      Array.isArray(window.dragonscaleData.pokemonIndex.pokemon)
      ? window.dragonscaleData.pokemonIndex.pokemon
      : [];
  }

  function getRegionalDexData() {
    return window.dragonscaleData &&
      window.dragonscaleData.regionalDexIndex &&
      Array.isArray(window.dragonscaleData.regionalDexIndex.regions)
      ? window.dragonscaleData.regionalDexIndex.regions
      : [];
  }

  function findPokemonEntry(speciesId) {
    var normalizedId = String(speciesId || "").trim().toUpperCase();
    if (!normalizedId) return null;
    return (
      getPokemonDexData().find(function (entry) {
        return String(entry.speciesId || "").toUpperCase() === normalizedId;
      }) || null
    );
  }

  function normalizeFormIndex(value) {
    var formIndex = Number(value);
    if (!Number.isInteger(formIndex) || formIndex < 0) return 0;
    return formIndex;
  }

  function parseRegionalDexReference(dexEntry) {
    var dexEntryId = String(dexEntry && (dexEntry.dexEntryId || dexEntry.speciesId) || "").trim();
    var speciesId = String(dexEntry && dexEntry.speciesId || dexEntryId).trim();
    var rawFormIndex = normalizeFormIndex(dexEntry && dexEntry.rawFormIndex);

    if ((!speciesId || speciesId === dexEntryId) && dexEntryId.indexOf("_") > -1) {
      var parts = dexEntryId.split("_");
      var maybeFormIndex = parts[parts.length - 1];
      if (/^\d+$/.test(maybeFormIndex)) {
        rawFormIndex = normalizeFormIndex(maybeFormIndex);
        speciesId = parts.slice(0, -1).join("_");
      }
    }

    return {
      dexEntryId: dexEntryId || speciesId,
      speciesId: speciesId,
      rawFormIndex: rawFormIndex
    };
  }

  function findFormEntryByRawIndex(pokemonEntry, rawFormIndex) {
    var targetRawForm = normalizeFormIndex(rawFormIndex);
    if (!pokemonEntry || !Array.isArray(pokemonEntry.forms) || targetRawForm <= 0) return null;
    return (
      pokemonEntry.forms.find(function (formEntry) {
        return normalizeFormIndex(formEntry.rawFormIndex) === targetRawForm;
      }) || null
    );
  }

  function getFormDisplayName(formEntry) {
    if (!formEntry) return "Base";
    var explicitName = String(formEntry.formName || "").trim();
    if (explicitName && explicitName !== "Base") {
      return explicitName;
    }
    var fieldName = String(formEntry.fields && formEntry.fields.FormName || "").trim();
    return fieldName || "Base";
  }

  function buildRegionalDexDisplayEntry(dexEntry) {
    var regionalReference = parseRegionalDexReference(dexEntry);
    var pokemonEntry = findPokemonEntry(regionalReference.speciesId);
    if (!pokemonEntry) {
      return {
        speciesId: regionalReference.speciesId,
        dexEntryId: regionalReference.dexEntryId,
        rawFormIndex: regionalReference.rawFormIndex,
        pokedexForm: 0,
        name: regionalReference.dexEntryId,
        formName: "",
        fields: {},
        nationalDex: null
      };
    }

    var formEntry = findFormEntryByRawIndex(pokemonEntry, regionalReference.rawFormIndex);
    var activeFields = formEntry ? formEntry.fields : pokemonEntry.fields;
    return {
      speciesId: pokemonEntry.speciesId,
      dexEntryId: regionalReference.dexEntryId,
      rawFormIndex: formEntry ? normalizeFormIndex(formEntry.rawFormIndex) : 0,
      pokedexForm: formEntry ? normalizeFormIndex(formEntry.pokedexForm) : 0,
      name: pokemonEntry.name,
      formName: formEntry ? getFormDisplayName(formEntry) : "",
      fields: activeFields || {},
      nationalDex: pokemonEntry.nationalDex
    };
  }

  function formatRegionalDexNumber(regionalDexNumber, speciesCount) {
    var width = Math.max(3, String(speciesCount || 0).length);
    return "#" + String(regionalDexNumber).padStart(width, "0");
  }

  function buildDetailsUrl(displayEntry, regionKey) {
    var url =
      "../pokemon/details.html?speciesId=" +
      encodeURIComponent(displayEntry.speciesId) +
      "&dex=" +
      encodeURIComponent(regionKey);
    if (displayEntry.pokedexForm > 0) {
      url += "&form=" + encodeURIComponent(String(displayEntry.pokedexForm));
    }
    return url;
  }

  function buildRegionCard(regionEntry, dexEntry) {
    var displayEntry = buildRegionalDexDisplayEntry(dexEntry);
    var card = document.createElement("article");
    card.className = "dex-card";

    var imageWrap = document.createElement("div");
    imageWrap.className = "dex-card__image-wrap";

    var image = document.createElement("img");
    image.className = "dex-card__image";
    image.src = FRONT_SPRITE_PATH + displayEntry.dexEntryId + ".png";
    image.alt = displayEntry.formName
      ? displayEntry.name + " (" + displayEntry.formName + ")"
      : displayEntry.name;
    image.loading = "lazy";

    var fallback = document.createElement("div");
    fallback.className = "dex-card__image-fallback is-hidden";
    fallback.textContent = displayEntry.dexEntryId;

    image.addEventListener("error", function () {
      image.classList.add("is-hidden");
      fallback.classList.remove("is-hidden");
    });

    imageWrap.appendChild(image);
    imageWrap.appendChild(fallback);

    var dexNumber = document.createElement("p");
    dexNumber.className = "dex-card__number";
    dexNumber.textContent = formatRegionalDexNumber(
      dexEntry.regionalDex,
      regionEntry.speciesCount
    );

    var title = document.createElement("h2");
    title.className = "dex-card__name";

    var titleLink = document.createElement("a");
    titleLink.className = "dex-card__name-link";
    titleLink.href = buildDetailsUrl(displayEntry, regionEntry.key);
    titleLink.textContent = displayEntry.name;
    title.appendChild(titleLink);

    var form = null;
    if (displayEntry.formName) {
      form = document.createElement("p");
      form.className = "dex-card__form";
      form.textContent = displayEntry.formName;
    }

    var typeList = document.createElement("div");
    typeList.className = "dex-card__types";
    if (displayEntry.nationalDex !== null) {
      var types = formatTypes(displayEntry.fields && displayEntry.fields.Types);
      types.forEach(function (typeId) {
        typeList.appendChild(buildTypeBadge(typeId, types.length));
      });
    } else {
      var empty = document.createElement("span");
      empty.className = "dex-empty-value";
      empty.textContent = "Type data unavailable";
      typeList.appendChild(empty);
    }

    card.appendChild(imageWrap);
    card.appendChild(dexNumber);
    card.appendChild(title);
    if (form) {
      card.appendChild(form);
    }
    card.appendChild(typeList);
    return card;
  }

  function buildRegionSection(regionEntry) {
    var section = document.createElement("section");
    section.className = "dex-generation";
    section.id = "region-" + regionEntry.key;

    var header = document.createElement("div");
    header.className = "dex-generation__header";

    var heading = document.createElement("h2");
    heading.className = "dex-generation__title";
    heading.textContent = regionEntry.name;

    var count = document.createElement("p");
    count.className = "dex-generation__count";
    count.textContent = regionEntry.speciesCount + " species";

    var grid = document.createElement("div");
    grid.className = "dex-grid";
    regionEntry.entries.forEach(function (dexEntry) {
      grid.appendChild(buildRegionCard(regionEntry, dexEntry));
    });

    header.appendChild(heading);
    header.appendChild(count);
    section.appendChild(header);
    section.appendChild(grid);
    return section;
  }

  function buildRegionIndex(regions) {
    var nav = document.createElement("nav");
    nav.className = "regional-dex-index";
    nav.setAttribute("aria-label", "Regional dex shortcuts");

    regions.forEach(function (regionEntry) {
      var link = document.createElement("a");
      link.className = "regional-dex-index__link";
      link.href = "#region-" + regionEntry.key;
      link.textContent = regionEntry.name;
      nav.appendChild(link);
    });

    return nav;
  }

  function renderLocationsPage() {
    var mount = document.getElementById("locations-regions");
    if (!mount) return;

    var regions = getRegionalDexData();
    if (!regions.length) {
      var empty = document.createElement("p");
      empty.className = "dex-empty";
      empty.textContent = "No regional dex data is available.";
      mount.appendChild(empty);
      return;
    }

    mount.appendChild(buildRegionIndex(regions));
    regions.forEach(function (regionEntry) {
      mount.appendChild(buildRegionSection(regionEntry));
    });
  }

  document.addEventListener("DOMContentLoaded", renderLocationsPage);
})();
