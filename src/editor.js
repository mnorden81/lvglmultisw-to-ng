/* MultiSwitch NG editor: edit lvglMultiSwNG configurations on the radio's SD card. */
(function () {
  "use strict";
  const N = NgFile;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enc = new TextEncoder(), dec = new TextDecoder();
  const NG = "WIDGETS/lvglMultiSwNG";

  // ------------------------------------------------------------------- texts ---
  // German is the key; English is the translation.
  const EN = {
    "SD-Karte öffnen": "Open SD card", "SD-Karte nur lesen": "Read SD card only", "Beispielkarte": "Sample card",
    "Modelle auf der Karte": "Models on the card", "Gelesen aus /MODELS/*.yml (nur der Name). Modelldateien werden nicht verändert.": "Read from /MODELS/*.yml (name only). Model files are never changed.",
    "Vorschau ähnlich dem Sender (480 × 272), Farben ungefähr. Klick auf einen Button wählt ihn aus.": "Preview similar to the radio (480 × 272), colours approximate. Click a button to select it.",
    "+ Button": "+ Button", "+ Tab": "+ Tab", "Rückgängig": "Undo", "Änderungen ansehen": "Show changes", "Auf SD speichern": "Save to SD", "Datei anzeigen": "Show file",
    "Button": "Button", "Tab": "Tab", "Allgemein": "General", "Löschen": "Delete", "Tab löschen": "Delete tab",
    "Name": "Name", "Typ": "Type", "Ausgang": "Output", "Adresse": "Address", "Text links": "Left text", "Text rechts": "Right text",
    "Farbe": "Colour", "Textfarbe": "Text colour", "Schrift": "Font", "Gruppe": "Group", "Bild": "Image", "Sichtbar": "Visible",
    "Schalter": "Switch", "Tab-Schalter": "Tab switch", "Spalten": "Columns", "Höhe": "Height", "Protokoll": "Protocol",
    "Ziel (CRSF)": "Destination (CRSF)", "ELRS-Version": "ELRS version", "LED-Farben senden": "Send LED colours",
    "S.Port Phys. ID": "S.Port phys. ID", "S.Port App ID": "S.Port app ID", "Intervall ms": "Interval ms", "Button-Abstand": "Button spacing", "Auto-Speichern": "Auto save",
    "0 = an ELRS-Empfänger (ELRS 4)": "0 = to the ELRS receiver (ELRS 4)", "-1 = Standard": "-1 = default", "Adresse des Schaltmoduls": "Address of the switch module",
    "0 = automatisch, sonst 30…240": "0 = automatic, otherwise 30…240", "-1 = Tab-Adresse (%s)": "-1 = tab address (%s)", "gleiche Nummer = nur einer an": "same number = only one on",
    "kein Bild": "no image", "%s (fehlt)": "%s (missing)", "keiner": "none", "am Sender zugewiesen (Nr. %s)": "assigned on the radio (no. %s)",
    "Eigene Farbe": "Own colour", "Thema: %s": "Theme: %s", "vom Sender (%s)": "from radio (%s)",
    "Primär 1": "Primary 1", "Primär 2": "Primary 2", "Primär 3 (Text)": "Primary 3 (text)", "Sekundär 1": "Secondary 1", "Sekundär 2": "Secondary 2",
    "Sekundär 3 (Button)": "Secondary 3 (button)", "Fokus": "Focus", "Bearbeiten": "Edit", "Aktiv": "Active", "Warnung": "Warning", "Inaktiv": "Disabled",
    "Standard": "Standard", "Fett": "Bold", "Winzig": "Tiny", "Klein": "Small", "Mittel": "Medium", "Groß": "Large", "Sehr groß": "Extra large",
    "3-Positionen": "3Pos", "Taster": "Momentary", "Schieberegler": "Slider",
    "Buttons im Tab „%s“ (Adresse %s)": "Buttons in tab “%s” (address %s)", "%s, Adr. %s / Ausg. %s": "%s, addr. %s / out %s", "ausgeblendet": "hidden",
    "nach oben": "up", "nach unten": "down", "Kein Button gewählt.": "No button selected.",
    "Für „%s“ gibt es noch keine Konfiguration.": "There is no configuration for “%s” yet.", "Mit einem Tab und acht Buttons beginnen": "Start with one tab and eight buttons",
    "Prüfung ok (Regeln aus config.lua)": "Check ok (rules from config.lua)",
    "Widget-Konfig. Platz %s, Gen. %s": "widget config slot %s, gen. %s", "noch keine Widget-Konfig.": "no widget config yet", "Widget nicht auf dem Bildschirm": "widget not on a screen",
    "Beispielkarte (Beispielinhalt)": "Sample card (sample content)", "Echte Karte, nur lesen": "Real card, read only", "Echte Karte, lesen und schreiben": "Real card, read and write",
    "Bitte zuerst die SD-Karte öffnen: Sender per USB anstecken, „USB-Speicher (SD)“ wählen, dann hier „SD-Karte öffnen“ und das Hauptverzeichnis der Karte wählen.":
      "Open the SD card first: connect the radio by USB, choose “USB Storage (SD)”, then click “Open SD card” here and select the root folder of the card.",
    "Auf dieser Karte gibt es keinen Ordner MODELS. Bitte das Hauptverzeichnis der SD-Karte wählen.": "There is no MODELS folder on this card. Please select the root folder of the SD card.",
    "Hinweis: Wilhelms Widget ist auf dieser Karte nicht installiert. ": "Note: the lvglMultiSwNG widget is not installed on this card. ",
    "%s Modelle gefunden. Bitte links ein Modell wählen.": "%s models found. Choose a model on the left.",
    "Tab mit seinen Buttons gelöscht. Rückgängig ist möglich.": "Tab and its buttons deleted. Undo is possible.",
    "Neue Datei %s (Generation %s)": "New file %s (generation %s)", "Markiert: geänderte oder neue Zeilen gegenüber dem geladenen Stand.": "Marked: lines changed or added compared to the loaded file.",
    "Nur lesen: Datei zum Kopieren": "Read only: file to copy", "Im Modus „nur lesen“ kann die Seite nicht schreiben. Diese Datei gehört nach %s.": "In read-only mode the page cannot write. This file belongs to %s.",
    "Gesichert: %s": "Backed up: %s", "Geschrieben: %s (Generation %s)": "Written: %s (generation %s)", "Zurückgelesen und verglichen: ok": "Read back and compared: ok",
    "Rücklesen stimmt nicht überein": "Read-back differs", "FEHLER: %s": "ERROR: %s", "Speichern": "Save",
    "Gespeichert in Platz %s, Generation %s. Sender abstecken, das Widget lädt den neuen Stand beim Modellstart.": "Saved to slot %s, generation %s. Disconnect the radio; the widget loads the new state when the model starts.",
    "Speichern fehlgeschlagen: %s": "Save failed: %s", "Beispielkarte: geschrieben wurde nur in den Speicher dieser Seite.": "Sample card: written only to this page's memory.",
    "Dieser Browser kann nicht auf Ordner schreiben. Bitte Chrome oder Edge nehmen, oder „SD-Karte nur lesen“.": "This browser cannot write to folders. Use Chrome or Edge, or “Read SD card only”.",
    "Ordnerzugriff nicht erlaubt (%s).": "Folder access not allowed (%s).",
    "Beispielkarte geladen (Beispielinhalt). Button anklicken, rechts ändern, „Änderungen ansehen“, „Auf SD speichern“.": "Sample card loaded (sample content). Click a button, change it on the right, “Show changes”, “Save to SD”.",
    "Kopieren": "Copy", "Kopiert": "Copied", "Kopieren nicht erlaubt": "Copy not allowed", "Schließen": "Close",
    "Ungespeicherte Änderungen an „%s“ bleiben erhalten, solange die Seite offen ist.": "Unsaved changes to “%s” are kept while the page is open.",
    "Altes Widget: diese NG-Version kennt keine lokalen Schalter.": "Older widget: this NG version has no local switches.",
    "Schalter 2": "Switch 2", "Aktivierung": "Activation", "Schalter setzen": "Set switch", "Sticky": "Sticky", "nicht Sticky": "not Sticky",
    "Nur logische Schalter, die im Modell als Sticky angelegt sind. Der Button setzt den Schalter (unabhängig von CRSF/S.Port).":
      "Only logical switches set up as Sticky in the model. The button sets the switch (independent of CRSF/S.Port).",
    "Im Modell ist kein logischer Schalter als Sticky angelegt. Am Sender unter „Logische Schalter“ einen mit Funktion Sticky anlegen.":
      "No logical switch is set up as Sticky in this model. On the radio, add one with function Sticky under “Logical switches”.",
    "Sender %s, EdgeTX %s: logische Schalter L01–L64 sind auswählbar.": "Radio %s, EdgeTX %s: logical switches L01–L64 can be selected.",
    "Sender nicht erkannt (RADIO/radio.yml): Eingangsschalter werden nur angezeigt, Zuordnung am Sender.":
      "Radio not recognised (RADIO/radio.yml): input switches are only shown, assign them on the radio.",
    "am Sender": "on the radio",
    "Alle Ausgänge sind belegt.": "All switch outputs are assigned.", "Keine freie Adresse mehr.": "No unused switch address.",
    "Adresse %s ist voll: neuer Button an Adresse %s, Ausgang %s.": "Address %s is full: new button at address %s, output %s.",
    "Aus": "Off", "Schalter (Typ)": "Toggle", "Allgemein": "General", "Ausgang %d": "Output %d", "Links": "Left", "Rechts": "Right", "Tab %d": "Tab %d",
    // problems
    "p.text": "%s: %s too long or invalid (max. %s bytes)", "p.range": "%s: %s must be %s…%s", "p.unknown": "%s: unknown field %s",
    "p.newer": "%s: field %s is not known by the installed widget", "p.noTab": "At least one tab is needed", "p.dupTab": "Duplicate tab ID",
    "p.height": "%s: height 0 or 30…240", "p.tabSwitch": "%s: switch already assigned to another tab", "p.noTabFor": "%s: belongs to no tab",
    "p.dupControl": "Duplicate button ID", "p.sliderWm": "%s: slider is not supported by S.Port WM", "p.acwType": "%s: %s is not supported by S.Port ACW",
    "p.sliderLocal": "%s: a slider cannot set a local switch", "p.acwNumber": "%s: ACW switch number must be 1…255",
    "p.dupOutput": "%s: address %s / output %s already used by “%s”", "p.dupLocal": "%s: local switch already assigned", "p.switchOnTab": "%s: switch already assigned to a tab",
    "p.notSticky": "%s: %s is not set up as Sticky in the model", "p.feedsSelf": "%s: %s is both input and output of this button",
  };
  const DE = {
    "Schalter (Typ)": "Schalter",
    "p.text": "%s: %s zu lang oder ungültig (max. %s Byte)", "p.range": "%s: %s muss %s…%s sein", "p.unknown": "%s: unbekanntes Feld %s",
    "p.newer": "%s: Feld %s kennt das installierte Widget nicht", "p.noTab": "Mindestens ein Tab ist nötig", "p.dupTab": "Tab-ID doppelt",
    "p.height": "%s: Höhe 0 oder 30…240", "p.tabSwitch": "%s: Schalter schon einem anderen Tab zugewiesen", "p.noTabFor": "%s: gehört zu keinem Tab",
    "p.dupControl": "Button-ID doppelt", "p.sliderWm": "%s: Schieberegler geht nicht mit S.Port WM", "p.acwType": "%s: %s geht nicht mit S.Port ACW",
    "p.sliderLocal": "%s: Schieberegler kann keinen lokalen Schalter setzen", "p.acwNumber": "%s: ACW-Schaltnummer muss 1…255 sein",
    "p.dupOutput": "%s: Adresse %s / Ausgang %s schon belegt von „%s“", "p.dupLocal": "%s: lokaler Schalter doppelt", "p.switchOnTab": "%s: Schalter schon einem Tab zugewiesen",
    "p.notSticky": "%s: %s ist im Modell nicht als Sticky angelegt", "p.feedsSelf": "%s: %s ist Eingang und Ausgang desselben Buttons",
  };
  let lang = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "de"])
    .some((l) => String(l).toLowerCase().startsWith("de")) ? "de" : "en";
  try { lang = localStorage.getItem("msw.lang") || lang; } catch (e) { /* no storage */ }
  function t(k, ...a) {
    let s = lang === "en" ? (EN[k] !== undefined ? EN[k] : k) : (DE[k] !== undefined ? DE[k] : k);
    for (const v of a) s = s.replace(/%[sd]/, String(v));
    return s;
  }
  const TYPES = () => ["", "Button", lang === "de" ? "Schalter" : "Toggle", t("3-Positionen"), t("Taster"), t("Schieberegler")];
  const PROTOS = ["CRSF", "S.Port WM", "S.Port ACW 1.5", "S.Port ACW 1.4"];
  const FONTN = ["Standard", "Fett", "Winzig", "Klein", "Mittel", "Groß", "Sehr groß"];
  const THEMEN = ["Primär 1", "Primär 2", "Primär 3 (Text)", "Sekundär 1", "Sekundär 2", "Sekundär 3 (Button)", "Fokus", "Bearbeiten", "Aktiv", "Warnung", "Inaktiv"];
  // Approximate EdgeTX default theme, for the preview only.
  const THEMECSS = ["#000000", "#ffffff", "#0c3f5f", "#0c3f5f", "#6a8798", "#d4e6f1", "#e6a700", "#e6a700", "#3ca33c", "#e4002b", "#9e9e9e"];
  const toCss = (v) => N.isRgb(v) ? "#" + N.rgbOf(v).map((x) => x.toString(16).padStart(2, "0")).join("") : THEMECSS[N.colorIndex(v)] || "#888888";
  const fromCss = (v) => N.rgbFlags(parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16));
  const texts = () => ({ output: t("Ausgang %d"), left: t("Links"), right: t("Rechts"), tab: t("Tab %d") });

  // ------------------------------------------------------------------- SD access ---
  // Paths are relative to the card root, "/" separated, case-insensitive like FAT.
  const mapFs = (m, ro) => ({
    ro,
    async list(d) {
      const p = d.toLowerCase() + "/", o = new Set();
      for (const k of m.keys()) { const l = k.toLowerCase(); if (l.startsWith(p) && !l.slice(p.length).includes("/")) o.add(k.slice(p.length)); }
      return [...o];
    },
    async read(p) {
      for (const [k, v] of m) if (k.toLowerCase() === p.toLowerCase()) return typeof v === "string" ? v : dec.decode(await v.arrayBuffer());
      return null;
    },
    async write(p, text) {
      if (ro) throw new Error("read only");
      for (const k of [...m.keys()]) if (k.toLowerCase() === p.toLowerCase()) m.delete(k);
      m.set(p, text);
    },
  });
  function realFs(root) {
    async function dir(parts, create) {
      let d = root;
      for (const n of parts) {
        let h = null;
        for await (const [k, e] of d.entries()) if (k.toLowerCase() === n.toLowerCase() && e.kind === "directory") { h = e; break; }
        if (!h) { if (!create) return null; h = await d.getDirectoryHandle(n, { create: true }); }
        d = h;
      }
      return d;
    }
    async function file(p, create) {
      const parts = p.split("/"), n = parts.pop(), d = await dir(parts, create);
      if (!d) return null;
      for await (const [k, e] of d.entries()) if (k.toLowerCase() === n.toLowerCase() && e.kind === "file") return e;
      return create ? d.getFileHandle(n, { create: true }) : null;
    }
    return {
      ro: false,
      async list(p) { const d = await dir(p.split("/"), false); if (!d) return []; const o = []; for await (const [k, e] of d.entries()) if (e.kind === "file") o.push(k); return o; },
      async read(p) { const h = await file(p, false); return h ? dec.decode(await (await h.getFile()).arrayBuffer()) : null; },
      async write(p, text) { const h = await file(p, true), w = await h.createWritable(); await w.write(enc.encode(text)); await w.close(); },
    };
  }

  // ------------------------------------------------------------------- sample card ---
  function sampleCard() {
    const f = new Map();
    const yml = (n, w) => "semver: 2.11.3\nheader:\n  name: \"" + n + "\"\n  bitmap: \"\"\n" +
      (w ? "screenData:\n  0:\n    LayoutId: Layout1x1\n    layoutData:\n      zones:\n        0:\n          widgetName: lvglMultiSwNG\n" : "");
    f.set("RADIO/radio.yml", "semver: 2.11.3\nboard: tx16s\n");
    f.set("MODELS/model01.yml", yml("Schlepper Hanna", 1) + "logicalSw:\n   0:\n      func: FUNC_VPOS\n" +
      [1, 2, 3, 4].map((n) => "   " + n + ":\n      func: FUNC_STICKY\n").join(""));
    f.set("MODELS/model02.yml", yml("Feuerlöschboot", 0));
    f.set("MODELS/model03.yml", yml("Kutter Greta", 1));
    f.set(NG + "/app.lua", "-- modelsDir");
    f.set(NG + "/config.lua", "-- localSwitch");
    f.set("IMAGES/horn.png", ""); f.set("IMAGES/licht.png", "");
    const a = N.defaults(texts());
    a.header.name = "Hanna";
    a.tabs = [N.newTab(1, "Licht", 8), N.newTab(2, "Sound", 9)];
    a.tabs[1].columns = 3;
    const C = (id, tab, out, name, type, color, o) => Object.assign(N.newControl(id, tab, out, texts()), { name, type, color }, o || {});
    const S3 = N.THEME.SECONDARY3, white = 65536;
    a.controls = [C(1, 1, 1, "Positionslichter", 2, S3), C(2, 1, 2, "Suchscheinwerfer", 1, N.rgbFlags(40, 120, 60), { textColor: white }),
      C(3, 1, 3, "Deckslicht", 1, S3, { localSwitch: 2 }), C(4, 1, 4, "Blaulicht", 4, N.rgbFlags(30, 70, 200), { textColor: white, switch: 169 }),
      C(5, 1, 5, "Radar", 3, S3, { leftText: "aus", rightText: "schnell" }), C(6, 1, 6, "Ankerlicht", 2, S3, { visible: 0 }),
      C(7, 2, 1, "Horn", 4, N.rgbFlags(220, 0, 43), { textColor: white }), C(8, 2, 2, "Motor", 2, S3), C(9, 2, 3, "Glocke", 4, S3), C(10, 2, 4, "Lautstärke", 5, S3)];
    const base = NG + "/models/" + N.baseName("model01.yml");
    f.set(base + ".a.lua", N.fileText(a, 3).replace("Blaulicht", "Blaulicht alt"));
    f.set(base + ".b.lua", N.fileText(a, 4));
    const g = N.defaults(texts());
    g.header.name = "Greta"; g.tabs[0].name = "Fischerei"; g.tabs[0].address = 8;
    g.controls = g.controls.slice(0, 4);
    ["Netzwinde", "Arbeitslicht", "Nebelhorn", "Kajüte"].forEach((n, i) => (g.controls[i].name = n));
    f.set(NG + "/models/" + N.baseName("model03.yml") + ".a.lua", N.fileText(g, 1));
    return f;
  }

  // ------------------------------------------------------------------- state ---
  let fs = null, mode = "", models = [], cur = null, sel = 0, tabOn = 1, ptab = "el", undo = [], images = [], ngDir = NG + "/models", local = true, statusKey = null, radio = N.radioInfo("");
  function say(text, cls) { const s = $("#st"); s.textContent = text; s.className = "status " + (cls || ""); }
  function yamlName(text) {
    const m = /^header:[ \t]*\r?\n(?:[ \t].*\r?\n)*?[ \t]+name:[ \t]*(.*)$/m.exec(text || "");
    if (!m) return null;
    let v = m[1].trim();
    if (/^["']/.test(v)) v = v.slice(1, v.lastIndexOf(v[0]));
    v = v.replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    return v || null;
  }
  async function load(newFs, newMode) {
    fs = newFs; mode = newMode; models = []; cur = null; undo = [];
    const modelFiles = (await fs.list("MODELS")).filter((n) => /\.ya?ml$/i.test(n)).sort((a, b) => a.localeCompare(b));
    if (!modelFiles.length) { say(t("Auf dieser Karte gibt es keinen Ordner MODELS. Bitte das Hauptverzeichnis der SD-Karte wählen."), "err"); render(); return; }
    const ngFiles = await fs.list(NG);
    const appLua = await fs.read(NG + "/app.lua"), cfgLua = await fs.read(NG + "/config.lua");
    // Newer NG versions keep configurations in models/, older ones next to the code (same check as the converter).
    ngDir = appLua === null || /modelsDir/.test(appLua) ? NG + "/models" : NG;
    local = cfgLua === null || /localSwitch/.test(cfgLua);
    radio = N.radioInfo(await fs.read("RADIO/radio.yml"));
    images = (await fs.list("IMAGES")).filter((n) => /\.(png|bmp|jpe?g)$/i.test(n)).sort();
    for (const fn of modelFiles) {
      const text = await fs.read("MODELS/" + fn), base = ngDir + "/" + N.baseName(fn);
      const o = { file: fn, name: yamlName(text) || fn, widget: /lvglMultiSwNG/.test(text || ""), base, slots: {},
        ls: text === null ? null : N.logicalSwitches(text) };
      for (const s of ["a", "b"]) {
        const tx = await fs.read(base + "." + s + ".lua");
        if (tx === null) continue;
        try { const c = N.parseFile(tx); o.slots[s] = { cfg: c, gen: c.header.generation, text: tx }; }
        catch (e) { o.slots[s] = { err: e.message, text: tx }; }
      }
      models.push(o);
    }
    say((ngFiles.length ? "" : t("Hinweis: Wilhelms Widget ist auf dieser Karte nicht installiert. ")) + t("%s Modelle gefunden. Bitte links ein Modell wählen.", models.length) + " " +
      (radio.lsFirst ? t("Sender %s, EdgeTX %s: logische Schalter L01–L64 sind auswählbar.", radio.board, radio.semver) : t("Sender nicht erkannt (RADIO/radio.yml): Eingangsschalter werden nur angezeigt, Zuordnung am Sender.")), ngFiles.length ? "ok" : "err");
    pick(models.find((x) => newest(x)) || models[0]);
  }
  function newest(o) {
    let b = null;
    for (const s of ["a", "b"]) if (o.slots[s] && o.slots[s].cfg && (!b || o.slots[s].gen > o.slots[b].gen)) b = s;
    return b;
  }
  function pick(o) {
    cur = o; undo = [];
    if (o && !("cfg" in o)) {
      const s = newest(o);
      o.cfg = s ? N.upgrade(JSON.parse(JSON.stringify(o.slots[s].cfg)), texts(), local) : null;
      o.orig = s ? o.slots[s].text : "";
      o.gen = s ? o.slots[s].gen : 0;
    }
    if (o && o.cfg) { tabOn = o.cfg.tabs[0].id; const c = o.cfg.controls.find((x) => x.tab === tabOn); sel = c ? c.id : 0; }
    render();
  }
  const snap = () => { undo.push(JSON.stringify(cur.cfg)); if (undo.length > 100) undo.shift(); };
  const nextId = (a) => a.reduce((m, r) => Math.max(m, r.id), 0) + 1;
  const dirty = () => cur && cur.cfg && N.fileText(cur.cfg, cur.gen) !== cur.orig;
  const quote = (s) => lang === "de" ? "„" + s + "“" : "“" + s + "”";
  const recLabel = (r) => r.kind === "config" ? t("Allgemein") : r.kind === "tab" ? t("Tab") + " " + quote(r.name) : quote(r.name);
  const problems = () => N.check(cur.cfg, { local }).concat(switchProblems()).map((p) => {
    const args = p.key === "acwType" ? [TYPES()[p.args[0]]] : p.args;
    return p.key === "noTab" || p.key === "dupTab" || p.key === "dupControl" ? t("p." + p.key) : t("p." + p.key, recLabel(p.rec), ...args);
  });
  // Same checks as localout.lua of the widget: a local switch L01..L64 must be a Sticky logical
  // switch of the model, and must not be an input of the same button (else the widget refuses to load).
  function switchProblems() {
    const P = [];
    for (const c of cur.cfg.controls) {
      const n = c.localSwitch;
      if (!n || n > 64) continue;
      if (cur.ls && cur.ls[n] !== "FUNC_STICKY") P.push({ key: "notSticky", rec: c, args: [N.lsName(n)] });
      const ins = [c.switch, c.activation].concat(c.type === 3 ? [c.switch2] : []);
      if (radio.lsFirst && ins.some((v) => Math.abs(N.lsOf(v, radio.lsFirst)) === n)) P.push({ key: "feedsSelf", rec: c, args: [N.lsName(n)] });
    }
    return P;
  }

  // ------------------------------------------------------------------- render ---
  function render() { renderStatic(); renderModels(); renderScreen(); renderList(); renderPanel(); renderChecks(); }
  function renderStatic() {
    document.documentElement.lang = lang;
    for (const el of document.querySelectorAll("[data-i]")) el.textContent = t(el.dataset.i);
    $("#langBtn").textContent = lang === "de" ? "English" : "Deutsch";
    $("#mode").textContent = mode ? t({ demo: "Beispielkarte (Beispielinhalt)", ro: "Echte Karte, nur lesen", rw: "Echte Karte, lesen und schreiben" }[mode]) : "";
    for (const el of document.querySelectorAll("[data-lang]")) el.hidden = el.dataset.lang !== lang;
  }
  function renderModels() {
    $("#models").innerHTML = models.map((o, i) => {
      const s = newest(o);
      const info = (s ? t("Widget-Konfig. Platz %s, Gen. %s", s.toUpperCase(), o.slots[s].gen) : t("noch keine Widget-Konfig.")) + (o.widget ? "" : " · " + t("Widget nicht auf dem Bildschirm"));
      return `<button data-m="${i}" class="${o === cur ? "on" : ""}">${esc(o.name)}${o.cfg && o !== cur && o.orig !== N.fileText(o.cfg, o.gen) ? " *" : ""}<small>${esc(o.file)} · ${esc(info)}</small></button>`;
    }).join("");
  }
  const FONTCSS = { 256: "font-weight:800", 512: "font-size:.7em", 768: "font-size:.85em", 1024: "font-size:1.25em", 1280: "font-size:1.6em", 1536: "font-size:2em" };
  // Shapes as the widget draws them (ui.lua controlBody): Button = rectangular button, Taster = round
  // (pill) button, Schalter = title above a toggle, 3-Positionen = three buttons left/off/right,
  // Schieberegler = title above a slider. Group marker "G<n>" when at least two controls share a group.
  function ctlHtml(c, groups) {
    const bg = toCss(c.color), fg = toCss(c.textColor), font = FONTCSS[c.font] || "";
    const sw = [c.switch].concat(c.type === 3 ? [c.switch2] : []).filter((v) => v).map((v) => N.lsOf(v, radio.lsFirst) ? N.lsName(N.lsOf(v, radio.lsFirst)) : t("Schalter"));
    const title = esc(c.name) + (c.type !== 5 && sw.length ? ` <small>[${esc(sw.join(" / "))}]</small>` : "");
    const img = c.image && (c.type === 1 || c.type === 4) ? `<span class="img" title="${esc(c.image)}"></span>` : "";
    let body;
    if (c.type === 1 || c.type === 4)
      body = `<div class="btn${c.type === 4 ? " pill" : ""}" style="background:${bg};color:${fg};${font}">${img}<span>${title}</span></div>`;
    else if (c.type === 3) {
      const pos = [c.leftText, t("Aus"), c.rightText].map((l, i) => `<i class="${i === 1 ? "on" : ""}" style="background:${bg};color:${fg}">${esc(l)}</i>`).join("");
      body = (c.switch || c.switch2 ? `<div class="cap" style="color:${fg}">${title}</div>` : "") + `<div class="pos" style="${font}">${pos}</div>`;
    } else
      body = `<div class="cap" style="color:${fg};${font}">${title}</div>` +
        (c.type === 2 ? `<div class="tg"><i></i></div>` : `<div class="sld" style="--c:${bg}"><i></i></div>`);
    const g = c.type !== 5 && c.group && (groups[c.group] || 0) >= 2 ? `<span class="gm">G${c.group}</span>` : "";
    return `<div class="ctl t${c.type}${c.visible ? "" : " hid"}${sel === c.id ? " sel" : ""}" data-c="${c.id}" title="${esc(TYPES()[c.type])} · ${c.output}"><div class="body">${body}</div>${g}</div>`;
  }
  function renderScreen() {
    const el = $("#screen");
    if (!cur) { el.innerHTML = `<div class="shead">MultiSw NG</div>`; return; }
    if (!cur.cfg) {
      el.innerHTML = `<div class="shead">MultiSw NG</div><div class="empty">${esc(t("Für „%s“ gibt es noch keine Konfiguration.", cur.name))}<br><br><button class="sm" id="bNew">${esc(t("Mit einem Tab und acht Buttons beginnen"))}</button></div>`;
      return;
    }
    const tab = cur.cfg.tabs.find((x) => x.id === tabOn) || cur.cfg.tabs[0];
    tabOn = tab.id;
    const h = cur.cfg.header, gap = h.buttonSpacing < 0 ? 4 : h.buttonSpacing * 0.6;
    const groups = {};
    for (const c of cur.cfg.controls) if (c.group && c.type !== 5) groups[c.group] = (groups[c.group] || 0) + 1;
    el.innerHTML = `<div class="shead">${esc(h.name)}<span>${esc(PROTOS[h.protocol] || "")} · ${esc(cur.name)}</span></div>
      <div class="tabs">${cur.cfg.tabs.map((x) => `<button data-t="${x.id}" class="${x.id === tab.id ? "on" : ""}">${esc(x.name)}</button>`).join("")}</div>
      <div class="grid" style="grid-template-columns:repeat(${tab.columns},minmax(0,1fr));gap:${gap}px;${tab.height ? "grid-auto-rows:" + (tab.height * 0.18) + "em" : ""}">${cur.cfg.controls.filter((c) => c.tab === tab.id).map((c) => ctlHtml(c, groups)).join("")}</div>`;
  }
  function renderList() {
    const el = $("#list");
    if (!cur || !cur.cfg) { el.innerHTML = ""; return; }
    const tab = cur.cfg.tabs.find((x) => x.id === tabOn);
    el.innerHTML = `<h3>${esc(t("Buttons im Tab „%s“ (Adresse %s)", tab.name, tab.address))}</h3>` + cur.cfg.controls.filter((c) => c.tab === tab.id).map((c) => {
      const a = c.address === -1 ? tab.address : c.address;
      return `<div class="row${sel === c.id ? " sel" : ""}"><span data-c="${c.id}">${esc(c.name)} <span class="note">${esc(t("%s, Adr. %s / Ausg. %s", TYPES()[c.type], a, c.output))}${c.visible ? "" : ", " + esc(t("ausgeblendet"))}</span></span>` +
        `<button class="sm" data-up="${c.id}" aria-label="${esc(t("nach oben"))}">↑</button><button class="sm" data-dn="${c.id}" aria-label="${esc(t("nach unten"))}">↓</button></div>`;
    }).join("");
  }
  const opts = (arr, v) => arr.map(([k, l]) => `<option value="${esc(k)}"${String(k) === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("");
  const fld = (l, inp, h) => `<div class="f"><label>${esc(t(l))}</label>${inp}${h ? `<div class="h">${esc(h)}</div>` : ""}</div>`;
  const txt = (k, v) => `<input data-f="${k}" value="${esc(v)}">`;
  const num = (k, v, a, b) => `<input data-f="${k}" data-n="1" type="number" min="${a}" max="${b}" value="${v}">`;
  const chk = (k, v) => `<input type="checkbox" data-f="${k}"${v ? " checked" : ""}>`;
  const swText = (v) => v ? t("am Sender zugewiesen (Nr. %s)", v) : t("keiner");
  const funcName = (f) => f === "FUNC_STICKY" ? t("Sticky") : f.replace(/^FUNC_/, "");
  // Input switch (switch, switch2, activation, selectSwitch): none, L01..L64, !L01..!L64 when the
  // radio is known; any other value (physical switch etc.) stays as it is and is offered unchanged.
  function swFld(label, k, v) {
    if (!radio.lsFirst) return fld(label, `<span class="note">${esc(swText(v))}</span>`);
    const o = [[0, t("keiner")]], src = (n) => Math.sign(n) * (radio.lsFirst + Math.abs(n) - 1);
    const lab = (n) => N.lsName(n) + (cur.ls && cur.ls[Math.abs(n)] ? " (" + funcName(cur.ls[Math.abs(n)]) + ")" : "");
    if (v && !N.lsOf(v, radio.lsFirst)) o.push([v, swText(v)]);
    for (let n = 1; n <= 64; n++) o.push([src(n), lab(n)]);
    for (let n = 1; n <= 64; n++) o.push([src(-n), lab(-n)]);
    return fld(label, `<select data-f="${k}" data-n="1">${opts(o, v)}</select>`);
  }
  // Local switch output: Sticky logical switches of the model (like the widget's picker).
  function localFld(c) {
    if (!local || !("localSwitch" in c) || c.type === 5 && !c.localSwitch) return "";
    const v = c.localSwitch, o = [[0, t("keiner")]];
    for (let n = 1; n <= 64; n++) {
      const sticky = !cur.ls || cur.ls[n] === "FUNC_STICKY";
      if (sticky || n === v) o.push([n, N.lsName(n) + (sticky ? "" : " (" + t("nicht Sticky") + ")")]);
    }
    if (v > 64) o.push([v, "VS" + String(v - 64).padStart(2, "0") + " (" + t("am Sender") + ")"]);
    const none = cur.ls && !Object.values(cur.ls).includes("FUNC_STICKY");
    return fld("Schalter setzen", `<select data-f="localSwitch" data-n="1">${opts(o, v)}</select>`,
      t(none ? "Im Modell ist kein logischer Schalter als Sticky angelegt. Am Sender unter „Logische Schalter“ einen mit Funktion Sticky anlegen."
        : "Nur logische Schalter, die im Modell als Sticky angelegt sind. Der Button setzt den Schalter (unabhängig von CRSF/S.Port)."));
  }
  function colorFld(k, v, l) {
    const own = N.isRgb(v);
    return fld(l, `<div class="col"><select data-col="${k}">${opts(THEMEN.map((n, i) => [i, t("Thema: %s", t(n))]), own ? -1 : N.colorIndex(v))}<option value="rgb"${own ? " selected" : ""}>${esc(t("Eigene Farbe"))}</option></select><input type="color" data-rgb="${k}" value="${toCss(v)}"></div>`);
  }
  function renderPanel() {
    const el = $("#panel");
    if (!cur || !cur.cfg) { el.innerHTML = `<h3>${esc(t("Bearbeiten"))}</h3>`; return; }
    const pt = `<div class="ptabs">${[["el", "Button"], ["tab", "Tab"], ["gen", "Allgemein"]].map(([k, l]) => `<button data-p="${k}" class="${ptab === k ? "on" : ""}">${esc(t(l))}</button>`).join("")}</div>`;
    const h = cur.cfg.header;
    let b = "";
    if (ptab === "gen") {
      b = `<h3>${esc(t("Allgemein"))}</h3>` + fld("Name", txt("name", h.name)) +
        fld("Protokoll", `<select data-f="protocol" data-n="1">${opts(PROTOS.map((p, i) => [i, p]), h.protocol)}</select>`) +
        (h.protocol === 0
          ? fld("Ziel (CRSF)", num("destination", h.destination, 0, 255), t("0 = an ELRS-Empfänger (ELRS 4)")) +
            ("elrsVersion" in h ? fld("ELRS-Version", `<select data-f="elrsVersion" data-n="1">${opts([[3, "3"], [4, "4"]], h.elrsVersion)}</select>`) : "") +
            fld("LED-Farben senden", chk("sendColors", h.sendColors))
          : fld("S.Port Phys. ID", num("sportPhysicalId", h.sportPhysicalId, 0, 27)) + fld("S.Port App ID", num("sportAppId", h.sportAppId, 0, 255))) +
        fld("Intervall ms", num("interval", h.interval, 5, 1000)) + fld("Button-Abstand", num("buttonSpacing", h.buttonSpacing, -1, 40), t("-1 = Standard")) +
        fld("Auto-Speichern", chk("autoSave", h.autoSave)) + (local ? "" : `<p class="note">${esc(t("Altes Widget: diese NG-Version kennt keine lokalen Schalter."))}</p>`);
    } else if (ptab === "tab") {
      const tab = cur.cfg.tabs.find((x) => x.id === tabOn);
      b = `<h3>${esc(t("Tab"))} <button class="sm" id="bDelT"${cur.cfg.tabs.length < 2 ? " disabled" : ""}>${esc(t("Tab löschen"))}</button></h3>` +
        fld("Name", txt("name", tab.name)) + fld("Adresse", num("address", tab.address, 0, 255), t("Adresse des Schaltmoduls")) +
        fld("Spalten", num("columns", tab.columns, 1, 4)) + fld("Höhe", num("height", tab.height, 0, 240), t("0 = automatisch, sonst 30…240")) +
        ("selectSwitch" in tab ? swFld("Tab-Schalter", "selectSwitch", tab.selectSwitch) : "");
    } else {
      const c = cur.cfg.controls.find((x) => x.id === sel);
      if (!c) b = `<h3>${esc(t("Button"))}</h3><p class="note">${esc(t("Kein Button gewählt."))}</p>`;
      else {
        const tab = cur.cfg.tabs.find((x) => x.id === c.tab);
        const fonts = N.FONTS.map((v, i) => [v, t(FONTN[i])]);
        if (!N.FONTS.includes(c.font)) fonts.push([c.font, t("vom Sender (%s)", c.font)]);
        const imgs = [["", t("kein Bild")]].concat(images.map((n) => [n, n]));
        if (c.image && !images.some((n) => n.toLowerCase() === c.image.toLowerCase())) imgs.push([c.image, t("%s (fehlt)", c.image)]);
        b = `<h3>${esc(t("Button"))} <button class="sm" id="bDelC">${esc(t("Löschen"))}</button></h3>` + fld("Name", txt("name", c.name)) +
          fld("Typ", `<select data-f="type" data-n="1">${opts([1, 2, 3, 4, 5].map((i) => [i, TYPES()[i]]), c.type)}</select>`) +
          fld("Ausgang", num("output", c.output, 1, 8)) + fld("Adresse", num("address", c.address, -1, 255), t("-1 = Tab-Adresse (%s)", tab.address)) +
          (c.type === 3 ? fld("Text links", txt("leftText", c.leftText)) + fld("Text rechts", txt("rightText", c.rightText)) : "") +
          colorFld("color", c.color, "Farbe") + colorFld("textColor", c.textColor, "Textfarbe") +
          fld("Schrift", `<select data-f="font" data-n="1">${opts(fonts, c.font)}</select>`) +
          fld("Gruppe", num("group", c.group, 0, 255), t("gleiche Nummer = nur einer an")) +
          fld("Bild", `<select data-f="image">${opts(imgs, c.image)}</select>`) +
          fld("Tab", `<select data-f="tab" data-n="1">${opts(cur.cfg.tabs.map((x) => [x.id, x.name]), c.tab)}</select>`) +
          fld("Sichtbar", chk("visible", c.visible)) +
          (c.type !== 5 ? swFld("Schalter", "switch", c.switch) : "") + (c.type === 3 ? swFld("Schalter 2", "switch2", c.switch2) : "") +
          swFld("Aktivierung", "activation", c.activation) + localFld(c);
      }
    }
    el.innerHTML = pt + b;
  }
  function renderChecks() {
    const P = cur && cur.cfg ? problems() : [];
    $("#errs").innerHTML = P.length ? P.map((e) => `<li>${esc(e)}</li>`).join("") : cur && cur.cfg ? `<li class="ok">${esc(t("Prüfung ok (Regeln aus config.lua)"))}</li>` : "";
    const save = $("#bSave");
    save.disabled = !cur || !cur.cfg || P.length > 0 || !dirty();
    save.textContent = t(fs && fs.ro ? "Datei anzeigen" : "Auf SD speichern");
    $("#bUndo").disabled = !undo.length;
    $("#bDiff").disabled = $("#bAddC").disabled = $("#bAddT").disabled = !cur || !cur.cfg;
  }

  // ------------------------------------------------------------------- editing ---
  const target = () => ptab === "gen" ? cur.cfg.header : ptab === "tab" ? cur.cfg.tabs.find((x) => x.id === tabOn) : cur.cfg.controls.find((x) => x.id === sel);
  $("#panel").addEventListener("change", (e) => {
    const i = e.target, r = target();
    if (!r) return;
    if (i.dataset.f) {
      if (!i._snap) snap();
      i._snap = false;
      const k = i.dataset.f;
      r[k] = i.type === "checkbox" ? (i.checked ? 1 : 0) : i.dataset.n ? parseInt(i.value, 10) : i.value;
      if (Number.isNaN(r[k])) r[k] = 0;
    } else if (i.dataset.col) {
      snap();
      r[i.dataset.col] = i.value === "rgb" ? fromCss($(`[data-rgb=${i.dataset.col}]`).value) : Number(i.value) * 65536;
    } else if (i.dataset.rgb) {
      snap();
      r[i.dataset.rgb] = fromCss(i.value);
    } else return;
    if (ptab === "el" && r.tab) tabOn = r.tab;
    render();
  });
  $("#panel").addEventListener("input", (e) => {
    const i = e.target, r = target();
    if (!r || !i.dataset.f || i.dataset.n || i.tagName !== "INPUT" || i.type !== "text") return;
    if (!i._snap) { snap(); i._snap = true; }
    r[i.dataset.f] = i.value;
    renderScreen(); renderList(); renderChecks();
  });
  $("#panel").addEventListener("click", (e) => {
    const p = e.target.dataset.p;
    if (p) { ptab = p; renderPanel(); return; }
    if (e.target.id === "bDelC") {
      snap();
      cur.cfg.controls = cur.cfg.controls.filter((c) => c.id !== sel);
      const n = cur.cfg.controls.find((c) => c.tab === tabOn);
      sel = n ? n.id : 0; render();
    }
    if (e.target.id === "bDelT") {
      snap();
      cur.cfg.controls = cur.cfg.controls.filter((c) => c.tab !== tabOn);
      cur.cfg.tabs = cur.cfg.tabs.filter((x) => x.id !== tabOn);
      tabOn = cur.cfg.tabs[0].id; ptab = "el"; render();
      say(t("Tab mit seinen Buttons gelöscht. Rückgängig ist möglich."));
    }
  });
  function onClick(e) {
    const m = e.target.closest("[data-m]"), tb = e.target.closest("[data-t]"), c = e.target.closest("[data-c]");
    if (m) { pick(models[Number(m.dataset.m)]); return; }
    if (e.target.id === "bNew") { cur.cfg = N.defaults(texts(), local); cur.gen = 0; cur.orig = ""; tabOn = 1; sel = 1; ptab = "el"; render(); return; }
    if (tb) { tabOn = Number(tb.dataset.t); const f = cur.cfg.controls.find((x) => x.tab === tabOn); sel = f ? f.id : 0; ptab = "tab"; render(); return; }
    if (c) { sel = Number(c.dataset.c); ptab = "el"; render(); return; }
    const id = Number(e.target.dataset.up || e.target.dataset.dn);
    if (id) {
      const a = cur.cfg.controls, i = a.findIndex((x) => x.id === id), d = e.target.dataset.up ? -1 : 1;
      let j = i + d;
      while (a[j] && a[j].tab !== a[i].tab) j += d;
      if (!a[j]) return;
      snap(); [a[i], a[j]] = [a[j], a[i]]; render();
    }
  }
  for (const s of ["#screen", "#list", "#models"]) $(s).addEventListener("click", onClick);
  // Same search as app.newControl of the widget: free output at the tab address, else at the next
  // addresses (written into the button); S.Port ACW only addresses 0..31 and switch number <= 255.
  $("#bAddC").addEventListener("click", () => {
    const tab = cur.cfg.tabs.find((x) => x.id === tabOn), f = N.freeOutput(cur.cfg, tab);
    if (!f) { say(t("Alle Ausgänge sind belegt."), "err"); return; }
    snap();
    const c = N.newControl(nextId(cur.cfg.controls), tabOn, f.output, texts(), local);
    c.address = f.address;
    cur.cfg.controls.push(c); sel = c.id; ptab = "el"; render();
    if (f.address !== -1) say(t("Adresse %s ist voll: neuer Button an Adresse %s, Ausgang %s.", tab.address, f.address, f.output));
  });
  // Same as app.newTab: lowest address no tab or button uses yet.
  $("#bAddT").addEventListener("click", () => {
    const ad = N.freeTabAddress(cur.cfg);
    if (ad === null) { say(t("Keine freie Adresse mehr."), "err"); return; }
    snap();
    const id = nextId(cur.cfg.tabs);
    cur.cfg.tabs.push(N.newTab(id, t("Tab %d", id), ad, local)); tabOn = id; sel = 0; ptab = "tab"; render();
  });
  function doUndo() {
    if (!undo.length) return;
    cur.cfg = JSON.parse(undo.pop());
    if (!cur.cfg.tabs.some((x) => x.id === tabOn)) tabOn = cur.cfg.tabs[0].id;
    render();
  }
  $("#bUndo").addEventListener("click", doUndo);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "z" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); doUndo(); }
  });

  // ------------------------------------------------------------------- dialog, diff, save ---
  let dlgText = "";
  function show(title, html, copy) {
    $("#dT").textContent = title; $("#dB").innerHTML = html; dlgText = copy || "";
    $("#dCopy").hidden = !copy; $("#dCopy").textContent = t("Kopieren"); $("#dX").textContent = t("Schließen");
    $("#dlg").showModal();
  }
  $("#dX").addEventListener("click", () => $("#dlg").close());
  $("#dCopy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(dlgText); $("#dCopy").textContent = t("Kopiert"); }
    catch (e) { $("#dCopy").textContent = t("Kopieren nicht erlaubt"); }
  });
  const plan = () => N.planWrite(cur.slots.a ? cur.slots.a.text : null, cur.slots.b ? cur.slots.b.text : null);
  $("#bDiff").addEventListener("click", () => {
    const p = plan(), nt = N.fileText(cur.cfg, p.generation), old = new Set(cur.orig.split("\n"));
    show(t("Neue Datei %s (Generation %s)", N.baseName(cur.file) + "." + p.slot + ".lua", p.generation),
      `<p class="note">${esc(t("Markiert: geänderte oder neue Zeilen gegenüber dem geladenen Stand."))}</p><pre>${nt.split("\n").map((l) => old.has(l) ? esc(l) : `<mark>${esc(l)}</mark>`).join("\n")}</pre>`, nt);
  });
  function stamp() {
    const d = new Date(), z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "_" + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds());
  }
  $("#bSave").addEventListener("click", async () => {
    if (problems().length) return;
    const p = plan(), nt = N.fileText(cur.cfg, p.generation), path = cur.base + "." + p.slot + ".lua";
    if (fs.ro) {
      show(t("Nur lesen: Datei zum Kopieren"), `<p>${esc(t("Im Modus „nur lesen“ kann die Seite nicht schreiben. Diese Datei gehört nach %s.", "/" + path))}</p><pre>${esc(nt)}</pre>`, nt);
      return;
    }
    const log = [];
    try {
      const dir = "PIPERPILOT/Sicherung/" + stamp() + "/";
      for (const s of ["a", "b"]) if (cur.slots[s]) {
        const bp = dir + N.baseName(cur.file) + "." + s + ".lua";
        await fs.write(bp, cur.slots[s].text);
        if ((await fs.read(bp)) !== cur.slots[s].text) throw new Error(t("Rücklesen stimmt nicht überein") + ": /" + bp);
        log.push(t("Gesichert: %s", "/" + bp));
      }
      await fs.write(path, nt);
      log.push(t("Geschrieben: %s (Generation %s)", "/" + path, p.generation));
      if ((await fs.read(path)) !== nt) throw new Error(t("Rücklesen stimmt nicht überein"));
      log.push(t("Zurückgelesen und verglichen: ok"));
      cur.slots[p.slot] = { cfg: N.parseFile(nt), gen: p.generation, text: nt };
      cur.gen = p.generation; cur.orig = nt; undo = [];
      say(t("Gespeichert in Platz %s, Generation %s. Sender abstecken, das Widget lädt den neuen Stand beim Modellstart.", p.slot.toUpperCase(), p.generation), "ok");
    } catch (e) {
      log.push(t("FEHLER: %s", e.message));
      say(t("Speichern fehlgeschlagen: %s", e.message), "err");
    }
    show(t("Speichern"), `<pre>${esc(log.join("\n"))}</pre>` + (mode === "demo" ? `<p class="note">${esc(t("Beispielkarte: geschrieben wurde nur in den Speicher dieser Seite."))}</p>` : ""));
    render();
  });

  // ------------------------------------------------------------------- open card ---
  $("#bDemo").addEventListener("click", () => load(mapFs(sampleCard(), false), "demo").then(() => say(t("Beispielkarte geladen (Beispielinhalt). Button anklicken, rechts ändern, „Änderungen ansehen“, „Auf SD speichern“."))));
  $("#bOpen").addEventListener("click", async () => {
    if (!window.showDirectoryPicker) { say(t("Dieser Browser kann nicht auf Ordner schreiben. Bitte Chrome oder Edge nehmen, oder „SD-Karte nur lesen“."), "err"); return; }
    try { const h = await window.showDirectoryPicker({ mode: "readwrite", id: "edgetx-sd" }); await load(realFs(h), "rw"); }
    catch (e) { if (e.name !== "AbortError") say(t("Ordnerzugriff nicht erlaubt (%s).", e.name), "err"); }
  });
  $("#bRead").addEventListener("click", () => $("#dirIn").click());
  $("#dirIn").addEventListener("change", (e) => {
    const m = new Map();
    for (const f of e.target.files) {
      const p = f.webkitRelativePath.split("/").slice(1).join("/");
      if (/^(MODELS\/[^/]+\.ya?ml|RADIO\/radio\.yml|WIDGETS\/lvglMultiSwNG\/(models\/)?[^/]+\.lua|IMAGES\/[^/]+)$/i.test(p)) m.set(p, f);
    }
    load(mapFs(m, true), "ro");
  });
  $("#langBtn").addEventListener("click", () => {
    lang = lang === "de" ? "en" : "de";
    try { localStorage.setItem("msw.lang", lang); } catch (e) { /* no storage */ }
    render();
    if (!fs) say(t("Bitte zuerst die SD-Karte öffnen: Sender per USB anstecken, „USB-Speicher (SD)“ wählen, dann hier „SD-Karte öffnen“ und das Hauptverzeichnis der Karte wählen."));
  });
  window.addEventListener("beforeunload", (e) => { if (models.some((o) => o.cfg && o.orig !== N.fileText(o.cfg, o.gen))) { e.preventDefault(); e.returnValue = ""; } });
  render();
  say(t("Bitte zuerst die SD-Karte öffnen: Sender per USB anstecken, „USB-Speicher (SD)“ wählen, dann hier „SD-Karte öffnen“ und das Hauptverzeichnis der Karte wählen."));
  if (location.hash === "#beispiel" || location.hash === "#sample") $("#bDemo").click();
})();
