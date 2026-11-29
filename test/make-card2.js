// Companion SD folder, variant 2: keeps the old MultiSwE/L widgets and ADDS a MultiSw NG widget next to them.
// Needs the newer NG widget (models/ folder, local switches). Usage: node test/make-card2.js <base card> <NG widget dir> <repo root> <out dir>
const fs = require("fs");
const path = require("path");
const Core = require("../src/core.js");
const Scan = require("../src/scan.js");
const mkfs = require("./node-fs.js");

const [BASE, NGSRC, REPO, OUT] = process.argv.slice(2);
const ASSIGN = { "model8.yml": { 0: "Modell08 elrs_0.lua" }, "model10.yml": { 0: "Modell08 hf_0.lua" } };
const ORDER = { "model4.yml": [1, 0] };
// where the additional NG widget goes: an existing screen's free zone, or a new full-screen page
const PLAN = {
  "model2.yml": [{ screen: 2 - 2, zone: 2 }],
  "model4.yml": [{ screen: 2, zone: 3 }],
  "model5.yml": [{ screen: 0, zone: 0 }],
  "model6.yml": [{ screen: 2, zone: 0 }, { screen: 2, zone: 2 }],
  "model8.yml": ["newscreen"],
  "model9.yml": ["newscreen"],
  "model10.yml": ["newscreen"],
};

