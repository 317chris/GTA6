/* Type and status filters for the missables page. Checks stay in tracker.js. */
(function () {
  var type = "all";
  var status = "all";
  var typeButtons = Array.prototype.slice.call(document.querySelectorAll("#type-filters [data-type]"));
  var statusButtons = Array.prototype.slice.call(document.querySelectorAll("#status-filters [data-status]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("section.miss-chapter"));
  var empty = document.getElementById("filter-empty");
  if (!typeButtons.length) return;

  function paint(buttons, attr, current) {
    buttons.forEach(function (btn) {
      var on = btn.getAttribute(attr) === current;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-on", on);
    });
  }

  function apply() {
    var shown = 0;
    sections.forEach(function (section) {
      var any = false;
      Array.prototype.forEach.call(section.querySelectorAll("article.weapon"), function (card) {
        var typeOk = type === "all" || card.getAttribute("data-type") === type;
        var statusOk = status === "all" || card.getAttribute("data-status") === status;
        var ok = typeOk && statusOk;
        card.classList.toggle("is-filtered-out", !ok);
        if (ok) {
          any = true;
          shown += 1;
        }
      });
      section.hidden = !any;
    });
    paint(typeButtons, "data-type", type);
    paint(statusButtons, "data-status", status);
    if (empty) empty.hidden = shown !== 0;
  }

  typeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      type = btn.getAttribute("data-type");
      apply();
    });
  });
  statusButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      status = btn.getAttribute("data-status");
      apply();
    });
  });
  apply();
})();
