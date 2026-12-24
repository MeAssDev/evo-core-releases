// EVO Core site: launcher replica, in-game scene, scroll reveal, latest release from the public releases repo.
(function () {
  "use strict";
  var REPO = "MeAssDev/evo-paddock-releases";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- fixed-size mockups scaled to their column ----
  function fit(el, w, h) {
    var box = el.parentElement;
    function apply() {
      var s = Math.min(1, box.clientWidth / w);
      el.style.transform = "scale(" + s + ")";
      box.style.height = Math.ceil(h * s) + "px";
    }
    apply();
    window.addEventListener("resize", apply);
  }
  fit($("#win"), 1200, 740);
  fit($("#game"), 960, 540);

  // ---- scroll reveal (the launcher's PageIn) + active top link ----
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
    var links = $$("#topnav a");
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { so.observe(s); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  // ---- the launcher's NameGradientConverter, same palettes and hash ----
  var PAL = [["#3A0F1A", "#E0213F"], ["#0E2240", "#2F80ED"], ["#2B1440", "#9B51E0"], ["#0D3328", "#27AE60"], ["#3D2A08", "#F2994A"],
    ["#102A36", "#2D9CDB"], ["#3B0E2E", "#EB5797"], ["#262626", "#8E9AAF"], ["#33200A", "#F2C94C"], ["#0B2E2E", "#1ABC9C"]];
  function nameGradient(el, name, firstWordOnly) {
    var s = (firstWordOnly ? name.split(" ")[0] : name).toLowerCase(), h = 17;
    for (var i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
    var p = PAL[Math.abs(h % PAL.length)];
    el.style.setProperty("--a", p[0]);
    el.style.setProperty("--b", p[1]);
    return p;
  }
  $$(".vcard.car").forEach(function (c) { nameGradient(c, c.dataset.name, true); });
  $$(".vcard.track").forEach(function (c) { nameGradient(c, c.dataset.name, false); });

  // ---- launcher window ----
  var win = $("#win"), touched = false;
  function touch() { touched = true; }
  win.addEventListener("pointerdown", touch);

  var secs = $$("#wnav button");
  function show(id) {
    secs.forEach(function (b) { b.classList.toggle("on", b.dataset.sec === id); });
    $$(".w-sec", win).forEach(function (s) { s.classList.toggle("on", s.dataset.sec === id); });
  }
  secs.forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.sec); }); });

  // car / track pickers – real previews and names from data/data.json when present (exported from EVO Core's cache)
  var cars = [{ name: "Porsche 992 GT3 R", brand: "Porsche" }, { name: "BMW M4 GT3", brand: "BMW" }, { name: "Ferrari 296 GT3", brand: "Ferrari" },
    { name: "Mazda MX-5 ND Cup", brand: "Mazda" }, { name: "Porsche 911 GT3 RS (992)", brand: "Porsche" }, { name: "BMW M4 CSL", brand: "BMW" }];
  var tracks = [{ name: "Brands Hatch", layouts: ["Grand Prix", "Indy"] }, { name: "Imola", layouts: ["Grand Prix"] }, { name: "Monza", layouts: ["Grand Prix"] },
    { name: "Spa-Francorchamps", layouts: ["Grand Prix"] }, { name: "Nürburgring", layouts: ["GP", "Sprint"] }];
  var ci = 0, ti = 0, li = 0;
  function img(url) { return url ? "url('" + encodeURI(url).replace(/'/g, "%27") + "')" : ""; }
  function lapFor(a, b) { var t = 82 + ((a * 7 + b * 13) % 31) + ((a * 37 + b * 11) % 1000) / 1000; return Math.floor(t / 60) + ":" + ("0" + (t % 60).toFixed(3)).slice(-6); }
  function paintCard(card, item, isCar) {
    var p = nameGradient(card, item.name, isCar);
    card.style.backgroundImage = item.image ? img(item.image) + ", linear-gradient(45deg," + p[0] + "," + p[1] + ")" : "";
    card.classList.toggle("has-img", !!item.image);
    return p;
  }
  function setCar(i) {
    ci = i; var car = cars[ci], c = $("#carCard");
    var p = paintCard(c, car, true);
    $(".ghostword", c).textContent = car.name.split(" ")[0];
    $("#carName").textContent = car.name;
    $("#carCombo span").textContent = car.name;
    if (!tracks[ti].image) $("#loadHead").style.background = "linear-gradient(45deg," + p[0] + "," + p[1] + ")";
    refreshStats();
  }
  function setTrack(i) {
    ti = i; li = 0; var t = tracks[ti], c = $("#trackCard");
    paintCard(c, t, false);
    $("#trackName").textContent = t.name;
    showLayout();
    var lh = $("#loadHead");
    lh.classList.toggle("has-img", !!t.image);
    if (t.image) lh.style.background = img(t.image) + " center/cover";
    refreshStats();
  }
  function refreshStats() {
    $("#best1").textContent = lapFor(0, ti);
    $("#best2").textContent = lapFor(ci + 1, ti);
    var lay = (tracks[ti].layouts || [])[li];
    $("#loadTitle").textContent = tracks[ti].name + (lay ? " · " + (lay.name || lay) : "");
    $("#loadCar").textContent = cars[ci].name;
  }
  function layoutName(l) { return l ? (typeof l === "string" ? l : l.name + (l.lengthKm ? " · " + l.lengthKm.toFixed(2) + " km" : "")) : ""; }
  function showLayout() {
    var t = tracks[ti], l = (t.layouts || [])[li];
    $("#layoutCombo span").textContent = layoutName(l);
    var im = (l && l.image) || t.image;
    if (im) { $("#trackCard").style.backgroundImage = img(im); $("#loadHead").style.background = img(im) + " center/cover"; }
  }
  $("#layoutCombo").addEventListener("click", function () {
    var ls = tracks[ti].layouts || []; if (!ls.length) return;
    li = (li + 1) % ls.length; showLayout(); refreshStats();
  });

  // picker overlay: brands → tiles, like CarPickerOverlay
  function openPicker(isCar) {
    var grid = $("#pkGrid"), list = isCar ? cars : tracks, last = null;
    grid.textContent = "";
    $("#pkTitle").textContent = isCar ? "CHOOSE A CAR" : "CHOOSE A TRACK";
    $("#pkCount").textContent = list.length + (isCar ? " cars" : " tracks") + " from the game";
    var order = list.map(function (x, i) { return i; });
    if (isCar) order.sort(function (a, b) { return (list[a].brand || "").localeCompare(list[b].brand || "") || list[a].name.localeCompare(list[b].name); });
    order.forEach(function (i) {
      var it = list[i];
      if (isCar && it.brand && it.brand !== last) { last = it.brand; grid.appendChild(Object.assign(document.createElement("div"), { className: "pk-brand", textContent: it.brand.toUpperCase() })); }
      var tile = document.createElement("div");
      tile.className = "pk-tile" + (i === (isCar ? ci : ti) ? " on" : "");
      var p = nameGradient(tile, it.name, isCar);
      if (it.image) tile.style.backgroundImage = img(it.image) + ", linear-gradient(45deg," + p[0] + "," + p[1] + ")";
      var nm = document.createElement("div"); nm.className = "vname";
      var t = document.createElement("span"); t.textContent = it.name;
      var sub = isCar ? it["class"] : [it.country, it.layouts && it.layouts.length ? (it.layouts.length > 1 ? it.layouts.length + " layouts" : layoutName(it.layouts[0])) : ""].filter(Boolean).join(" · ");
      if (sub) { var sm = document.createElement("small"); sm.textContent = sub; t.appendChild(sm); }
      nm.appendChild(t); tile.appendChild(nm);
      tile.addEventListener("click", function () { (isCar ? setCar : setTrack)(i); $("#picker").hidden = true; });
      grid.appendChild(tile);
    });
    $("#picker").hidden = false; grid.scrollTop = 0;
  }
  $("#carCard").addEventListener("click", function () { openPicker(true); });
  $("#carCombo").addEventListener("click", function () { openPicker(true); });
  $("#trackCard").addEventListener("click", function () { openPicker(false); });
  $("#pkClose").addEventListener("click", function () { $("#picker").hidden = true; });

  fetch("data/data.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    function path(x) { return x ? "data/" + x.replace(/^\.?\/?(data\/)?/, "") : ""; }
    if (d.cars && d.cars.length) {
      cars = d.cars.map(function (c) { return { name: c.name, brand: c.brand || c.name.split(" ")[0], "class": [c["class"], c.year].filter(Boolean).join(" · "), image: path(c.image) }; });
      var pref = cars.findIndex(function (c) { return c.name === "BMW M4 GT3"; }); if (pref < 0) pref = cars.findIndex(function (c) { return /GT3/.test(c.name); });
      setCar(pref < 0 ? 0 : pref);
      showroom.render();
      var road = cars.find(function (c) { return c.name === "BMW M4 CSL"; }) || cars[0];
      var fc = $(".f-side .vcard");
      paintCard(fc, road, true);
      $(".vname span", fc).textContent = road.name; $(".ghostword", fc).textContent = road.brand;
    }
    if (d.tracks && d.tracks.length) {
      tracks = d.tracks.map(function (t) {
        var ls = (t.layouts || []).map(function (l) { return typeof l === "string" ? { name: l } : { name: l.name, lengthKm: l.lengthKm, image: path(l.image) }; });
        return { name: t.name, country: t.country, layouts: ls, image: path(t.image) };
      });
      var bh = tracks.findIndex(function (t) { return /brands/i.test(t.name); });
      setTrack(bh < 0 ? 0 : bh);
    }
    var fr = d.freeroam;
    if (fr && fr.image) {
      var map = $("#map");
      $$(".pin", map).forEach(function (p) { map.removeChild(p); });
      map.classList.add("has-img");
      var frame = document.createElement("div"); frame.className = "map-frame";
      frame.style.aspectRatio = (fr.imageWidth || 1800) + " / " + (fr.imageHeight || 1440);
      frame.style.backgroundImage = img(path(fr.image));
      map.appendChild(frame);
      (fr.towns || []).forEach(function (tw) {
        var l = document.createElement("span"); l.className = "town s" + (tw.size || 1);
        l.style.left = (tw.x * 100) + "%"; l.style.top = (tw.y * 100) + "%"; l.textContent = tw.name;
        frame.appendChild(l);
      });
      var first = null;
      (fr.spawns || []).forEach(function (sp) {
        var b = document.createElement("button");
        b.className = "pin"; b.style.left = (sp.x * 100) + "%"; b.style.top = (sp.y * 100) + "%";
        b.title = sp.name; b.setAttribute("aria-label", sp.name);
        b.addEventListener("click", function () { $$(".pin", frame).forEach(function (x) { x.classList.toggle("on", x === b); }); $("#spawnName").textContent = sp.name; });
        frame.appendChild(b);
        if (!first || sp.name === "Touristenfahrten") first = [b, sp];
      });
      if (first) { first[0].classList.add("on"); $("#spawnName").textContent = first[1].name; }
      $(".maplbl", map).textContent = (fr.name || "Eifel").toUpperCase() + " · " + (fr.spawns || []).length + " CAR PARKS";
    }
    var nl = tracks.reduce(function (n, t) { return n + (t.layouts || []).length; }, 0);
    $("#wstatus").textContent = "Ready – " + cars.length + " cars, " + tracks.length + " tracks (" + nl + " layouts), 1 Free Roam world";
  }).catch(function () { /* no exported data: vector placeholders, as the app shows without previews */ });

  // combos that cycle through options
  $$("[data-cycle]").forEach(function (c) {
    var opts = c.dataset.cycle.split("|"), i = 0;
    c.addEventListener("click", function () { i = (i + 1) % opts.length; $("span", c).textContent = opts[i]; });
  });

  // sliders
  function slider(id, out, fmt) {
    var r = $("#" + id);
    function upd() {
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
      $("#" + out).textContent = fmt(+r.value);
    }
    r.addEventListener("input", upd); upd();
  }
  slider("tod", "tval", function (v) { var m = v * 15; return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); });
  slider("tsp", "sval", function (v) { return "×" + v; });
  slider("tmp", "cval", function (v) { return v + " °C"; });
  slider("wnd", "wval", function (v) { return (v / 10).toFixed(1); });

  // session modes
  var sess = {
    "PRACTICE": "Practice · 60 min · start in the pit lane",
    "HOTLAP": "Hotlap · unlimited laps · flying start",
    "HOT STINT": "Hot stint · 10 laps · tyre and fuel wear",
    "QUICK RACE": "Quick race · 10 laps · 15 AI opponents · grid start",
    "WEEKEND": "Race weekend · practice, qualifying, race"
  };
  function tabs(sel, cb) {
    $$(sel).forEach(function (t, i, all) {
      t.addEventListener("click", function () { all.forEach(function (x) { x.classList.toggle("on", x === t); }); if (cb) cb(t, i); });
    });
  }
  tabs("#modes span", function (t) { $("#sessInfo").textContent = sess[t.textContent] || ""; });
  tabs(".cats span"); tabs(".filters .seg span");

  // loading popup – the steps the app reads from the game log
  var loadSteps = [
    [0.08, "Starting Assetto Corsa EVO…"], [0.28, "Game is up – loading the session…"], [0.55, "Loading the track…"],
    [0.8, "Loading the car…"], [1, "On track. Have a good drive!"]
  ];
  var timers = [];
  function launch() {
    timers.forEach(clearTimeout); timers = [];
    var load = $("#load"), bar = $("#loadBar"), msg = $("#loadMsg"), spin = $("#spin");
    load.hidden = false; spin.className = "spin"; bar.style.transform = "scaleX(0)";
    loadSteps.forEach(function (s, i) {
      timers.push(setTimeout(function () {
        bar.style.transform = "scaleX(" + s[0] + ")"; msg.textContent = s[1];
        if (i === 1) { $("#gdot").classList.add("on"); $("#gtext").textContent = "game running"; }
        if (i === loadSteps.length - 1) spin.className = "spin done";
      }, reduced ? 0 : 200 + i * 900));
    });
  }
  $("#go").addEventListener("click", launch);
  $$("[data-go]").forEach(function (b) { b.addEventListener("click", launch); });
  $("#loadClose").addEventListener("click", function () { $("#load").hidden = true; });

  // free roam
  $$(".pin").forEach(function (p) {
    p.addEventListener("click", function () {
      $$(".pin").forEach(function (x) { x.classList.toggle("on", x === p); });
      $("#spawnName").textContent = p.dataset.name;
    });
  });
  $$(".tg, .sw, .chk").forEach(function (t) { t.addEventListener("click", function () { t.classList.toggle("on"); }); });

  // showroom: catalogue (brands → hero → cars) and configurator with the app's six tabs
  var showroom = (function () {
    var brand = null, car = null, tab = 0, rotY = 0, zoom = 1;
    var PAINT = [["Guards Red", "#d0172f"], ["Racing Yellow", "#f2c230"], ["Shark Blue", "#1f6fd1"], ["Python Green", "#5fb83a"], ["Lava Orange", "#f06a1d"],
      ["GT Silver", "#b8bcc4"], ["Carrara White", "#eceae4"], ["Jet Black", "#16181d"], ["Gentian Blue", "#1e2f6b"], ["Ruby Star", "#c2185b"]];
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function brandsOf() {
      var m = {};
      cars.forEach(function (c) { (m[c.brand] = m[c.brand] || []).push(c); });
      return Object.keys(m).sort().map(function (b) { return { name: b, cars: m[b] }; });
    }
    function meta(c) { return [c.year, c["class"] && c["class"].split(" · ")[0], "Factory livery"].filter(Boolean).join(" · "); }
    function hero(c) {
      car = c;
      var h = $("#srHero"), p = nameGradient(h, c.name, true);
      h.style.backgroundImage = (c.image ? img(c.image) + "," : "") + "linear-gradient(45deg," + p[0] + "," + p[1] + ")";
      $("#srGhost").textContent = c.brand;
      $("#srBrand").textContent = c.brand.toUpperCase();
      $("#srName").textContent = c.name;
      $("#srMeta").textContent = meta(c);
      $$("#srCars .pk-tile").forEach(function (t) { t.classList.toggle("on", t._car === c); });
    }
    function pickBrand(b) {
      brand = b;
      $$("#srBrands .sr-b").forEach(function (x) { x.classList.toggle("on", x._b === b); });
      var grid = $("#srCars"); grid.textContent = "";
      b.cars.forEach(function (c) {
        var t = el("div", "pk-tile"); t._car = c;
        var p = nameGradient(t, c.name, true);
        if (c.image) t.style.backgroundImage = img(c.image) + ", linear-gradient(45deg," + p[0] + "," + p[1] + ")";
        var nm = el("div", "vname"), sp = el("span", null, c.name);
        if (c["class"]) sp.appendChild(el("small", null, c["class"]));
        nm.appendChild(sp); t.appendChild(nm);
        t.addEventListener("click", function () { hero(c); });
        t.addEventListener("dblclick", function () { hero(c); configure(); });
        grid.appendChild(t);
      });
      hero(b.cars[0]);
    }
    function render() {
      var list = $("#srBrands"); list.textContent = "";
      var bs = brandsOf();
      bs.forEach(function (b) {
        var r = el("div", "sr-b"); r._b = b;
        r.appendChild(el("span", null, b.name)); r.appendChild(el("em", null, String(b.cars.length)));
        r.addEventListener("click", function () { pickBrand(b); });
        list.appendChild(r);
      });
      var start = bs.find(function (b) { return b.name === "Porsche"; }) || bs[0];
      pickBrand(start);
      var gt3rs = start.cars.find(function (c) { return /GT3 RS/.test(c.name); });
      if (gt3rs) hero(gt3rs);
    }
    // configurator
    function swatches(parent, label, chosen, onPick) {
      parent.appendChild(el("div", "lbl", label));
      var row = el("div", "sr-sw");
      PAINT.forEach(function (c, i) {
        var b = el("button"); b.style.setProperty("--c", c[1]); b.title = c[0];
        if (i === chosen) b.classList.add("on");
        b.addEventListener("click", function () { $$("button", row).forEach(function (x) { x.classList.toggle("on", x === b); }); if (onPick) onPick(c); });
        row.appendChild(b);
      });
      parent.appendChild(row);
    }
    function pills(parent, label, opts, on) {
      parent.appendChild(el("div", "lbl", label));
      var seg = el("div", "seg");
      opts.forEach(function (o, i) {
        var x = el("span", i === (on || 0) ? "on" : "", o);
        x.addEventListener("click", function () { $$("span", seg).forEach(function (y) { y.classList.toggle("on", y === x); }); });
        seg.appendChild(x);
      });
      parent.appendChild(seg);
    }
    function part(parent, name, sub, open) {
      var r = el("div", "sr-part" + (open ? " on" : ""));
      var chip = el("i"); chip.style.background = PAINT[0][1];
      r.appendChild(chip);
      var t = el("div"); t.appendChild(el("b", null, name)); t.appendChild(el("small", "muted", sub)); r.appendChild(t);
      parent.appendChild(r);
      return chip;
    }
    function body() {
      var b = $("#srBody"); b.textContent = ""; b.scrollTop = 0;
      if (tab === 0) {
        b.appendChild(el("div", "lbl", "Start from"));
        ["Factory livery", "My configuration from the game", "Saved: Track day", "Saved: Night race"].forEach(function (n, i) {
          var r = el("div", "sr-part" + (i === 0 ? " on" : ""));
          var th = el("i", "thumb"); if (car.image) th.style.backgroundImage = img(car.image);
          r.appendChild(th);
          var t = el("div"); t.appendChild(el("b", null, n)); t.appendChild(el("small", "muted", i < 2 ? (i ? "last_season" : "from the game") : "variant")); r.appendChild(t);
          r.addEventListener("click", function () { $$(".sr-part", b).forEach(function (x) { x.classList.toggle("on", x === r); }); $("#srCBase").textContent = n; });
          b.appendChild(r);
        });
      } else if (tab === 1) {
        var chip = part(b, "Body paint", "SKIN · CARPAINT", true);
        swatches(b, "Factory colours", 0, function (c) { chip.style.background = c[1]; $("#srCBase").textContent = c[0] + " · unsaved changes"; });
        pills(b, "Finish", ["Gloss", "Metallic", "Pearl", "Matte", "Satin"], 1);
        part(b, "Roof", "CARBON", false); part(b, "Mirrors", "BODY", false);
      } else if (tab === 2) {
        pills(b, "Rim design", ["Factory", "Forged 10-spoke", "Centre lock", "Aftermarket"], 0);
        var r = part(b, "Rims", "RIM", true);
        swatches(b, "Rim colour", 7, function (c) { r.style.background = c[1]; });
        var cal = part(b, "Brake calipers", "CALIPER", false); cal.style.background = "#f2c230";
      } else if (tab === 3) {
        ["Seats", "Leather", "Stitching", "Steering wheel", "Alcantara"].forEach(function (n, i) { part(b, n, ["SEAT", "LEATHER", "TRIM", "STEER", "ALCANT"][i], i === 0); });
        swatches(b, "Colour", 7);
      } else if (tab === 4) {
        ["Rear wing", "Splitter", "Window frames", "Badges"].forEach(function (n, i) { part(b, n, ["CARBON", "CARBON", "BODY", "BADGE"][i], i === 0); });
        swatches(b, "Colour", 7);
      } else {
        b.appendChild(el("div", "lbl", "Race number"));
        b.appendChild(el("div", "tbox sr-num", "7"));
        [["Ballast", 0, 50, 10, " kg"], ["Restrictor", 0, 20, 0, " %"]].forEach(function (x) {
          var lab = el("label", "sr-range");
          var head = el("span", null, x[0] + ": "), val = el("b", null, x[3] + x[4]); head.appendChild(val);
          var r = document.createElement("input"); r.type = "range"; r.min = x[1]; r.max = x[2]; r.value = x[3];
          function u() { val.textContent = r.value + x[4]; r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); }
          r.addEventListener("input", u); u();
          lab.appendChild(head); lab.appendChild(r); b.appendChild(lab);
        });
        b.appendChild(el("p", "muted sr-note", "Pick a saved variant in Drive and Free Roam – the game gets it on quick launch."));
      }
    }
    function stage() {
      var st = $("#srStage");
      st.style.setProperty("--img", car.image ? img(car.image) : "none");
      var p = nameGradient(st, car.name, true);
      st.classList.toggle("noimg", !car.image);
      rotY = 0; zoom = 1; st.style.setProperty("--ry", "0deg"); st.style.setProperty("--z", 1);
    }
    function configure() {
      $("#srCatalog").hidden = true; $("#srConfig").hidden = false; $(".sr-brands").hidden = true;
      $("#srCName").textContent = car.name; $("#srCBase").textContent = "Factory livery";
      tab = 0; $$("#srTabs span").forEach(function (t, i) { t.classList.toggle("on", i === 0); });
      stage(); body();
    }
    $("#srConfigure").addEventListener("click", configure);
    $("#srBack").addEventListener("click", function () { $("#srCatalog").hidden = false; $("#srConfig").hidden = true; $(".sr-brands").hidden = false; });
    $$("#srTabs span").forEach(function (t, i) {
      t.addEventListener("click", function () { tab = i; $$("#srTabs span").forEach(function (x) { x.classList.toggle("on", x === t); }); body(); });
    });
    $("#srDrive").addEventListener("click", function () { setCar(cars.indexOf(car)); show("drive"); launch(); });
    $("#srGo").addEventListener("click", function () { setCar(cars.indexOf(car)); show("drive"); launch(); });
    (function () {
      var st = $("#srStage"), x0 = null, moved = 0, doors = false;
      st.addEventListener("pointerdown", function (e) { x0 = e.clientX; moved = 0; st.setPointerCapture(e.pointerId); });
      st.addEventListener("pointerup", function () { if (x0 !== null && moved < 4) { doors = !doors; $("#srDoors").textContent = "Doors: " + (doors ? "open" : "closed"); } x0 = null; });
      st.addEventListener("pointermove", function (e) {
        if (x0 === null) return;
        moved += Math.abs(e.clientX - x0);
        rotY = Math.max(-18, Math.min(18, rotY + (e.clientX - x0) / 8)); x0 = e.clientX;
        st.style.setProperty("--ry", rotY + "deg");
      });
      st.addEventListener("wheel", function (e) { e.preventDefault(); zoom = Math.max(.8, Math.min(1.6, zoom - e.deltaY / 800)); st.style.setProperty("--z", zoom); }, { passive: false });
    })();
    return { render: render };
  })();
  showroom.render();

  // mods: drop highlight and install
  (function () {
    var dz = $("#dz");
    ["dragenter", "dragover"].forEach(function (ev) { win.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("hot"); show("content"); touch(); }); });
    ["dragleave", "drop"].forEach(function (ev) { win.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("hot"); }); });
    $("#inst").addEventListener("click", function () {
      var n = $$(".popup .chk.on").length;
      $(".popup .h2").textContent = n ? "Installed " + n + (n === 1 ? " item" : " items") + " ✓" : "Nothing selected";
      $("#wdrop i").textContent = "0";
      $("#wstatus").textContent = n ? "Installed: " + n + " – mods are ready in the game" : "Nothing selected";
    });
  })();

  // graphics presets
  var presets = [
    [false, "DLSS – Performance", false, false, "Low", "Off", "Low", "Off"],
    [true, "DLSS – Quality", true, false, "Medium", "Low", "Medium", "120"],
    [false, "DLSS – Quality", true, false, "Medium", "Medium", "Medium", "Off"],
    [false, "DLAA", true, false, "High", "High", "High", "Off"],
    [false, "Native", true, true, "Ultra", "Ultra", "Ultra", "60"]
  ];
  tabs("#presets span", function (t, i) {
    var p = presets[i], sws = $$(".cols .sw"), cbs = $$(".cols .combo span");
    sws[0].classList.toggle("on", p[0]); sws[1].classList.toggle("on", p[2]); sws[2].classList.toggle("on", p[3]);
    cbs[0].textContent = p[1]; cbs[1].textContent = p[4]; cbs[2].textContent = p[5]; cbs[3].textContent = p[6]; cbs[4].textContent = p[7];
  });

  // auto tour through the launcher until the visitor clicks it
  if (!reduced && "IntersectionObserver" in window) {
    var order = ["drive", "free", "show", "content", "online", "settings"], k = 0, tour = null;
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !tour) tour = setInterval(function () { if (touched || !$("#load").hidden) return; k = (k + 1) % order.length; show(order[k]); }, 4200);
      if (!vis && tour) { clearInterval(tour); tour = null; }
    }, { threshold: .5 }).observe(win);
  }

  // ---- in-game scene: live values ----
  (function () {
    var leds = $("#gleds");
    for (var i = 0; i < 15; i++) leds.appendChild(document.createElement("i"));
    var L = $$("i", leds), path = $("#gpath"), dot = $("#gcar"), len = path.getTotalLength();
    var t0 = performance.now(), lapStart = 84.381;
    function fmt(t) { return Math.floor(t / 60) + ":" + ("0" + (t % 60).toFixed(3)).slice(-6); }
    function frame(now) {
      var t = (now - t0) / 1000;
      var cyc = (t % 3.2) / 3.2, gear = 3 + Math.floor((t / 3.2) % 3);
      var rpm = 4200 + cyc * 3600, n = Math.round(cyc * 15);
      L.forEach(function (e, j) { e.className = j < n ? (j < 8 ? "g" : j < 12 ? "y" : "r") : ""; });
      $("#grpm").textContent = Math.round(rpm / 10) * 10 >= 1000 ? (Math.round(rpm / 10) * 10).toLocaleString("en-US").replace(",", " ") : rpm;
      $("#ggear").textContent = gear;
      $("#gspd").textContent = Math.round(90 + gear * 22 + cyc * 26);
      $("#gcur").textContent = fmt(lapStart + t);
      var d = -0.312 + Math.sin(t / 2.3) * 0.18;
      var g = $("#gdelta"); g.textContent = (d < 0 ? "−" : "+") + Math.abs(d).toFixed(3); g.style.color = d < 0 ? "var(--good)" : "var(--acc)";
      var bar = $("#gdbar"), w = Math.min(50, Math.abs(d) * 120);
      bar.style.width = w + "%"; bar.style.left = d < 0 ? "50%" : (50 - w) + "%"; bar.style.background = d < 0 ? "var(--good)" : "var(--acc)";
      var pt = path.getPointAtLength(((t * 60) % len));
      dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y);
      requestAnimationFrame(frame);
    }
    if (!reduced) {
      var started = false;
      new IntersectionObserver(function (es) { if (es[0].isIntersecting && !started) { started = true; requestAnimationFrame(frame); } }).observe($("#game"));
    }
    var map = { "Tachometer": ".g-rpm", "Lap times": ".g-times", "Tyres": ".g-tyres", "Track map": ".g-map", "CMRT Essential HUD": ".g-delta" };
    $$(".g-app").forEach(function (a) {
      a.addEventListener("click", function () {
        a.classList.toggle("on");
        var w = map[a.childNodes[1].textContent.trim()];
        if (w) $(w, $("#game")).classList.toggle("off", !a.classList.contains("on"));
      });
    });
    var fuel = $$(".g-app")[3]; // fuel app starts off and has no widget in the scene
    fuel.title = "Fuel";
    $$(".g-prof b").forEach(function (b) { b.addEventListener("click", function () { $$(".g-prof b").forEach(function (x) { x.classList.toggle("on", x === b); }); }); });
  })();

  // ---- latest release + changes ----
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function items(body) {
    return (body || "").split(/\r?\n/).filter(function (l) { return /^\s*[-*]\s+/.test(l); })
      .map(function (l) { return l.replace(/^\s*[-*]\s+/, "").replace(/[`*]/g, ""); });
  }
  fetch("https://api.github.com/repos/" + REPO + "/releases?per_page=8")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      list = list.filter(function (r) { return !r.draft && /^v\d/.test(r.tag_name); });
      if (!list.length) { renderChanges({}); return; }
      var latest = list[0], ver = latest.tag_name.replace(/^v/, "");
      var exes = (latest.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); });
      var exe = exes.filter(function (a) { return a.name === "EvoCore.exe"; })[0] || exes[0];
      $("#ver").textContent = "v" + ver + (exe ? " · " + Math.round(exe.size / 1048576) + " MB" : "") + " · Windows 10/11";
      $("#relpill").textContent = "v" + ver;
      $(".dot", $("#relpill").parentNode).classList.add("on");
      $$(".vnum").forEach(function (v) { v.textContent = ver; });
      if (exe) $$(".dl-link").forEach(function (a) { a.href = exe.browser_download_url; });

      var dates = {};
      list.forEach(function (r) { dates[r.tag_name.replace(/^v/, "")] = r.published_at; });
      renderChanges(dates);
    })
    .catch(function () { renderChanges({}); });

  // English notes live next to the page (changelog.md); release dates come from GitHub when available.
  var rendered = false;
  function renderChanges(dates) {
    if (rendered) return; rendered = true;
    fetch("changelog.md").then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (md) {
      var secs = md.split(/^## /m).slice(1).slice(0, 4);
      if (!secs.length) return;
      var box = $("#changes"); box.textContent = "";
      secs.forEach(function (sec, i) {
        var ver = sec.split(/\r?\n/)[0].trim();
        var card = el("article", "card rel"), head = el("header");
        head.appendChild(el("h3", null, "v" + ver));
        if (i === 0) head.appendChild(el("span", "pill new", "latest"));
        if (dates[ver]) {
          var t = el("time", null, new Date(dates[ver]).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }));
          t.dateTime = dates[ver]; head.appendChild(t);
        }
        card.appendChild(head);
        var ul = el("ul"), it = items(sec);
        (it.length ? it : ["Fixes and improvements."]).forEach(function (s) { ul.appendChild(el("li", null, s)); });
        card.appendChild(ul); box.appendChild(card);
      });
    }).catch(function () { /* keep the static link */ });
  }
})();
