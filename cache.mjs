import fs from "node:fs";
import crypto from "node:crypto";
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => fs.statSync("dist/" + f).isFile());
const hash = crypto.createHash("sha256");
for (const f of files) hash.update(f).update(fs.readFileSync("dist/" + f));
fs.writeFileSync(
  "dist/sw.js",
  `
const prefix='lughati:'+self.registration.scope, key=prefix+'${hash.digest("hex")}'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(["./", ...files])})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))
`,
);
