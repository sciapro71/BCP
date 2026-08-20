import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read('/home/user/BCP/public/models/hero-car.glb');
const root = doc.getRoot();
console.log('=== EXTENSIONS ===');
console.log(root.listExtensionsUsed().map(e=>e.extensionName).join(', ') || 'none');
console.log('\n=== SCENES ===');
for (const s of root.listScenes()) console.log('scene:', s.getName());
console.log('\n=== NODES (name | translation | rotation | scale | mesh?) ===');
for (const n of root.listNodes()) {
  const m = n.getMesh();
  console.log(`${n.getName() || '(unnamed)'} | t=${JSON.stringify(n.getTranslation().map(v=>+v.toFixed(3)))} r=${JSON.stringify(n.getRotation().map(v=>+v.toFixed(3)))} s=${JSON.stringify(n.getScale().map(v=>+v.toFixed(3)))} | mesh=${m? m.getName()||'yes' : '-'}`);
}
console.log('\n=== MESHES / PRIMS / MATERIALS ===');
for (const m of root.listMeshes()) {
  const prims = m.listPrimitives();
  console.log(`mesh: ${m.getName()||'(unnamed)'} prims=${prims.length}`);
  for (const p of prims) {
    const mat = p.getMaterial();
    const pos = p.getAttribute('POSITION');
    console.log(`   prim mat=${mat?mat.getName():'-'} verts=${pos?pos.getCount():'?'}`);
  }
}
console.log('\n=== MATERIALS ===');
for (const mat of root.listMaterials()) {
  const ext = mat.listExtensions().map(e=>e.extensionName).join(',');
  console.log(`${mat.getName()} | baseColor=${JSON.stringify(mat.getBaseColorFactor().map(v=>+v.toFixed(3)))} metal=${mat.getMetallicFactor()} rough=${mat.getRoughnessFactor()} alpha=${mat.getAlphaMode()} ext=[${ext}]`);
}
console.log('\n=== TEXTURES ===');
for (const t of root.listTextures()) {
  const img = t.getImage();
  console.log(`${t.getName()||'(unnamed)'} ${t.getMimeType()} ${img?Math.round(img.byteLength/1024)+'KB':''} size=${JSON.stringify(t.getSize())}`);
}
console.log('\n=== ANIMATIONS ===');
for (const a of root.listAnimations()) {
  console.log(`anim: ${a.getName()} channels=${a.listChannels().length} targets=${[...new Set(a.listChannels().map(c=>c.getTargetNode()?.getName()))].join(', ')}`);
}
