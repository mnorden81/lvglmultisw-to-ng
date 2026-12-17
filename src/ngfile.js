/* lvglMultiSwNG configuration file: read, write and check, independent of the DOM.
 *
 * File layout is the same as storage.lua of lvglMultiSwNG: "return {", one record per line
 * ({...}, with fields sorted by name), "}". The rules in check() follow config.lua.
 * Strings are kept as JS strings (Unicode); length limits are counted in UTF-8 bytes like Lua does.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NgFile = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const enc = new TextEncoder(), dec = new TextDecoder();
  const bytes = (s) => enc.encode(s).length;
  const hex = (s) => Array.from(enc.encode(s), (b) => b.toString(16).padStart(2, "0")).join("");

  // EdgeTX colour flags: theme colour = index << 16, own colour = RGB565 << 16 | RGB_FLAG (0x8000).
  const RGB_FLAG = 0x8000;
  const THEME = { PRIMARY3: 2 * 65536, SECONDARY3: 5 * 65536 };
  const rgbFlags = (r, g, b) => (((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3)) * 65536 + RGB_FLAG;
  const isRgb = (v) => ((Number(v) >>> 0) & RGB_FLAG) !== 0;
  const colorIndex = (v) => (Number(v) >>> 0) >>> 16;
  function rgbOf(v) {
    const c = colorIndex(v);
    return [(c & 0xf800) >> 8, (c & 0x07e0) >> 3, (c & 0x1f) << 3];
  }
  // EdgeTX font flags (FONT(xx) = index << 8): STD, BOLD, XXS (TINSIZE), XS (SMLSIZE), L (MIDSIZE), XL (DBLSIZE), XXL.
  const FONTS = [0, 256, 512, 768, 1024, 1280, 1536];

  function luaQuote(s) {
    let o = '"';
    for (const ch of s) {
      const c = ch.codePointAt(0);
      if (ch === '"') o += '\\"';
      else if (ch === "\\") o += "\\\\";
      else if (ch === "\n") o += "\\n";
      else if (ch === "\r") o += "\\r";
      else if (c < 32 || c === 127) o += "\\" + c;
      else o += ch;
    }
    return o + '"';
  }
  const serializeRecord = (r) =>
    "{" + Object.keys(r).map((k) => k + "=" + (typeof r[k] === "string" ? luaQuote(r[k]) : String(r[k]))).sort().join(",") + "},\n";
  function fileText(cfg, generation) {
    return "return {\n" + serializeRecord(Object.assign({}, cfg.header, { generation })) +
      cfg.tabs.map(serializeRecord).join("") + cfg.controls.map(serializeRecord).join("") + "}\n";
  }

  // Only literal records are accepted: names, "strings" and integers. Nothing is executed.
  function parseRecord(line) {
    line = line.trim();
    if (!line.startsWith("{") || !line.endsWith("},")) throw new Error("not a record: " + line.slice(0, 40));
    const s = line.slice(1, -2), r = {};
    let i = 0;
    while (i < s.length) {
      const m = /^\s*([A-Za-z_]\w*)\s*=\s*/.exec(s.slice(i));
      if (!m) throw new Error("field expected");
      i += m[0].length;
      let v;
      if (s[i] === '"') {
        i++;
        const raw = [];
        while (i < s.length && s[i] !== '"') {
          if (s[i] === "\\") {
            const n = s[i + 1];
            const d = /^\d{1,3}/.exec(s.slice(i + 1));
            if (d) { raw.push(+d[0] & 255); i += 1 + d[0].length; continue; }
            if (n === "\n") { raw.push(10); i += 2; continue; }
            const map = { n: 10, r: 13, t: 9, '"': 34, "\\": 92, "'": 39 };
            if (!(n in map)) throw new Error("unknown escape \\" + n);
            raw.push(map[n]); i += 2;
          } else {
            const cp = s.codePointAt(i), ch = String.fromCodePoint(cp);
            raw.push(...enc.encode(ch)); i += ch.length;
          }
        }
        if (s[i] !== '"') throw new Error("unterminated string");
        i++;
        v = dec.decode(Uint8Array.from(raw));
      } else {
        const n = /^-?\d+(?![\d.xX])/.exec(s.slice(i));
        if (!n) throw new Error("only literal values are allowed");
        v = Number(n[0]); i += n[0].length;
      }
      r[m[1]] = v;
      i += /^\s*,?\s*/.exec(s.slice(i))[0].length;
    }
    return r;
  }
  function parseFile(text) {
    const lines = text.replace(/\r/g, "").split("\n");
    if (lines[0] !== "return {") throw new Error("expected 'return {'");
    const cfg = { header: null, tabs: [], controls: [] };
    let end = false;
    for (const l of lines.slice(1)) {
      if (end) { if (l.trim()) throw new Error("data after configuration end"); continue; }
      if (l === "}") { end = true; continue; }
      const r = parseRecord(l);
      if (r.kind === "config") { if (cfg.header) throw new Error("duplicate header"); cfg.header = r; }
      else if (r.kind === "tab") cfg.tabs.push(r);
      else if (r.kind === "control") cfg.controls.push(r);
      else throw new Error("unknown record kind");
    }
    if (!end) throw new Error("incomplete file");
    if (!cfg.header) throw new Error("missing header");
    return cfg;
  }

  // ---------------------------------------------------------------- rules (config.lua) ---
  const SCHEMAS = {
    config: { version: [1, 1], generation: [0, 2147483647], name: 32, destination: [0, 255], interval: [5, 1000],
      sendColors: [0, 1], autoSave: [0, 1], buttonSpacing: [-1, 40], protocol: [0, 3], sportPhysicalId: [0, 0x1b], sportAppId: [0, 255] },
    tab: { id: [1, 2147483647], name: 32, address: [0, 255], columns: [1, 4], height: [0, 240] },
    control: { id: [1, 2147483647], tab: [1, 2147483647], name: 32, leftText: 32, rightText: 32,
      type: [1, 5], address: [-1, 255], output: [1, 8],
      color: [-2147483648, 4294967295], textColor: [-2147483648, 4294967295], font: [0, 65535],
      visible: [0, 1], switch: [-2147483648, 2147483647], switch2: [-2147483648, 2147483647],
      source: [-2147483648, 2147483647], activation: [-2147483648, 2147483647], group: [0, 255], image: 128,
      sportType: [0, 255], sportOptions: [0, 255], sportPwmOn: [0, 255] },
  };
  // Fields of newer NG versions (local switches). Only written when the installed NG knows them.
  const OPTIONAL = {
    config: { elrsVersion: [3, 4], virtualSwitches: 64 },
    tab: { selectSwitch: [-2147483648, 2147483647] },
    control: { localSwitch: [0, 128] },
  };

  /* Returns a list of problems as {key, args, rec}; key is a message id for the UI. */
  function check(cfg, opts) {
    const local = !opts || opts.local !== false;
    const P = [], add = (key, rec, ...args) => P.push({ key, rec, args });
    const h = cfg.header;
    for (const r of [h].concat(cfg.tabs, cfg.controls)) {
      const s = SCHEMAS[r.kind], o = OPTIONAL[r.kind];
      const rule = (k) => (k in s ? s[k] : o[k]);
      for (const k of Object.keys(s).concat(Object.keys(o).filter((k) => local || k in r))) {
        const v = r[k], ru = rule(k);
        if (typeof ru === "number") {
          if (typeof v !== "string" || bytes(v) > ru || /[\x00-\x1f]/.test(v)) add("text", r, k, ru);
        } else if (!Number.isInteger(v) || v < ru[0] || v > ru[1]) add("range", r, k, ru[0], ru[1]);
      }
      for (const k of Object.keys(r)) if (k !== "kind" && rule(k) === undefined) add("unknown", r, k);
      if (!local) for (const k of Object.keys(o)) if (k in r) add("newer", r, k);
    }
    if (typeof h.virtualSwitches === "string" && /[^01]/.test(h.virtualSwitches)) add("range", h, "virtualSwitches", 0, 1);
    if (!cfg.tabs.length) add("noTab", h);
    const tabs = {}, ids = {}, ep = {}, ls = {}, tsw = {};
    for (const t of cfg.tabs) {
      if (tabs[t.id]) add("dupTab", t);
      tabs[t.id] = t;
      if (t.height > 0 && t.height < 30) add("height", t);
      if (t.selectSwitch) {
        if (tsw[Math.abs(t.selectSwitch)]) add("tabSwitch", t);
        tsw[Math.abs(t.selectSwitch)] = t;
      }
    }
    for (const c of cfg.controls) {
      const t = tabs[c.tab];
      if (!t) { add("noTabFor", c); continue; }
      if (ids[c.id]) add("dupControl", c);
      ids[c.id] = true;
      if (h.protocol === 1 && c.type === 5) add("sliderWm", c);
      if (h.protocol >= 2 && (c.type === 3 || c.type === 5)) add("acwType", c, c.type);
      if (c.type === 5 && c.localSwitch) add("sliderLocal", c);
      const a = c.address === -1 ? t.address : c.address, e = a * 8 + c.output;
      if (h.protocol >= 2 && e > 255) add("acwNumber", c);
      if (ep[e]) add("dupOutput", c, a, c.output, ep[e].name);
      ep[e] = c;
      if (c.localSwitch) { if (ls[c.localSwitch]) add("dupLocal", c); ls[c.localSwitch] = true; }
      for (const k of ["switch", "switch2", "activation"]) if (c[k] && tsw[Math.abs(c[k])]) add("switchOnTab", c);
    }
    return P;
  }

  // ---------------------------------------------------------------- defaults (config.lua) ---
  function newControl(id, tab, output, texts, local) {
    texts = texts || {};
    const c = { kind: "control", id, tab, name: (texts.output || "Output %d").replace("%d", output),
      leftText: texts.left || "Left", rightText: texts.right || "Right", type: 1, address: -1, output,
      color: THEME.SECONDARY3, textColor: THEME.PRIMARY3, font: 0, visible: 1, switch: 0, switch2: 0, source: 0,
      activation: 0, group: 0, image: "", sportType: 1, sportOptions: 0, sportPwmOn: 255 };
    if (local !== false) c.localSwitch = 0;
    return c;
  }
  function newTab(id, name, address, local) {
    const t = { kind: "tab", id, name, address, columns: 2, height: 0 };
    if (local !== false) t.selectSwitch = 0;
    return t;
  }
  function defaults(texts, local) {
    texts = texts || {};
    const header = { kind: "config", version: 1, generation: 0, name: "MultiSwitch NG", destination: 0, interval: 100,
      sendColors: 0, autoSave: 1, buttonSpacing: -1, protocol: 0, sportPhysicalId: 0, sportAppId: 0x51 };
    if (local !== false) { header.elrsVersion = 4; header.virtualSwitches = "0".repeat(64); }
    const cfg = { header, tabs: [newTab(1, (texts.tab || "Tab %d").replace("%d", 1), 0, local)], controls: [] };
    for (let i = 1; i <= 8; i++) cfg.controls.push(newControl(i, 1, i, texts, local));
    return cfg;
  }

  /* Missing fields of files written by older widget versions get the defaults that config.lua
   * (M.append) fills in when loading, so the checks see the same record as the widget. */
  function upgrade(cfg, texts, local) {
    texts = texts || {};
    const set = (r, k, v) => { if (r[k] === undefined) r[k] = v; };
    const h = cfg.header;
    if (local !== false) { set(h, "elrsVersion", h.destination === 0 ? 4 : 3); set(h, "virtualSwitches", "0".repeat(64)); }
    set(h, "autoSave", 0); set(h, "buttonSpacing", -1); set(h, "protocol", 0); set(h, "sportPhysicalId", 0); set(h, "sportAppId", 0x51);
    if (local !== false) for (const t of cfg.tabs) set(t, "selectSwitch", 0);
    for (const c of cfg.controls) {
      set(c, "sportType", 1); set(c, "sportOptions", 0); set(c, "sportPwmOn", 255);
      set(c, "leftText", texts.left || "Left"); set(c, "rightText", texts.right || "Right");
      if (local !== false) set(c, "localSwitch", 0);
    }
    return cfg;
  }

  /* Where "+ Button" / "+ Tab" put new records, like app.newControl / app.newTab of the widget. */
  function addressOf(cfg, c) {
    const tab = cfg.tabs.find((t) => t.id === c.tab);
    return c.address === -1 ? (tab ? tab.address : -1) : c.address;
  }
  function freeOutput(cfg, tab) {
    const acw = cfg.header.protocol >= 2, count = acw ? 32 : 256, masks = {};
    for (const c of cfg.controls) { const a = addressOf(cfg, c); masks[a] = (masks[a] || 0) | (1 << (c.output - 1)); }
    for (let offset = 0; offset < count; offset++) {
      const address = (tab.address + offset) % count, mask = masks[address] || 0;
      if (mask === 0xff) continue;
      for (let output = 1; output <= 8; output++)
        if (!(mask & (1 << (output - 1))) && (!acw || address * 8 + output <= 255))
          return { address: address === tab.address ? -1 : address, output };
    }
    return null;
  }
  function freeTabAddress(cfg) {
    const count = cfg.header.protocol >= 2 ? 32 : 256, used = {};
    for (const t of cfg.tabs) used[t.address] = true;
    for (const c of cfg.controls) used[addressOf(cfg, c)] = true;
    let address = 0;
    while (used[address] && address < count) address++;
    return address === count ? null : address;
  }

  // ---------------------------------------------------------------- files and slots ---
  /* Model key as main.lua uses it: model filename (e.g. "model01.yml"), hex encoded. */
  const baseName = (modelFile) => "model_" + hex(modelFile);
  /* Generation of a slot file, or -1 if it is missing or broken. */
  function generationOf(text) {
    if (text == null) return -1;
    try { return parseFile(text).header.generation; } catch (e) { return -1; }
  }
  /* The widget loads the slot with the higher generation; a save goes to the other slot. */
  function planWrite(a, b) {
    const ga = generationOf(a), gb = generationOf(b);
    if (ga < 0 && gb < 0) return { slot: a == null ? "a" : b == null ? "b" : "a", generation: 1 };
    return { slot: ga >= gb ? "b" : "a", generation: Math.max(ga, gb) + 1 };
  }

  // ---------------------------------------------------------------- radio switch numbers ---
  /* The widget stores switch fields as EdgeTX switch source numbers (SWSRC_*, negative = inverted).
   * Since EdgeTX 2.10 the order is fixed (dataconstants.h): NONE, 20 switches x 3 positions,
   * MAX_POTS x 6 multipos positions (colour radios: 16 pots), 2 x MAX_TRIMS trim positions, then
   * L1..L64. Only MAX_TRIMS differs between colour radios (6 or 8, from the board's YAML storage
   * layout). lvglMultiSwNG runs on colour radios only. Unknown boards return null: then the editor
   * keeps switch fields read-only. */
  const TRIMS6 = ["x10", "x10express", "x12s", "t16", "tx16s", "t18", "f16", "v16", "t15"];
  const TRIMS8 = ["tx15", "tx16smk3", "gx10", "gx15", "t15pro", "t15h7", "t18h7", "v12", "v15", "h17", "t22",
    "pl18", "pl18ev", "pl18u", "el18", "nv14", "nb4p", "st16", "c14"];
  function radioInfo(text) {
    const v = (k) => { const m = new RegExp("^" + k + ":[ \\t]*[\"']?([^\"'\\r\\n]*)", "m").exec(text || ""); return m ? m[1].trim() : ""; };
    const board = v("board").toLowerCase(), semver = v("semver");
    const ver = /^(\d+)\.(\d+)/.exec(semver), major = ver ? +ver[1] : 0, minor = ver ? +ver[2] : 0;
    const trims = TRIMS6.includes(board) ? 6 : TRIMS8.includes(board) ? 8 : 0;
    const known = trims > 0 && (major > 2 || major === 2 && minor >= 10);
    return { board, semver, lsFirst: known ? 1 + 20 * 3 + 16 * 6 + 2 * trims : null };
  }
  /* Logical switch number (1..64, negative = inverted) for a switch source, or 0. */
  function lsOf(value, lsFirst) {
    if (!lsFirst || !value) return 0;
    const n = Math.abs(value) - lsFirst + 1;
    return n >= 1 && n <= 64 ? (value < 0 ? -n : n) : 0;
  }
  const lsName = (n) => (n < 0 ? "!" : "") + "L" + String(Math.abs(n)).padStart(2, "0");
  /* Logical switches defined in a model YAML: {number (1..64): function name, e.g. "FUNC_STICKY"}. */
  function logicalSwitches(text) {
    const out = {}, lines = String(text || "").split(/\r?\n/);
    let i = lines.findIndex((l) => /^logicalSw:\s*$/.test(l));
    if (i < 0) return out;
    let n = 0, keyIndent = -1;
    for (i++; i < lines.length; i++) {
      const l = lines[i];
      if (!l.trim()) continue;
      const ind = l.length - l.trimStart().length;
      if (ind === 0) break;
      const k = /^\s*(\d+):\s*$/.exec(l);
      if (k && (keyIndent < 0 || ind === keyIndent)) { keyIndent = ind; n = +k[1] + 1; continue; }
      const f = /^\s*func:\s*"?([A-Z0-9_]+)/.exec(l);
      if (f && n >= 1 && n <= 64) out[n] = f[1];
    }
    return out;
  }

  return { radioInfo, lsOf, lsName, logicalSwitches, bytes, hex, rgbFlags, isRgb, colorIndex, rgbOf, THEME, FONTS, luaQuote, serializeRecord, fileText,
    parseRecord, parseFile, SCHEMAS, OPTIONAL, check, upgrade, freeOutput, freeTabAddress, newControl, newTab, defaults, baseName, generationOf, planWrite };
});
