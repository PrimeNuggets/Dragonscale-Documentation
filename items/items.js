(function () {
  var ITEM_ICON_PATH = "../assets/graphics/Items/";
  var ITEM_ICON_FALLBACK = "000.png";
  var CATEGORY_LABELS = {
    general: "General",
    medicine: "Medicine",
    "battle-items": "Battle Items",
    "poke-balls": "Poke Balls",
    "key-items": "Key Items",
    gimmick: "Gimmick Items"
  };
  var FLAG_LABELS = {
    EvolutionStone: "Evolution Stone",
    Berry: "Berry",
    PokeBall: "Poke Ball",
    MegaStone: "Mega Stone",
    MegaRing: "Mega Ring",
    ZCrystal: "Z-Crystal"
  };
  var collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base"
  });

  function getItemData() {
    return window.dragonscaleData &&
      window.dragonscaleData.itemIndex &&
      Array.isArray(window.dragonscaleData.itemIndex.items)
      ? window.dragonscaleData.itemIndex.items
      : [];
  }

  function formatNumber(value) {
    return new Intl.NumberFormat().format(value);
  }

  function formatMoneyLabel(label, value) {
    if (value === undefined || value === null) return null;
    return label + ": " + formatNumber(value);
  }

  function deriveHighlightLabels(item) {
    var highlights = [];
    if (item.meta && item.meta.pocketLabel) {
      highlights.push(item.meta.pocketLabel);
    }

    (item.flags || []).forEach(function (flag) {
      if (FLAG_LABELS[flag] && highlights.indexOf(FLAG_LABELS[flag]) === -1) {
        highlights.push(FLAG_LABELS[flag]);
      }
      if (flag.indexOf("TeraShard_") === 0 && highlights.indexOf("Tera Shard") === -1) {
        highlights.push("Tera Shard");
      }
    });

    if (
      (item.sourceFiles || []).indexOf("items_dynamax.txt") !== -1 &&
      highlights.indexOf("Dynamax") === -1
    ) {
      highlights.push("Dynamax");
    }
    if (
      (item.sourceFiles || []).indexOf("items_terastal.txt") !== -1 &&
      highlights.indexOf("Terastal") === -1
    ) {
      highlights.push("Terastal");
    }
    if (
      (item.sourceFiles || []).indexOf("items_zpower.txt") !== -1 &&
      highlights.indexOf("Z-Power") === -1
    ) {
      highlights.push("Z-Power");
    }

    return highlights.slice(0, 4);
  }

  function buildItemChip(text) {
    var chip = document.createElement("span");
    chip.className = "item-chip";
    chip.textContent = text;
    return chip;
  }

  function buildItemCard(item) {
    var card = document.createElement("article");
    card.className = "item-card";

    var iconWrap = document.createElement("div");
    iconWrap.className = "item-card__icon-wrap";

    var icon = document.createElement("img");
    icon.className = "item-card__icon";
    icon.src = ITEM_ICON_PATH + item.itemId + ".png";
    icon.alt = item.name;
    icon.loading = "lazy";
    icon.addEventListener("error", function () {
      if (icon.src.indexOf(ITEM_ICON_FALLBACK) !== -1) return;
      icon.src = ITEM_ICON_PATH + ITEM_ICON_FALLBACK;
    });

    iconWrap.appendChild(icon);

    var name = document.createElement("h2");
    name.className = "item-card__name";
    name.textContent = item.name;

    var itemId = document.createElement("p");
    itemId.className = "item-card__id";
    itemId.textContent = item.itemId;

    var highlights = document.createElement("div");
    highlights.className = "item-card__highlights";
    deriveHighlightLabels(item).forEach(function (label) {
      highlights.appendChild(buildItemChip(label));
    });

    var description = document.createElement("p");
    description.className = "item-card__description";
    description.textContent = item.fields && item.fields.Description
      ? item.fields.Description
      : "No description available.";

    var prices = [
      formatMoneyLabel("Price", item.price),
      formatMoneyLabel("Sell", item.sellPrice),
      item.bpPrice !== undefined && item.bpPrice !== null ? "BP: " + formatNumber(item.bpPrice) : null
    ].filter(Boolean);

    if (prices.length) {
      var priceList = document.createElement("div");
      priceList.className = "item-card__prices";
      prices.forEach(function (priceLabel) {
        var price = document.createElement("p");
        price.className = "item-card__price";
        price.textContent = priceLabel;
        priceList.appendChild(price);
      });
      card.appendChild(iconWrap);
      card.appendChild(name);
      card.appendChild(itemId);
      if (highlights.childNodes.length) card.appendChild(highlights);
      card.appendChild(description);
      card.appendChild(priceList);
      return card;
    }

    card.appendChild(iconWrap);
    card.appendChild(name);
    card.appendChild(itemId);
    if (highlights.childNodes.length) card.appendChild(highlights);
    card.appendChild(description);
    return card;
  }

  function renderItemsPage() {
    var mount = document.querySelector("[data-item-category]");
    if (!mount) return;

    var categoryKey = mount.getAttribute("data-item-category");
    var items = getItemData()
      .filter(function (item) {
        return item.categoryKey === categoryKey;
      })
      .sort(function (left, right) {
        return collator.compare(left.name, right.name) || collator.compare(left.itemId, right.itemId);
      });

    var browser = document.createElement("div");
    browser.className = "item-browser";

    var summary = document.createElement("div");
    summary.className = "item-browser__summary";

    var summaryTitle = document.createElement("p");
    summaryTitle.className = "item-browser__summary-title";
    summaryTitle.textContent = CATEGORY_LABELS[categoryKey] || "Items";

    var summaryCount = document.createElement("p");
    summaryCount.className = "item-browser__summary-count";
    summaryCount.textContent = items.length + " items";

    summary.appendChild(summaryTitle);
    summary.appendChild(summaryCount);
    browser.appendChild(summary);

    if (!items.length) {
      var emptyState = document.createElement("p");
      emptyState.className = "item-browser__empty";
      emptyState.textContent = "No items were found for this section.";
      browser.appendChild(emptyState);
      mount.replaceChildren(browser);
      return;
    }

    var grid = document.createElement("div");
    grid.className = "item-grid";
    items.forEach(function (item) {
      grid.appendChild(buildItemCard(item));
    });

    browser.appendChild(grid);
    mount.replaceChildren(browser);
  }

  document.addEventListener("DOMContentLoaded", renderItemsPage);
})();
