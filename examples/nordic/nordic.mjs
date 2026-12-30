// Node 22+, sculta-3d@0.6.0. Run: node nordic.mjs face.ttf "Purløg"
// Run regression cases: node nordic.mjs face.ttf --test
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
  if (text.m.size[0]>74 || text.m.size[1]>26) throw Error("Label too wide or tall");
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
  console.log("PASS case, NFC, width and invalid inputs");
} else {
  fs.writeFileSync("Raised.stl",make(process.argv[3]??"Purløg").mesh,{flag:"wx"});
}
