import { createServer } from "vite";
import fs from "node:fs";
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { all } = await server.ssrLoadModule("/lessons.tsx");
  const seen = new Map();
  const stats = {};
  for (const c of all) {
    const fields = ["tile", "icon", "clue", "num", "color", "cup"].filter(
      (k) => c[k],
    );
    if (fields.length !== 1) throw Error("Periksa " + c.id);
    const k = fields[0];
    stats[k] = (stats[k] || 0) + 1;
    if (c.tile && !fs.existsSync("public/art/" + c.tile[0] + ".webp"))
      throw Error(c.id);
    if (c.clue && (c.clue.length !== 2 || !c.clue.every(Boolean)))
      throw Error(c.id);
    const signature = k + JSON.stringify(c[k]);
    if (seen.has(signature))
      throw Error(seen.get(signature) + " sama dengan " + c.id);
    seen.set(signature, c.id);
  }
  if (seen.size !== 520) throw Error("Jumlah tidak sesuai");
  console.log("520 visual unik", stats);
} finally {
  await server.close();
}
