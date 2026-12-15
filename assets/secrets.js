/* Search filter for the secrets page. */
(function () {
  var input = document.getElementById("secret-search");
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
