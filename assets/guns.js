/* Search and class filter for the guns page. Checklist totals stay in tracker.js. */
(function () {
  var input = document.getElementById("gun-search");
  var empty = document.getElementById("search-empty");
  var chips = Array.prototype.slice.call(document.querySelectorAll("#cat-filters [data-cat]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("section.gun-cat"));
  if (!chips.length) return;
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
})();
