/* Loot page: render data/loot.json. Checklist totals stay in tracker.js. */
(function () {
  var root = document.getElementById("loot-root");
  var chipsEl = document.getElementById("cat-filters");
  var input = document.getElementById("loot-search");
  var empty = document.getElementById("search-empty");
  var genericBody = document.getElementById("generic-body");
  var genericSummary = document.getElementById("generic-summary");
  var tipsBody = document.getElementById("tips-body");
  if (!root) return;

  var sets = {};
  var currentQuery = "";
  var active = "all";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function host(url) {
    var parts = String(url || "").split("/");
    return (parts[2] || url || "").replace(/^www\./, "");
  }

  function isX(url) {
    var h = host(url);
    return h === "x.com" || h === "twitter.com";
  }

  function money(amount) {
    return "$" + Number(amount).toLocaleString("en-US");
  }

  function pill(item) {
    var text = (item.value && item.value.text) || "";
    var low = text.toLowerCase();
    if (item.category === "watches" || low.indexOf("cannot be sold") !== -1 || low.indexOf("no sale value") === 0 || low.indexOf("not sellable") === 0) {
      return '<span class="value-pill value-none">Can\'t be sold</span>';
    }
    if (item.value && item.value.amount != null) {
      return '<span class="value-pill value-money">' + money(item.value.amount) + "</span>";
    }
    return "";
  }

  function reqBadge(item) {
    var type = item.requirement_type;
    var cls = "req-unknown";
    var label = "Requirement unknown";
    if (type === "free-roam") {
      cls = "req-free";
      label = "Free roam";
    } else if (type && type !== "unknown") {
      var parts = [];
      if (item.chapter) parts.push(item.chapter);
      if (item.mission) parts.push(item.mission);
      if (parts.length) {
        cls = "req-story";
        label = parts.join(" · ");
      }
    }
    var dispute = item.disputes && item.disputes.length ? '<details class="dispute"><summary>disputed</summary></details>' : "";
    return '<div class="req-badge ' + cls + '"><span class="req-label">' + esc(label) + "</span>" + dispute + "</div>";
  }

  function verifyBadge(value) {
    if (value === "confirmed") return '<span class="badge b-ok">Confirmed (2+ sources agree)</span>';
    if (value === "unverified") return '<span class="badge b-bad">Unverified — awaiting community confirmation</span>';
    return '<span class="badge b-warn">Community-reported</span>';
  }

  function flags(item) {
    var html = "";
    if (item.missable) html += '<span class="flag flag-miss">Missable</span>';
    if (item.ultimate) html += '<span class="flag flag-ue">Ultimate Edition</span>';
    if (item.repeatable) html += '<span class="flag flag-repeat">Repeatable</span>';
    return html;
  }

  function checkbox(item) {
    return '<label class="found-toggle"><input type="checkbox" class="found-check" data-weapon-id="' + esc(item.id) + '" aria-label="Found it: ' + esc(item.name) + '"> <span class="found-off">Found it</span><span class="found-on">Found</span></label>';
  }

  function row(dt, dd) {
    if (dd == null || dd === "") return "";
    return "<div><dt>" + esc(dt) + "</dt><dd>" + esc(dd) + "</dd></div>";
  }

  function rowHtml(dt, html) {
    if (!html) return "";
    return "<div><dt>" + esc(dt) + "</dt><dd>" + html + "</dd></div>";
  }

  function mapRef(ref) {
    if (!ref) return "";
    var parts = [];
    if (ref.region) parts.push(esc(ref.region));
    if (ref.landmark) parts.push(esc(ref.landmark));
    var text = parts.join(" — ");
    if (ref.coordinates) text += (text ? ". " : "") + "Coordinates: " + esc(ref.coordinates);
    var links = (ref.links || []).map(function (url) {
      return '<a href="' + esc(url) + '" rel="noopener" target="_blank">' + esc(host(url)) + "</a>";
    }).join(" · ");
    if (links) text += (text ? ". Maps: " : "Maps: ") + links;
    return text;
  }

  function media(item) {
    var urls = item.video_urls || [];
    var posts = (item.x_urls || []).filter(isX);
    var embed = item.embed_video_id;
    if (!embed && !urls.length && !posts.length) {
      return item.legacy ? '<div class="media"><p class="pending">No video or X post in the sources for this entry.</p></div>' : "";
    }
    var html = '<div class="media">';
    if (embed && /^[A-Za-z0-9_-]{6,}$/.test(embed)) {
      var title = item.embed_shared ? "Roundup" : ("Video: " + item.name);
      html += '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(embed) + '" title="' + esc(title) + '" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>';
      html += '<p class="cap">' + esc(title) + "</p>";
    }
    var more = urls.filter(function (url) { return !embed || url.indexOf(embed) === -1; });
    if (more.length) {
      html += '<p class="links"><strong>More videos:</strong> ' + more.map(function (url, index) {
        return '<a href="' + esc(url) + '" rel="noopener" target="_blank">Video ' + (index + 1) + "</a>";
      }).join(" · ") + "</p>";
    }
    if (posts.length) {
      html += '<p class="links"><strong>X posts:</strong> ' + posts.map(function (url, index) {
        var label = item.verification === "unverified" ? "X post (unverified)" : ("Post " + (index + 1));
        return '<a href="' + esc(url) + '" rel="noopener" target="_blank">' + label + "</a>";
      }).join(" · ") + "</p>";
    }
    html += "</div>";
    return html;
  }

  function sources(item) {
    var list = item.sources || [];
    if (!list.length) return "";
    return '<details class="src"><summary>Sources (' + list.length + ")</summary><ul>" + list.map(function (url) {
      return '<li><a href="' + esc(url) + '" rel="noopener" target="_blank">' + esc(url) + "</a></li>";
    }).join("") + "</ul></details>";
  }

  function shortLoc(item) {
    if (item.location_unknown) return "Location unknown";
    var text = String(item.location || "").replace(/\s+/g, " ").trim();
    if (text.length > 96) text = text.slice(0, 93) + "…";
    return text;
  }

  function hay(item) {
    return [
      item.name, item.location, item.location_alt, item.location_also, item.region,
      item.chapter, item.mission, item.group, item.tier,
      item.value && item.value.text, item.notes, item.unlock_note, item.sell_info, item.why_rare,
      (item.disputes || []).join(" "), (item.steps || []).join(" ")
    ].join(" ");
  }

  function valueAttr(item) {
    return item.value && item.value.amount != null ? String(item.value.amount) : "";
  }

  function detailFacts(item) {
    var loc = item.location_unknown ? "Location unknown" : (item.location || "");
    return "<dl class=\"facts\">" +
      rowHtml("Status", verifyBadge(item.verification) + " " + reqBadge(item)) +
      row("Value", item.value && item.value.text) +
      (item.group ? row("Set", item.group) : "") +
      row("Tier", item.tier) +
      row("Region", item.region) +
      row("Exact location", loc) +
      row("Other guide location", item.location_alt) +
      row("Also reported", item.location_also) +
      row("Unlock", item.unlock_note) +
      row("How to sell", item.sell_info) +
      row("Missable", item.missable_note) +
      row("Repeatable", item.repeatable_note) +
      row("Why it stands out", item.why_rare) +
      rowHtml("Map reference", mapRef(item.map_ref)) +
      "</dl>";
  }

  function stepsAndNotes(item) {
    var html = "";
    if (item.steps && item.steps.length) {
      html += "<h4>How to get it</h4><ol class=\"steps\">" + item.steps.map(function (step) {
        return "<li>" + esc(step) + "</li>";
      }).join("") + "</ol>";
    }
    if (item.notes) html += '<div class="notes"><strong>Notes and disagreements</strong><p>' + esc(item.notes).replace(/\n/g, "</p><p>") + "</p></div>";
    if (item.disputes && item.disputes.length) {
      html += '<div class="notes"><strong>Disputes</strong>' + item.disputes.map(function (line) {
        return "<p>" + esc(line) + "</p>";
      }).join("") + "</div>";
    }
    return html;
  }

  function renderFull(item) {
    var loc = item.location_unknown ? "Location unknown" : (item.location || "");
    var facts = "<dl class=\"facts\">" +
      row("Unlock", item.unlock_note) +
      row("Value", item.value && item.value.text) +
      row("Why it stands out", item.why_rare) +
      (item.group ? row("Set", item.group) : "") +
      row("Region", item.region) +
      row("Exact location", loc) +
      row("Also reported", item.location_also) +
      row("How to sell", item.sell_info) +
      rowHtml("Map reference", mapRef(item.map_ref)) +
      row("Missable", item.missable_note) +
      row("Repeatable", item.repeatable_note) +
      "</dl>";
    var pop = item.disputes && item.disputes.length ? '<p class="dispute-pop">' + item.disputes.map(esc).join("<br>") + "</p>" : "";
    return '<article class="weapon" id="' + esc(item.id) + '" data-value="' + esc(valueAttr(item)) + '" data-order="' + item._order + '" data-search="' + esc(item._hay) + '"><header><div class="weapon-title"><h3>' + esc(item.name) + "</h3>" + pill(item) + reqBadge(item) + flags(item) + verifyBadge(item.verification) + "</div>" + checkbox(item) + pop + "</header>" + facts + stepsAndNotes(item) + media(item) + sources(item) + '<p class="stamp">First documented ' + esc(item.first_documented) + " · last verified " + esc(item.last_verified) + "</p></article>";
  }

  function renderCompact(item) {
    return '<article class="weapon weapon-compact" id="' + esc(item.id) + '" data-value="' + esc(valueAttr(item)) + '" data-order="' + item._order + '" data-search="' + esc(item._hay) + '"><header><div class="weapon-title"><h3>' + esc(item.name) + '</h3><span class="row-loc">' + esc(shortLoc(item)) + "</span>" + pill(item) + flags(item) + '</div>' + checkbox(item) + "</header>" + detailFacts(item) + stepsAndNotes(item) + media(item) + sources(item) + '<p class="stamp">First documented ' + esc(item.first_documented) + " · last verified " + esc(item.last_verified) + "</p></article>";
  }

  function categoryCopy(cat) {
    var html = "";
    [cat.note, cat.extra_note, cat.progress_note].forEach(function (text) {
      if (text) html += "<p>" + esc(text) + "</p>";
    });
    if (cat.needed_for_100 != null && cat.needed_for_100 !== "") {
      html += "<p>Needed for 100%: " + esc(cat.needed_for_100) + ".</p>";
    }
    if (cat.roundup_videos && cat.roundup_videos.length) {
      html += '<p class="links"><strong>Roundup videos:</strong> ' + cat.roundup_videos.map(function (url, index) {
        return '<a href="' + esc(url) + '" rel="noopener" target="_blank">Roundup ' + (index + 1) + "</a>";
      }).join(" · ") + ". These cover the category, not one item.</p>";
    }
    return html;
  }

  function sectionHead(cat, total) {
    return '<div class="section-head"><h2>' + esc(cat.name) + '</h2><p class="cat-progress"><span class="count">0 / ' + total + ' found</span><span class="meter" role="progressbar" aria-valuemin="0" aria-valuenow="0" aria-valuemax="' + total + '" aria-label="' + esc(cat.name) + ' progress"><span class="meter-fill"></span></span></p></div>';
  }

  function renderCategory(cat, items) {
    var head = sectionHead(cat, items.length) + categoryCopy(cat);
    if (cat.layout !== "compact") {
      return '<section id="' + esc(cat.id) + '" class="loot-cat card-cat">' + head + '<div class="card-list">' + items.map(renderFull).join("") + "</div></section>";
    }
    var order = [];
    var grouped = {};
    items.forEach(function (item) {
      var name = item.group || cat.name;
      if (!grouped[name]) {
        grouped[name] = [];
        order.push(name);
      }
      grouped[name].push(item);
    });
    var folds = order.map(function (name) {
      var key = cat.id + "::" + name;
      var list = grouped[name];
      sets[key] = list;
      return '<details class="set-fold" data-set-key="' + esc(key) + '"><summary><span class="set-name">' + esc(name) + '</span><span class="set-progress" data-set-key="' + esc(key) + '"><span class="count">0 / ' + list.length + ' found</span><span class="meter" role="progressbar" aria-valuemin="0" aria-valuenow="0" aria-valuemax="' + list.length + '" aria-label="' + esc(name) + ' progress"><span class="meter-fill"></span></span></span></summary><div class="set-body"></div></details>';
    }).join("");
    return '<section id="' + esc(cat.id) + '" class="loot-cat compact-cat">' + head + folds + "</section>";
  }

  function valueCmp(a, b) {
    var av = a.value && a.value.amount;
    var bv = b.value && b.value.amount;
    var aOk = typeof av === "number";
    var bOk = typeof bv === "number";
    if (aOk && bOk && av !== bv) return bv - av;
    if (aOk && !bOk) return -1;
    if (!aOk && bOk) return 1;
    return a._order - b._order;
  }

  function ensureFull(details) {
    if (details.getAttribute("data-rendered") === "full") return;
    var key = details.getAttribute("data-set-key");
    var list = (sets[key] || []).slice();
    if (window.LeonidaTracker && window.LeonidaTracker.sortOn()) list.sort(valueCmp);
    details.querySelector(".set-body").innerHTML = list.map(renderCompact).join("");
    details.setAttribute("data-rendered", "full");
    if (window.LeonidaTracker) window.LeonidaTracker.attach(details);
  }

  function renderGeneric(rows) {
    if (genericSummary) genericSummary.textContent = "Generic loot reference (" + rows.length + ")";
    if (!genericBody) return;
    var html = '<div class="ref-wrap"><table class="ref-table"><thead><tr><th>Type</th><th>Kind</th><th>Value</th><th>Sources</th></tr></thead><tbody>';
    rows.forEach(function (rowItem) {
      var links = (rowItem.sources || []).map(function (url) {
        return '<a href="' + esc(url) + '" rel="noopener" target="_blank">' + esc(host(url)) + "</a>";
      }).join("<br>");
      html += "<tr><td>" + esc(rowItem.type) + "</td><td>" + esc(rowItem.kind || "") + "</td><td>" + esc(rowItem.value || "") + "</td><td>" + links + "</td></tr>";
    });
    genericBody.innerHTML = html + "</tbody></table></div><p>These are generic pickups, not a checklist. Stick-ups stay in this table.</p>";
  }

  function renderTips(tips) {
    if (!tipsBody) return;
    tipsBody.innerHTML = tips.map(function (tip) {
      var links = (tip.links || []).map(function (link) {
        return '<a href="' + esc(link.href) + '" rel="noopener" target="_blank">' + esc(link.label) + "</a>";
      }).join(" · ");
      return '<div class="panel"><h3>' + esc(tip.heading) + "</h3><p>" + esc(tip.text) + "</p>" + (links ? '<p class="links">' + links + "</p>" : "") + "</div>";
    }).join("");
  }

  function sections() {
    return Array.prototype.slice.call(document.querySelectorAll("section.loot-cat"));
  }

  function apply() {
    var query = input ? input.value.trim().toLowerCase() : "";
    currentQuery = query;
    var shown = 0;
    sections().forEach(function (section) {
      var catOn = active === "all" || active === section.id;
      if (!catOn) {
        section.hidden = true;
        return;
      }
      var any = false;
      if (section.classList.contains("compact-cat")) {
        Array.prototype.forEach.call(section.querySelectorAll(".set-fold"), function (details) {
          var list = sets[details.getAttribute("data-set-key")] || [];
          var matches = query ? list.filter(function (item) { return item._hay.indexOf(query) !== -1; }).length : list.length;
          if (!matches) {
            details.hidden = true;
            return;
          }
          details.hidden = false;
          if (query) {
            ensureFull(details);
            if (!details.open) details.setAttribute("data-search-open", "1");
            details.open = true;
            var count = 0;
            Array.prototype.forEach.call(details.querySelectorAll("article.weapon"), function (card) {
              var ok = (card.getAttribute("data-search") || "").toLowerCase().indexOf(query) !== -1;
              card.classList.toggle("is-filtered-out", !ok);
              if (ok) count += 1;
            });
            if (count) any = true;
            shown += count;
          } else {
            Array.prototype.forEach.call(details.querySelectorAll("article.weapon"), function (card) {
              card.classList.remove("is-filtered-out");
            });
            if (details.getAttribute("data-search-open") === "1") {
              details.open = false;
              details.removeAttribute("data-search-open");
            }
            any = true;
            shown += list.length;
          }
        });
      } else {
        Array.prototype.forEach.call(section.querySelectorAll("article.weapon"), function (card) {
          var ok = !query || (card.getAttribute("data-search") || "").toLowerCase().indexOf(query) !== -1;
          card.classList.toggle("is-filtered-out", !ok);
          if (ok) {
            any = true;
            shown += 1;
          }
        });
      }
      section.hidden = !any;
    });
    if (chipsEl) {
      Array.prototype.forEach.call(chipsEl.querySelectorAll("[data-cat]"), function (chip) {
        var on = chip.getAttribute("data-cat") === active;
        chip.setAttribute("aria-pressed", on ? "true" : "false");
        chip.classList.toggle("is-on", on);
      });
    }
    if (empty) empty.hidden = shown !== 0;
  }

  function boot(data) {
    var byCat = {};
    data.categories.forEach(function (cat) { byCat[cat.id] = []; });
    var catalog = [];
    data.items.forEach(function (item, index) {
      item._order = index;
      item._hay = hay(item).toLowerCase();
      if (!byCat[item.category]) byCat[item.category] = [];
      byCat[item.category].push(item);
      var setName = item.group || "";
      var cat = null;
      for (var i = 0; i < data.categories.length; i++) if (data.categories[i].id === item.category) cat = data.categories[i];
      catalog.push({
        id: item.id,
        section: item.category,
        set: cat && cat.layout === "compact" ? (item.category + "::" + (setName || cat.name)) : ""
      });
    });
    root.innerHTML = data.categories.map(function (cat) {
      return renderCategory(cat, byCat[cat.id] || []);
    }).join("");
    renderGeneric(data.generic_loot_reference || []);
    renderTips(data.tips || []);

    if (chipsEl) {
      var chipHtml = '<a href="#main" data-cat="all">All (' + data.items.length + ")</a>";
      data.categories.forEach(function (cat) {
        chipHtml += '<a href="#' + esc(cat.id) + '" data-cat="' + esc(cat.id) + '">' + esc(cat.name) + " (" + cat.tracked + ")</a>";
      });
      chipHtml += '<a href="#generic-loot">Generic loot</a><a href="#money-tips">Fencing &amp; money tips</a>';
      chipsEl.innerHTML = chipHtml;
      Array.prototype.forEach.call(chipsEl.querySelectorAll("[data-cat]"), function (chip) {
        chip.addEventListener("click", function () {
          active = chip.getAttribute("data-cat");
          apply();
        });
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll(".set-fold"), function (details) {
      details.addEventListener("toggle", function () {
        if (details.open) ensureFull(details);
      });
    });

    if (window.LeonidaTracker) {
      window.LeonidaTracker.setCatalog(catalog);
      window.LeonidaTracker.attach(root);
    }
    var hash = (location.hash || "").replace("#", "");
    if (byCat[hash]) active = hash;
    apply();
    if (hash && !byCat[hash]) {
      var target = document.getElementById(hash);
      if (!target) {
        Array.prototype.forEach.call(document.querySelectorAll(".set-fold"), function (details) {
          var list = sets[details.getAttribute("data-set-key")] || [];
          if (list.some(function (item) { return item.id === hash; })) {
            details.open = true;
            ensureFull(details);
          }
        });
        target = document.getElementById(hash);
      }
      if (target && target.scrollIntoView) target.scrollIntoView();
    }
    if (input) input.addEventListener("input", apply);
  }

  fetch("data/loot.json")
    .then(function (response) {
      if (!response.ok) throw new Error("status " + response.status);
      return response.json();
    })
    .then(boot)
    .catch(function () {
      root.innerHTML = '<p class="pending">The loot list could not be loaded from data/loot.json.</p>';
    });
})();
