// Node 22+, sculta-3d@0.6.0. Run: node nordic.mjs face.ttf "Purløg"
// Run regression cases: node nordic.mjs face.ttf --test
function checkFit([width,height]) {
  if (width>74 || height>26) throw Error("Label too wide or tall");
}
export function build(engine, font, raw, raised = true) {
  const name = raw.normalize("NFC").trim();
  if (!/^[a-zA-Z0-9ÆØÅæøåÄÖäöÞðÐþÁÉÍÓÚÝáéíóúýČĐŊŠŦŽčđŋšŧž .-]{1,40}$/.test(name))
    throw Error("Unsupported or empty label");
  function run(code, part) {
    const s = engine.createSession();
    try {
      s.insertAsset("face.ttf",font);
      const obs = s.eval('units("mm")\n'+code);
      const m = obs.parts?.[part];
      if (!obs.ok || obs.boolean_approximate || !m?.watertight || !m.consistent_winding ||
          m.non_manifold_edges || m.non_manifold_verts || m.degenerate_faces)
        throw Error("Invalid geometry");
      return { mesh:s.exportSceneBytes("stl"), m };
    } finally { s.free(); }
  }
  const glyph = 'text3d("'+name+'",height=10,depth=1,font="face.ttf")';
  const text = run("label="+glyph,"label");
  if (!raised) return text;
  checkFit(text.m.size);
  // Embed 0.2 mm into a 2.4 mm base, leaving 0.8 mm of relief.
  const base = "extrude2d([(-1,0),(1,0),(8,16),(8,84),(40,84),(40,116),(-40,116),(-40,84),(-8,84),(-8,16)],0,2.4)";
  const out = run("stake="+base+" | union("+glyph+" | move(0,100,2.7))","stake");
  if (out.m.components!==1 || out.m.size.some((v,i)=>Math.abs(v-[80,116,3.2][i])>0.001))
    throw Error("Invalid stake dimensions or disconnected glyphs");
  return out;
}
// CLI
const {loadSculta} = await import("sculta-3d");
const fs = await import("node:fs");
const assert = (await import("node:assert/strict")).default;
const font = fs.readFileSync(process.argv[2]);
const engine = await loadSculta();
const make = (name,raised)=>build(engine,font,name,raised);
if (process.argv[3]==="--test") {
  for (const word of ["Purløg","Blåbær","Ærø","Åland","ÄÖäö","ÞðÐþ","ČĐŊŠŦŽ"]) {
    const {mesh,m}=make(word);
    assert.equal(m.components,1);
    const v=new DataView(mesh.buffer,mesh.byteOffset,mesh.byteLength);
    const zs=new Set();
    for(let i=96;i+37<mesh.length;i+=50)
      for(let j=i+8;j<i+36;j+=12)zs.add(Math.abs(v.getFloat32(j,true)).toFixed(2));
    for(const z of ["0.00","2.40","3.20"])assert(zs.has(z));
    console.log("PASS",word);
  }
  assert.notDeepEqual(make("Purløg",false).mesh,make("PURLOG",false).mesh);
  assert.deepEqual(make("Å",false).mesh,make("A\u030a",false).mesh);
  assert.throws(()=>make("W".repeat(30)),/wide/);
  for(const name of ["","x\"","☃"])assert.throws(()=>make(name),/Unsupported/);
  // Vary one property at a time. Compare raw text, before the union.
  for (const [a,b] of [["Timian","TIMIAN"],["Purløg","PURLØG"],["Purløg","Purlog"],
                       ["æ","a"],["ø","o"],["å","a"],["Æ","A"],["Ø","O"],["Å","A"]])
    assert.notDeepEqual(make(a,false).mesh,make(b,false).mesh,a+" vs "+b);
  assert.deepEqual(make("Purløg").mesh,make("Purløg").mesh,"repeatable raised STL");
  assert.doesNotThrow(()=>make("i".repeat(40),false));
  assert.throws(()=>make("i".repeat(41),false),/Unsupported/);
  assert.doesNotThrow(()=>checkFit([74,26]));
  for (const size of [[74.001,26],[74,26.001]])
    assert.throws(()=>checkFit(size),/wide or tall/);
  // Reference glyph bounds in mm for the CI font at height 10.
  // An empty glyph or a shared replacement box must not pass as a Nordic letter.
  if (process.argv[2].endsWith("DejaVuSans.ttf")) {
    for (const [letter,w,h] of [["æ",8.6914,5.7422],["ø",5.4102,6.3770],["å",4.6191,8.9209],
                                ["Æ",9.0625,7.2900],["Ø",6.8701,7.9541],["Å",6.6797,9.2822]]) {
      const {m,mesh}=make(letter,false);
      assert(mesh.length>84 && Math.abs(m.size[0]-w)<0.001 && Math.abs(m.size[1]-h)<0.001,
             "Unexpected DejaVu Sans glyph bounds: "+letter);
    }
    assert.doesNotThrow(()=>make("W".repeat(7)));
    assert.throws(()=>make("W".repeat(8)),/wide/);
    console.log("Checked six DejaVu Sans glyphs and width transition");
  }
  console.log("PASS case, NFC, dimensions, repeated STL and invalid inputs");
} else {
  fs.writeFileSync("Raised.stl",make(process.argv[3]??"Purløg").mesh,{flag:"wx"});
}
