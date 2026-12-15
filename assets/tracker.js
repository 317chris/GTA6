/* Leonida Files — found-progress, saved per ledger id in this browser. */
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

  function loadFound() {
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

  function render() {
    var all = trackedCards();
    var done = all.filter(function (card) { return !!found[cardId(card)]; }).length;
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
      var sectionDone = sectionCards.filter(function (card) { return !!found[cardId(card)]; }).length;
      setMeter(progress.querySelector(".count"), progress.querySelector(".meter"), sectionDone, sectionCards.length);
    });

    var note = document.getElementById("tracker-note");
    if (note) note.hidden = canStore;
  }

  function sync() {
    trackedCards().forEach(function (card) {
      var input = card.querySelector("input.found-check");
      var on = !!found[cardId(card)];
      input.checked = on;
      card.classList.toggle("is-found", on);
    });
  }

  function persist() {
    storageSet(FOUND_KEY, JSON.stringify(found));
  }

  loadFound();
  sync();

  trackedCards().forEach(function (card) {
    var input = card.querySelector("input.found-check");
    input.addEventListener("change", function () {
      var id = cardId(card);
      if (!id) return;
      if (input.checked) found[id] = true;
      else delete found[id];
      sync();
      persist();
      render();
    });
  });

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
      var ok = window.confirm("Reset progress? This clears every " + noun + " you marked as found in this browser.");
      if (!ok) return;
      Object.keys(found).forEach(function (id) { delete found[id]; });
      sync();
      persist();
      render();
    });
  }

  var sortBtn = document.getElementById("sort-value");
  if (sortBtn) {
    var groups = Array.prototype.map.call(document.querySelectorAll("section"), function (section) {
      return {
        section: section,
        pending: section.querySelector(":scope > .pending"),
        cards: Array.prototype.slice.call(section.querySelectorAll(":scope > article.weapon"))
      };
    }).filter(function (group) { return group.cards.length; });
    var sorted = false;
    sortBtn.addEventListener("click", function () {
      sorted = !sorted;
      groups.forEach(function (group) {
        var cards = group.cards.slice();
        if (sorted) {
          cards.sort(function (a, b) {
            var av = parseFloat(a.getAttribute("data-value"));
            var bv = parseFloat(b.getAttribute("data-value"));
            var aOk = !isNaN(av);
            var bOk = !isNaN(bv);
            if (aOk && bOk && av !== bv) return bv - av;
            if (aOk && !bOk) return -1;
            if (!aOk && bOk) return 1;
            return group.cards.indexOf(a) - group.cards.indexOf(b);
          });
        }
        cards.forEach(function (card) {
          if (group.pending) group.section.insertBefore(card, group.pending);
          else group.section.appendChild(card);
        });
      });
      sortBtn.setAttribute("aria-pressed", sorted ? "true" : "false");
      sortBtn.textContent = sorted ? "Original order" : "Sort by value";
    });
  }

  render();
})();
