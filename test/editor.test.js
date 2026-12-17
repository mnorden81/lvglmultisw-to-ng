// Tests for the NG file module used by the editor (docs/editor.html).
// Usage: node test/editor.test.js <output dir>   (then: python3 -I test/validate_ng.py <NG widget dir> <output dir>)
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const N = require("../src/ngfile.js");

const outDir = process.argv[2];
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ok   " + name); }
  catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
}
const keys = (cfg) => N.check(cfg).map((p) => p.key);

function sample() {
  const c = N.defaults();
  c.header.name = "Hanna";
  c.tabs = [N.newTab(1, "Licht", 8), N.newTab(2, "Sound", 9)];
  c.controls = [Object.assign(N.newControl(1, 1, 1), { name: "Hörn \"laut\" \\", color: N.rgbFlags(220, 0, 43), font: 768 }),
    Object.assign(N.newControl(2, 1, 2), { name: "Radar", type: 3, leftText: "aus", rightText: "schnell", switch: 169 }),
    Object.assign(N.newControl(3, 2, 1), { name: "Lautstärke", type: 5, image: "horn.png" }),
    Object.assign(N.newControl(4, 2, 2), { name: "Glocke", type: 4, address: 10, group: 1 })];
  return c;
}

console.log("NG file");
test("defaults pass the checks", () => assert.deepStrictEqual(keys(N.defaults()), []));
test("write/read round trip keeps every value (umlauts, quotes, backslash)", () => {
  const c = sample(), text = N.fileText(c, 7), back = N.parseFile(text);
  assert.strictEqual(back.header.generation, 7);
  assert.deepStrictEqual(back.tabs, c.tabs);
  assert.deepStrictEqual(back.controls, c.controls);
  assert.strictEqual(N.fileText(back, 7), text);
});
test("layout like storage.lua: one record per line, sorted fields", () => {
  const lines = N.fileText(sample(), 1).split("\n");
  assert.strictEqual(lines[0], "return {");
  assert.ok(lines[1].startsWith("{autoSave=1,buttonSpacing=-1,destination=0,"));
  assert.strictEqual(lines[lines.length - 2], "}");
});
test("only literal values are read, code is rejected", () => {
  for (const bad of ['return {\n{kind="config",x=os.exit()},\n}\n', 'return {\n{kind="config"} os.exit(),\n}\n',
    'return {\n{kind="config",x=1.5},\n}\n', "x = 1\n", 'return {\n{kind="tab",id=1},\n'])
    assert.throws(() => N.parseFile(bad), undefined, bad);
});
test("Lua decimal escapes are decoded as bytes (UTF-8)", () => {
  const r = N.parseRecord('{kind="tab",name="K\\195\\188che\\"x"},');
  assert.strictEqual(r.name, 'Küche"x');
});
test("name length is counted in bytes like Lua", () => {
  const c = N.defaults();
  c.controls[0].name = "ä".repeat(16); assert.deepStrictEqual(keys(c), []);
  c.controls[0].name = "ä".repeat(17); assert.deepStrictEqual(keys(c), ["text"]);
});
test("rules from config.lua", () => {
  let c = N.defaults(); c.controls[1].output = 1; assert.deepStrictEqual(keys(c), ["dupOutput"]);
  c = N.defaults(); c.controls[1].address = 0; c.controls[1].output = 1; assert.deepStrictEqual(keys(c), ["dupOutput"]);
  c = N.defaults(); c.controls[0].type = 5; c.header.protocol = 1; assert.deepStrictEqual(keys(c), ["sliderWm"]);
  c = N.defaults(); c.controls[0].type = 3; c.header.protocol = 2; assert.deepStrictEqual(keys(c), ["acwType"]);
  c = N.defaults(); c.tabs[0].height = 10; assert.deepStrictEqual(keys(c), ["height"]);
  c = N.defaults(); c.tabs[0].columns = 5; assert.deepStrictEqual(keys(c), ["range"]);
  c = N.defaults(); c.tabs = []; assert.ok(keys(c).includes("noTab"));
  c = N.defaults(); c.controls[0].extra = 1; assert.deepStrictEqual(keys(c), ["unknown"]);
  c = N.defaults(); c.controls[0].type = 5; c.controls[0].localSwitch = 3; assert.deepStrictEqual(keys(c), ["sliderLocal"]);
  c = N.defaults(); c.tabs[0].selectSwitch = 200; c.controls[0].switch = -200; assert.deepStrictEqual(keys(c), ["switchOnTab"]);
});
test("older NG without local switches: optional fields are not written", () => {
  const c = N.defaults(null, false);
  assert.ok(!("elrsVersion" in c.header) && !("selectSwitch" in c.tabs[0]) && !("localSwitch" in c.controls[0]));
  assert.deepStrictEqual(N.check(c, { local: false }).map((p) => p.key), []);
  c.controls[0].localSwitch = 0;
  assert.deepStrictEqual(N.check(c, { local: false }).map((p) => p.key), ["newer"]);
});
test("colour flags: theme index and RGB565", () => {
  assert.strictEqual(N.THEME.SECONDARY3, 327680);
  const v = N.rgbFlags(255, 255, 255);
  assert.strictEqual(v, 0xffff8000);
  assert.ok(N.isRgb(v) && !N.isRgb(N.THEME.PRIMARY3));
  assert.deepStrictEqual(N.rgbOf(N.rgbFlags(248, 252, 248)), [248, 252, 248]);
});
test("file name: hex of the model file name", () => assert.strictEqual(N.baseName("model01.yml"), "model_6d6f64656c30312e796d6c"));
test("slot plan: other slot than the newest, generation + 1", () => {
  const f = (g) => N.fileText(N.defaults(), g);
  assert.deepStrictEqual(N.planWrite(null, null), { slot: "a", generation: 1 });
  assert.deepStrictEqual(N.planWrite(f(3), f(4)), { slot: "a", generation: 5 });
  assert.deepStrictEqual(N.planWrite(f(5), f(4)), { slot: "b", generation: 6 });
  assert.deepStrictEqual(N.planWrite(f(2), null), { slot: "b", generation: 3 });
  assert.deepStrictEqual(N.planWrite("broken", f(2)), { slot: "a", generation: 3 });
  assert.deepStrictEqual(N.planWrite("broken", null), { slot: "b", generation: 1 });
});
test("file of an older widget (no local switch fields) passes after upgrade like config.lua", () => {
  const old = 'return {\n{autoSave=1,buttonSpacing=-1,destination=4,generation=18,interval=100,kind="config",name="X",protocol=0,sendColors=0,sportAppId=81,sportPhysicalId=0,version=1},\n' +
    '{address=0,columns=2,height=0,id=1,kind="tab",name="Tab 1"},\n' +
    '{activation=0,address=0,color=327680,font=0,group=0,id=1,image="",kind="control",leftText="L",name="A",output=1,rightText="R",source=0,sportOptions=0,sportPwmOn=255,sportType=1,switch2=0,switch=0,tab=1,textColor=131072,type=1,visible=1},\n}\n';
  const c = N.parseFile(old);
  assert.ok(keys(c).length > 0);
  N.upgrade(c);
  assert.deepStrictEqual(keys(c), []);
  assert.strictEqual(c.header.elrsVersion, 3);
  assert.strictEqual(c.controls[0].localSwitch, 0);
  assert.strictEqual(c.tabs[0].selectSwitch, 0);
  const o = N.parseFile(old); N.upgrade(o, {}, false);
  assert.deepStrictEqual(N.check(o, { local: false }).map((p) => p.key), []);
});
test("new button/tab position like app.newControl / app.newTab", () => {
  const c = N.defaults();                       // tab 1 at address 0, outputs 1..8 used
  assert.deepStrictEqual(N.freeOutput(c, c.tabs[0]), { address: 1, output: 1 });
  c.controls.splice(2, 1);                      // output 3 free again
  assert.deepStrictEqual(N.freeOutput(c, c.tabs[0]), { address: -1, output: 3 });
  assert.strictEqual(N.freeTabAddress(c), 1);
  const acw = N.defaults(); acw.header.protocol = 2; acw.tabs[0].address = 31;
  assert.deepStrictEqual(N.freeOutput(acw, acw.tabs[0]), { address: 0, output: 1 }); // address 31 full -> wraps to 0
  const full = N.defaults(); full.header.protocol = 2; full.controls = [];
  for (let a = 0; a < 32; a++) for (let o = 1; o <= 8; o++) full.controls.push(Object.assign(N.newControl(full.controls.length + 1, 1, o), { address: a }));
  assert.strictEqual(N.freeOutput(full, full.tabs[0]), null);
  assert.strictEqual(N.freeTabAddress(full), null);
});

