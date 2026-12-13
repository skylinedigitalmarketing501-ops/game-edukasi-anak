import "./audio-check.mjs";
import fs from "node:fs";
const raw = fs.readFileSync("words.txt", "utf8");
const icons = {};
for (const icon of (raw + fs.readFileSync("symbols.txt", "utf8")).match(
  /\p{Extended_Pictographic}/gu,
) || []) {
  const id = icon.codePointAt(0).toString(16);
  const file = [id, id + "-fe0f"]
    .map((n) => "node_modules/@lobehub/fluent-emoji-3d/assets/" + n + ".webp")
    .find((f) => fs.existsSync(f));
  if (!file) throw Error("Ikon tidak tersedia " + icon);
  const dir = "node_modules/.vite-art";
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(file, dir + "/" + id + ".webp");
  icons[icon] = "./icons/" + id + ".webp";
}
const sections = raw.trim().split("#").slice(1);
const sizes = [
  30, 50, 30, 25, 40, 25, 40, 50, 35, 15, 30, 30, 20, 30, 20, 30, 20,
];
const seen = new Set();
if (sections.length !== sizes.length) throw Error("Kategori tidak lengkap");
sections.forEach((s, i) => {
  const [title, ...rows] = s.trim().split("\n");
  if (rows.length !== sizes[i]) throw Error(title);
  for (const line of rows) {
    const match = line.match(/^([\u0600-\u06ff ]+) ([A-Za-z].*)$/);
    if (!match || seen.has(match[1].normalize())) throw Error(line);
    seen.add(match[1].normalize());
  }
});
console.log(seen.size, "mufradat unik,", Object.keys(icons).length, "ikon");
const artwork = {
  name: "artwork",
  configureServer(server) {
    server.middlewares.use("/icons", (req, res, next) => {
      const name = req.url.slice(1);
      if (!/^[0-9a-f]+[.]webp$/.test(name)) return next();
      const file = "node_modules/.vite-art/" + name;
      if (!fs.existsSync(file)) return next();
      res.setHeader("Content-Type", "image/webp");
      res.end(fs.readFileSync(file));
    });
  },
  generateBundle() {
    for (const path of Object.values(icons)) {
      this.emitFile({
        type: "asset",
        fileName: path.slice(2),
        source: fs.readFileSync(
          "node_modules/.vite-art/" + path.split("/").pop(),
        ),
      });
    }
  },
};
export default {
  plugins: [artwork],
  base: "./",
  define: { __ICONS__: JSON.stringify(icons) },
};
