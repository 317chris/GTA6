/* TTWO quote for the home page. One request chain on load. No polling.
   Checked 2026-12-16 in headless Chrome from http://127.0.0.1 (not a Yahoo origin):
   - query1 and query2 chart URLs return the quote but send no
     Access-Control-Allow-Origin, so the browser blocks them.
   - https://proxy.cors.dev/?url= returns that same JSON with CORS headers
     and no API key (about 200–800ms). Trade-off: a third party sees the
     chart URL. It echoed Origin https://317chris.github.io.
   - https://r.jina.ai/ plus the chart URL, with Accept: application/json,
     puts the same JSON in data.content. Also no key, also a third party.
   - https://api.allorigins.win/get?url= returned the quote (contents string)
     on some tries and timed out on others, so it is last.
   corsproxy.io keyless URLs answered 403 and are not used. */
(function () {
  var root = document.getElementById("ttwo-ticker");
  if (!root) return;
  var slot = root.querySelector(".ticker-slot");
  if (!slot) return;

  var PATH = "/v8/finance/chart/TTWO?interval=1d&range=1d";
  var query1 = "https://query1.finance.yahoo.com" + PATH;
  var query2 = "https://query2.finance.yahoo.com" + PATH;
  var TIMEOUT_MS = 5000;

  function corsDev(url) {
    return "https://proxy.cors.dev/?url=" + encodeURIComponent(url);
  }

  var sources = [
    { id: "yahoo-query1", url: query1 },
    { id: "yahoo-query2", url: query2 },
    { id: "cors.dev", url: corsDev(query1) },
    { id: "cors.dev-query2", url: corsDev(query2) },
    { id: "jina", url: "https://r.jina.ai/" + query1 },
    { id: "allorigins", url: "https://api.allorigins.win/get?url=" + encodeURIComponent(query1) }
  ];

  function parseMaybe(text) {
    try {
      return JSON.parse(text);
    } catch (err) {
      return null;
    }
  }

  function metaFrom(value, depth) {
    if (value == null || depth > 4) return null;
    if (typeof value === "string") {
      var parsed = parseMaybe(value);
      if (parsed) return metaFrom(parsed, depth + 1);
      var start = value.indexOf('{"chart"');
      if (start === -1) return null;
      var sliced = parseMaybe(value.slice(start));
      return sliced ? metaFrom(sliced, depth + 1) : null;
    }
    if (typeof value !== "object") return null;
    var result = value.chart && value.chart.result && value.chart.result[0];
    var meta = result && result.meta;
    if (meta && typeof meta.regularMarketPrice === "number" && isFinite(meta.regularMarketPrice)) {
      return meta;
    }
    if (typeof value.contents === "string") return metaFrom(value.contents, depth + 1);
    if (value.data && typeof value.data.content === "string") return metaFrom(value.data.content, depth + 1);
    return null;
  }

  function previousClose(meta) {
    if (typeof meta.chartPreviousClose === "number" && isFinite(meta.chartPreviousClose)) {
      return meta.chartPreviousClose;
    }
    if (typeof meta.previousClose === "number" && isFinite(meta.previousClose)) {
      return meta.previousClose;
    }
    return null;
  }

  function formatMoney(amount, currency) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currency || "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
    } catch (err) {
      var sign = amount < 0 ? "-" : "";
      return sign + "$" + Math.abs(amount).toFixed(2);
    }
  }

  function formatSignedMoney(amount, currency) {
    var core = formatMoney(Math.abs(amount), currency);
    if (amount > 0) return "+" + core;
    if (amount < 0) return "-" + core;
    return core;
  }

  function formatPct(pct) {
    var body = Math.abs(pct).toFixed(2) + "%";
    if (pct > 0) return "+" + body;
    if (pct < 0) return "-" + body;
    return body;
  }

  function formatAsOf(unixSeconds) {
    if (typeof unixSeconds !== "number" || !isFinite(unixSeconds)) return "";
    try {
      var formatted = new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short"
      }).format(new Date(unixSeconds * 1000));
      return "as of " + formatted;
    } catch (err) {
      return "";
    }
  }

  function span(className, text) {
    var node = document.createElement("span");
    node.className = className;
    node.textContent = text;
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function render(meta) {
    var currency = meta.currency || "USD";
    var price = meta.regularMarketPrice;
    var prev = previousClose(meta);
    clear(slot);
    slot.className = "ticker-slot";
    slot.appendChild(span("ticker-price", formatMoney(price, currency)));
    if (prev != null && prev !== 0) {
      var change = price - prev;
      var pct = (change / prev) * 100;
      var tone = change > 0 ? "up" : change < 0 ? "down" : "flat";
      slot.appendChild(span("ticker-chg " + tone, formatSignedMoney(change, currency) + " (" + formatPct(pct) + ")"));
    }
    slot.appendChild(span("ticker-note", "Publisher of GTA"));
    var asOf = formatAsOf(meta.regularMarketTime);
    if (asOf) slot.appendChild(span("ticker-asof", asOf));
    root.dataset.state = "ready";
    root.setAttribute("aria-busy", "false");
  }

  function fail() {
    slot.className = "ticker-slot is-pending";
    slot.textContent = "TTWO price unavailable";
    root.dataset.state = "unavailable";
    root.dataset.source = "none";
    root.setAttribute("aria-busy", "false");
    console.warn("TTWO price unavailable");
  }

  function fetchJson(url) {
    var signal = typeof AbortSignal !== "undefined" && AbortSignal.timeout
      ? AbortSignal.timeout(TIMEOUT_MS)
      : null;
    return fetch(url, {
      signal: signal || undefined,
      headers: { Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer"
    }).then(function (res) {
      if (!res.ok) throw new Error("status " + res.status);
      return res.json();
    });
  }

  function trySource(index) {
    if (index >= sources.length) {
      fail();
      return;
    }
    fetchJson(sources[index].url).then(function (json) {
      var meta = metaFrom(json, 0);
      if (!meta) throw new Error("no quote");
      render(meta);
      root.dataset.source = sources[index].id;
    }).catch(function () {
      trySource(index + 1);
    });
  }

  trySource(0);
})();