console.log("Radio switch numbers");
test("L01 position from radio.yml (EdgeTX 2.10+), unknown radio or old EdgeTX: none", () => {
  assert.strictEqual(N.radioInfo("checksum: 985\nsemver: 3.0.0\nboard: tx16s\n").lsFirst, 169);
  assert.strictEqual(N.radioInfo("semver: 2.11.3\r\nboard: \"TX16S\"\r\n").lsFirst, 169);
  assert.strictEqual(N.radioInfo("semver: 2.12.0\nboard: tx15\n").lsFirst, 173);
  assert.strictEqual(N.radioInfo("semver: 2.12.0\nboard: pl18\n").lsFirst, 173);
  assert.strictEqual(N.radioInfo("semver: 2.9.4\nboard: tx16s\n").lsFirst, null);
  assert.strictEqual(N.radioInfo("semver: 2.11.0\nboard: x9d+\n").lsFirst, null);
  assert.strictEqual(N.radioInfo(null).lsFirst, null);
});
test("switch number to L01..L64, negative = inverted", () => {
  assert.strictEqual(N.lsOf(169, 169), 1);
  assert.strictEqual(N.lsOf(232, 169), 64);
  assert.strictEqual(N.lsOf(-170, 169), -2);
  assert.strictEqual(N.lsOf(233, 169), 0);
  assert.strictEqual(N.lsOf(22, 169), 0);
  assert.strictEqual(N.lsOf(169, null), 0);
  assert.strictEqual(N.lsName(-5), "!L05");
});
test("logical switches of a model YAML (key 0 = L01)", () => {
  const y = "header:\n  name: x\nlogicalSw: \n   0:\n      func: FUNC_VPOS\n      def: \"I1,0\"\n   29:\n      func: FUNC_STICKY\n" +
    "      andsw: \"NONE\"\ncustomFn:\n   0:\n      func: PLAY_SOUND\n";
  assert.deepStrictEqual(N.logicalSwitches(y), { 1: "FUNC_VPOS", 30: "FUNC_STICKY" });
  assert.deepStrictEqual(N.logicalSwitches("header:\n  name: x\n"), {});
});

if (outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = [];
  const put = (model, cfg, gen) => {
    const p = path.join(outDir, N.baseName(model) + ".a.lua");
    fs.writeFileSync(p, N.fileText(cfg, gen));
    manifest.push({ model, path: p, tabs: cfg.tabs.length, controls: cfg.controls.length, generation: gen,
      protocol: cfg.header.protocol, destination: cfg.header.destination });
  };
  put("editor-defaults.yml", N.defaults(), 1);
  put("editor-sample.yml", sample(), 42);
  const wm = sample(); wm.header.protocol = 1; wm.controls[2].type = 4; wm.header.destination = 200;
  put("editor-sport.yml", wm, 3);
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 1));
  console.log("  wrote " + manifest.length + " files to " + outDir);
}
console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
