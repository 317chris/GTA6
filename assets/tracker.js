/* No Ads. No BS. Just GTA. — found-progress, saved per ledger id in this browser. */
(function () {
  var script = document.currentScript;
  var store = (script && script.getAttribute("data-store")) || "guns";
  var stores = {
    guns: ["leonida-files.found.v1", "leonida-files.hide-found.v1", "weapon"],
    cars: ["leonida-files.cars.found.v1", "leonida-files.cars.hide-found.v1", "vehicle"],
    loot: ["leonida-files.loot.found.v1", "leonida-files.loot.hide-found.v1", "item"],
    controls: ["leonida-files.controls.found.v1", "leonida-files.controls.hide-found.v1", "technique"],
    secrets: ["leonida-files.secrets.found.v1", "leonida-files.secrets.hide-found.v1", "secret"]
  };
  var countWord = (script && script.getAttribute("data-count-word")) || "found";
  var chosen = stores[store] || stores.guns;
  var FOUND_KEY = chosen[0];
  var HIDE_KEY = chosen[1];
  var noun = chosen[2];
  var found = {};
  var canStore = true;
  /* Missables reads and writes each existing ledger key. New items use their own key. */
  var multi = store === "missables";
  var bucketKeys = {
    weapons: "leonida-files.found.v1",
    cars: "leonida-files.cars.found.v1",
    loot: "leonida-files.loot.found.v1",
    secrets: "leonida-files.secrets.found.v1",
    missables: "leonida-files.missables.found.v1"
  };
  var buckets = { weapons: {}, cars: {}, loot: {}, secrets: {}, missables: {} };
  var bucketReady = { weapons: true, cars: true, loot: true, secrets: true, missables: true };
  if (multi) {
    FOUND_KEY = bucketKeys.missables;
    HIDE_KEY = "leonida-files.missables.hide-found.v1";
    noun = "missable";
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      canStore = false;
      return null;
    }
  }

  function storageSet(key, value) {
    if (!canStore) return false;
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      canStore = false;
      return false;
    }
  }

  function loadBucket(ledger) {
    buckets[ledger] = {};
    var raw = storageGet(bucketKeys[ledger]);
    if (!raw) return;
    try {
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        bucketReady[ledger] = false;
        return;
      }
      Object.keys(data).forEach(function (id) {
        if (data[id] === true) buckets[ledger][id] = true;
      });
    } catch (err) {
      bucketReady[ledger] = false;
    }
  }

  function loadFound() {
    if (multi) {
      Object.keys(bucketKeys).forEach(loadBucket);
      return;
    }
    var raw = storageGet(FOUND_KEY);
    if (!raw) return;
    try {
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) return;
      Object.keys(data).forEach(function (id) {
        if (data[id] === true) found[id] = true;
      });
    } catch (err) {
      /* Leave saved data untouched until the visitor changes a box. */
    }
  }

  function cards() {
    return Array.prototype.slice.call(document.querySelectorAll("article.weapon"));
  }

  function cardId(card) {
    var input = card.querySelector("input.found-check");
    var id = input && input.getAttribute("data-weapon-id");
    return id || card.id || "";
  }

  function cardLedger(card) {
    var input = card && card.querySelector("input.found-check");
    var ledger = input && input.getAttribute("data-ledger");
    return bucketKeys[ledger] ? ledger : "missables";
  }

  function readOn(card) {
    var id = cardId(card);
    if (!multi) return !!found[id];
    return !!buckets[cardLedger(card)][id];
  }

  function trackedCards() {
    return cards().filter(function (card) {
      return card.querySelector("input.found-check") && cardId(card);
    });
  }

  function setMeter(countEl, meter, done, total) {
    if (countEl) countEl.textContent = done + " / " + total + " " + countWord;
    if (!meter) return;
    var fill = meter.querySelector(".meter-fill");
    var pct = total ? (done / total) * 100 : 0;
    if (fill) fill.style.width = pct + "%";
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuenow", String(done));
    meter.setAttribute("aria-valuemax", String(total));
  }

  var catalog = null;

  function countDone(list) {
    var done = 0;
    for (var i = 0; i < list.length; i++) if (found[list[i].id]) done++;
    return done;
  }

  function render() {
    if (catalog) {
      setMeter(
        document.getElementById("tracker-count"),
        document.getElementById("tracker-meter"),
        countDone(catalog),
        catalog.length
      );
      Array.prototype.forEach.call(document.querySelectorAll("section.loot-cat"), function (section) {
        var progress = section.querySelector(":scope > .section-head .cat-progress");
        if (!progress) return;
        var mine = [];
        for (var i = 0; i < catalog.length; i++) {
          if (catalog[i].section === section.id) mine.push(catalog[i]);
        }
        setMeter(progress.querySelector(".count"), progress.querySelector(".meter"), countDone(mine), mine.length);
      });
      Array.prototype.forEach.call(document.querySelectorAll(".set-progress"), function (progress) {
        var key = progress.getAttribute("data-set-key");
        var mine = [];
        for (var i = 0; i < catalog.length; i++) {
          if (catalog[i].set === key) mine.push(catalog[i]);
        }
        setMeter(progress.querySelector(".count"), progress.querySelector(".meter"), countDone(mine), mine.length);
      });
      var catalogNote = document.getElementById("tracker-note");
      if (catalogNote) catalogNote.hidden = canStore;
      return;
    }

    var all = trackedCards();
    var done = all.filter(function (card) { return readOn(card); }).length;
    setMeter(
      document.getElementById("tracker-count"),
      document.getElementById("tracker-meter"),
      done,
      all.length
    );

    Array.prototype.forEach.call(document.querySelectorAll("section"), function (section) {
      var progress = section.querySelector(".cat-progress");
      if (!progress) return;
      var sectionCards = all.filter(function (card) { return section.contains(card); });
      var sectionDone = sectionCards.filter(function (card) { return readOn(card); }).length;
      setMeter(progress.querySelector(".count"), progress.querySelector(".meter"), sectionDone, sectionCards.length);
    });

    var note = document.getElementById("tracker-note");
    if (note) note.hidden = canStore;
  }

  function itemName(card) {
    var heading = card.querySelector("h3");
    return heading ? heading.textContent.replace(/\s+/g, " ").trim() : "this item";
  }

  function isCompact(card) {
    return card.classList.contains("weapon-compact");
  }

  function applyCollapse(card) {
    var compact = isCompact(card);
    var on = card.classList.contains("is-found");
    if (!on && !compact) card.classList.remove("is-open");
    var collapsed = compact ? !card.classList.contains("is-open") : (on && !card.classList.contains("is-open"));
    card.classList.toggle("is-collapsed", collapsed);
    var btn = card.querySelector(".collapse-toggle");
    if (!btn) return;
    btn.hidden = compact ? false : !on;
    btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    btn.setAttribute("aria-label", (collapsed ? "Show details for " : "Hide details for ") + itemName(card));
  }

  function toggleOpen(card) {
    if (!card.classList.contains("is-found") && !isCompact(card)) return;
    card.classList.toggle("is-open");
    applyCollapse(card);
  }

  function setupCollapse(card) {
    if (card.querySelector(".collapse-toggle")) return;
    var header = card.querySelector(":scope > header");
    if (!header) return;
    var body = document.createElement("div");
    body.className = "card-body";
    var inner = document.createElement("div");
    inner.className = "card-body-inner";
    var node = header.nextSibling;
    while (node) {
      var next = node.nextSibling;
      inner.appendChild(node);
      node = next;
    }
    body.appendChild(inner);
    card.appendChild(body);
    var cid = cardId(card) || "item";
    body.id = "details-" + cid;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "collapse-toggle";
    btn.hidden = true;
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-controls", body.id);
    btn.innerHTML = '<span class="chev" aria-hidden="true"></span>';
    header.insertBefore(btn, header.firstChild);
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      toggleOpen(card);
    });
    header.addEventListener("click", function (ev) {
      if (!card.classList.contains("is-found") && !isCompact(card)) return;
      if (ev.target.closest(".found-toggle, a, summary, button, input, label")) return;
      toggleOpen(card);
    });
    card.addEventListener("click", function (ev) {
      if (ev.target !== card) return;
      if (!isCompact(card) && !card.classList.contains("is-collapsed")) return;
      toggleOpen(card);
    });
  }

  var orderStamp = 0;

  function onCheck() {
    var card = this.closest("article.weapon");
    var id = card && cardId(card);
    if (!id) return;
    if (multi) {
      var ledger = cardLedger(card);
      if (this.checked) buckets[ledger][id] = true;
      else delete buckets[ledger][id];
      sync();
      if (bucketReady[ledger]) storageSet(bucketKeys[ledger], JSON.stringify(buckets[ledger]));
      render();
      return;
    }
    if (this.checked) found[id] = true;
    else delete found[id];
    sync();
    persist();
    render();
  }

  function bindCard(card) {
    if (!card || card.getAttribute("data-bound") === "1") return;
    if (!card.querySelector("input.found-check")) return;
    card.setAttribute("data-bound", "1");
    if (!card.hasAttribute("data-order")) card.setAttribute("data-order", String(orderStamp++));
    setupCollapse(card);
    card.querySelector("input.found-check").addEventListener("change", onCheck);
  }

  function sync() {
    trackedCards().forEach(function (card) {
      var input = card.querySelector("input.found-check");
      var on = readOn(card);
      input.checked = on;
      card.classList.toggle("is-found", on);
      applyCollapse(card);
    });
  }

  function persist() {
    storageSet(FOUND_KEY, JSON.stringify(found));
  }

  loadFound();
  Array.prototype.forEach.call(document.querySelectorAll("article.weapon"), bindCard);
  sync();

  var hide = document.getElementById("hide-found");
  if (hide) {
    if (storageGet(HIDE_KEY) === "1") hide.checked = true;
    hide.addEventListener("change", function () {
      storageSet(HIDE_KEY, hide.checked ? "1" : "0");
    });
  }

  var reset = document.getElementById("reset-progress");
  if (reset) {
    reset.addEventListener("click", function () {
      var message = multi
        ? "Reset progress? This clears every missable you marked as done in this browser. Checks that also live on the Guns, Cars, Loot, and Secrets pages are cleared there too."
        : "Reset progress? This clears every " + noun + " you marked as found in this browser.";
      var ok = window.confirm(message);
      if (!ok) return;
      if (multi) {
        var touched = {};
        trackedCards().forEach(function (card) {
          var ledger = cardLedger(card);
          delete buckets[ledger][cardId(card)];
          touched[ledger] = true;
        });
        sync();
        Object.keys(touched).forEach(function (ledger) {
          if (bucketReady[ledger]) storageSet(bucketKeys[ledger], JSON.stringify(buckets[ledger]));
        });
        render();
        return;
      }
      Object.keys(found).forEach(function (id) { delete found[id]; });
      sync();
      persist();
      render();
    });
  }

  var sorted = false;

  function applySort() {
    var seen = [];
    Array.prototype.forEach.call(document.querySelectorAll("article.weapon"), function (card) {
      var parent = card.parentNode;
      if (!parent || seen.indexOf(parent) !== -1) return;
      seen.push(parent);
    });
    seen.forEach(function (parent) {
      var cards = Array.prototype.filter.call(parent.children, function (node) {
        return node.nodeType === 1 && node.classList && node.classList.contains("weapon");
      });
      var next = cards.slice().sort(function (a, b) {
        var ao = parseInt(a.getAttribute("data-order"), 10);
        var bo = parseInt(b.getAttribute("data-order"), 10);
        if (isNaN(ao)) ao = 0;
        if (isNaN(bo)) bo = 0;
        if (!sorted) return ao - bo;
        var av = parseFloat(a.getAttribute("data-value"));
        var bv = parseFloat(b.getAttribute("data-value"));
        var aOk = !isNaN(av);
        var bOk = !isNaN(bv);
        if (aOk && bOk && av !== bv) return bv - av;
        if (aOk && !bOk) return -1;
        if (!aOk && bOk) return 1;
        return ao - bo;
      });
      var pending = null;
      Array.prototype.forEach.call(parent.children, function (node) {
        if (node.nodeType === 1 && node.classList && node.classList.contains("pending")) pending = node;
      });
      next.forEach(function (card) {
        if (pending) parent.insertBefore(card, pending);
        else parent.appendChild(card);
      });
    });
  }

  var sortBtn = document.getElementById("sort-value");
  if (sortBtn) {
    sortBtn.addEventListener("click", function () {
      sorted = !sorted;
      applySort();
      sortBtn.setAttribute("aria-pressed", sorted ? "true" : "false");
      sortBtn.textContent = sorted ? "Original order" : "Sort by value";
    });
  }

  function attach(root) {
    var list = root ? root.querySelectorAll("article.weapon") : document.querySelectorAll("article.weapon");
    Array.prototype.forEach.call(list, bindCard);
    sync();
    if (sorted) applySort();
    render();
  }

  window.LeonidaTracker = {
    attach: attach,
    setCatalog: function (entries) {
      catalog = entries && entries.length ? entries : null;
      render();
    },
    render: render,
    sortOn: function () { return sorted; },
    applySort: applySort
  };

  render();
})();