const ind = (l) => l.length - l.trimStart().length;
function addNg(text, targets) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  let lines = text.split(eol);
  const ngLines = (z) => ["            " + z + ":", '               widgetName: "MultiSw NG"', "               widgetData: "];
  for (const tg of targets) {
    const sStart = lines.findIndex((l) => /^screenData:/.test(l));
    let sEnd = lines.findIndex((l, i) => i > sStart && /^\S/.test(l));
    if (tg === "newscreen") {
      // screens at indent 3; copy options block of screen 0
      const starts = [];
      for (let i = sStart + 1; i < sEnd; i++) if (ind(lines[i]) === 3 && /^\d+:\s*$/.test(lines[i].trim())) starts.push(i);
      const next = starts.length;
      const s0End = starts.length > 1 ? starts[1] : sEnd;
      let o = -1;
      for (let i = starts[0]; i < s0End; i++) if (ind(lines[i]) === 9 && /^options:/.test(lines[i].trim())) { o = i; break; }
      const optBlock = o >= 0 ? lines.slice(o, s0End) : [];
      const blk = ["   " + next + ":", "      LayoutId: Layout1x1", "      layoutData: ", "         zones: ", ...ngLines(0), ...optBlock];
      lines.splice(sEnd, 0, ...blk);
    } else {
      const starts = [];
      for (let i = sStart + 1; i < sEnd; i++) if (ind(lines[i]) === 3 && /^\d+:\s*$/.test(lines[i].trim())) starts.push(i);
      const a = starts[tg.screen], b = tg.screen + 1 < starts.length ? starts[tg.screen + 1] : sEnd;
      // zone keys inside this screen
      let zIdx = -1; const zones = [];
      for (let i = a; i < b; i++) {
        if (ind(lines[i]) === 9 && /^zones:/.test(lines[i].trim())) zIdx = i;
        if (zIdx >= 0 && ind(lines[i]) === 12 && /^\d+:\s*$/.test(lines[i].trim())) zones.push({ i, n: parseInt(lines[i].trim(), 10) });
        if (zIdx >= 0 && ind(lines[i]) === 9 && /^options:/.test(lines[i].trim())) break;
      }
      if (zones.some((z) => z.n === tg.zone)) throw new Error("zone already used");
      // end of zones block = line of the next indent<=9 entry after zIdx
      let zEnd = zIdx + 1; while (zEnd < b && (lines[zEnd].length === 0 || ind(lines[zEnd]) > 9)) zEnd++;
      const after = zones.find((z) => z.n > tg.zone);
      lines.splice(after ? after.i : zEnd, 0, ...ngLines(tg.zone));
    }
  }
  return lines.join(eol);
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.cpSync(BASE, OUT, { recursive: true });
  // new NG widget, keeping model13's existing configuration (moved to models/)
  const ngDir = path.join(OUT, "WIDGETS/lvglMultiSwNG");
  const old13 = fs.readdirSync(ngDir).filter((f) => /^model_.*\.[ab]\.lua$/.test(f));
  const keep = old13.map((f) => [f, fs.readFileSync(path.join(ngDir, f))]);
  fs.rmSync(ngDir, { recursive: true, force: true });
  fs.cpSync(NGSRC, ngDir, { recursive: true });
  fs.rmSync(path.join(ngDir, "tests"), { recursive: true, force: true });
  fs.mkdirSync(path.join(ngDir, "models"), { recursive: true });
  for (const [f, data] of keep) fs.writeFileSync(path.join(ngDir, "models", f), data);
  // radio-side tools
  fs.cpSync(path.join(NGSRC, "tools/msw2ng.lua"), path.join(OUT, "SCRIPTS/TOOLS/msw2ng.lua"));
  // no mswNG (separate script by WM) on this card, also not the copy from the base card
  for (const p of ["SCRIPTS/TOOLS/mswNG.lua", "SCRIPTS/TELEMETRY/mswNG.lua", "SCRIPTS/LIB/mswNG"])
    fs.rmSync(path.join(OUT, p), { recursive: true, force: true });

  const cardFs = mkfs(OUT);
  const scan = await Scan.scan(cardFs);
  if (!scan.ng.modelsDir || !scan.ng.local) throw new Error("NG not detected as new version");
  const report = [], manifest = [];
  for (const m of scan.models) {
    if (!m.instances.length) continue;
    for (const [addr, file] of Object.entries(ASSIGN[m.file] || {})) {
      const inst = m.instances.find((i) => i.address === Number(addr));
      inst.file = file; inst.include = true;
      const f = scan.configFiles.find((c) => c.name === file);
      if (f && f.parsed.ok && f.parsed.settings.name) inst.tabName = Core.displayText(String(f.parsed.settings.name));
    }
    if (ORDER[m.file]) m.instances = ORDER[m.file].map((i) => m.instances[i]);
    const b = Scan.build(m, scan, { lang: "de" });
    if (!b.ok) { report.push({ model: m, error: b.messages.join(" ") }); continue; }
    await Scan.writeResult(cardFs, scan, b);
    const ypath = path.join(OUT, "MODELS", m.file);
    const orig = fs.readFileSync(ypath, "latin1");
    fs.writeFileSync(ypath, addNg(orig, PLAN[m.file] || []), "latin1");
    report.push({ model: m, built: b });
    manifest.push({ model: m.file, path: path.join(OUT, b.path), tabs: b.conv.config.tabs.length, controls: b.conv.config.controls.length, generation: b.plan.generation, protocol: b.conv.config.header.protocol, destination: b.conv.config.header.destination });
  }
  const dir = path.dirname(OUT);
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 1));
  fs.writeFileSync(path.join(dir, "card2-report.json"), JSON.stringify(report.map((r) => ({
    file: r.model.file, name: r.model.name, error: r.error, path: r.built && r.built.path,
    tabs: r.built && r.built.conv.config.tabs.map((t) => ({ name: Core.displayText(t.name), address: t.address, controls: r.built.conv.config.controls.filter((c) => c.tab === t.id).length })),
    localSwitches: r.built && r.built.conv.config.controls.filter((c) => c.localSwitch).length,
    destination: r.built && r.built.conv.config.header.destination,
    warnings: r.built && r.built.conv.warnings.map((w) => w.level + ": " + Core.displayText(w.text)),
    skipped: r.built && r.built.conv.skipped.map((s) => Core.displayText(s.label) + " - " + s.reason),
    files: r.model.instances.map((i) => i.address + "=" + i.file),
  })), null, 1));
  console.log(report.map((r) => r.model.file + ": " + (r.error || ("tabs " + r.built.conv.config.tabs.length + ", controls " + r.built.conv.config.controls.length + ", skipped " + r.built.conv.skipped.length + ", local " + r.built.conv.config.controls.filter((c) => c.localSwitch).length))).join("\n"));
})();
