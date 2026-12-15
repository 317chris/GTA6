/* Platform switch and technique search for the controls page. */
(function () {
  var KEY = "leonida-files.controls.platform";
  var buttons = document.querySelectorAll(".platform button");

  function apply(mode) {
    if (mode !== "xbox" && mode !== "ps" && mode !== "both") mode = "both";
    document.body.setAttribute("data-platform", mode);
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-platform") === mode ? "true" : "false");
    });
    try { localStorage.setItem(KEY, mode); } catch (err) {}
  }

  Array.prototype.forEach.call(buttons, function (btn) {
    btn.addEventListener("click", function () {
      apply(btn.getAttribute("data-platform"));
    });
  });
  apply(document.body.getAttribute("data-platform") || "both");

  var input = document.getElementById("control-search");
  var empty = document.getElementById("search-empty");
  if (!input) return;
  input.addEventListener("input", function () {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    Array.prototype.forEach.call(document.querySelectorAll("article.weapon"), function (card) {
      var hay = (card.getAttribute("data-search") || "").toLowerCase();
      var ok = !q || hay.indexOf(q) !== -1;
      card.classList.toggle("is-filtered-out", !ok);
      if (ok) shown += 1;
    });
    Array.prototype.forEach.call(document.querySelectorAll("section.cat"), function (section) {
      section.hidden = !section.querySelector("article.weapon:not(.is-filtered-out)");
    });
    if (empty) empty.hidden = shown !== 0;
  });
})();
