/* Search, category chips, and the standard-vehicle filter. Checklist totals stay in tracker.js. */
(function () {
  var input = document.getElementById("car-search");
  var empty = document.getElementById("search-empty");
  var chips = Array.prototype.slice.call(document.querySelectorAll("#cat-filters [data-cat]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("section.car-cat"));
  if (chips.length) {
    var active = "all";
    var hash = (location.hash || "").replace("#", "");
    sections.forEach(function (section) {
      if (section.id === hash) active = hash;
    });

    function apply() {
      var q = input ? input.value.trim().toLowerCase() : "";
      var shown = 0;
      sections.forEach(function (section) {
        var catOn = active === "all" || active === section.id;
        var any = false;
        Array.prototype.forEach.call(section.querySelectorAll("article.weapon"), function (card) {
          var hay = (card.getAttribute("data-search") || "").toLowerCase();
          var ok = catOn && (!q || hay.indexOf(q) !== -1);
          card.classList.toggle("is-filtered-out", !ok);
          if (ok) {
            any = true;
            shown += 1;
          }
        });
        section.hidden = !catOn || (!any && !!q);
      });
      chips.forEach(function (chip) {
        var on = chip.getAttribute("data-cat") === active;
        chip.setAttribute("aria-pressed", on ? "true" : "false");
        chip.classList.toggle("is-on", on);
      });
      if (empty) empty.hidden = shown !== 0;
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        active = chip.getAttribute("data-cat");
        apply();
      });
    });
    if (input) input.addEventListener("input", apply);
    apply();
  }

  var std = document.getElementById("std-search");
  var stdEmpty = document.getElementById("std-empty");
  var stdCount = document.getElementById("std-count");
  var rows = Array.prototype.slice.call(document.querySelectorAll("#std-table tbody tr"));
  function applyStd() {
    if (!rows.length) return;
    var q = std ? std.value.trim().toLowerCase() : "";
    var shown = 0;
    rows.forEach(function (row) {
      var hay = (row.getAttribute("data-search") || "").toLowerCase();
      var ok = !q || hay.indexOf(q) !== -1;
      row.classList.toggle("is-filtered-out", !ok);
      if (ok) shown += 1;
    });
    if (stdEmpty) stdEmpty.hidden = shown !== 0;
    if (stdCount) stdCount.textContent = shown + " shown";
  }
  if (std) std.addEventListener("input", applyStd);
  applyStd();
})();
