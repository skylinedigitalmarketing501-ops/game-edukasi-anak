import fs from "node:fs";
const raw = fs.readFileSync("words.txt", "utf8");
const icons = {};
for (const icon of raw.match(/\p{Extended_Pictographic}/gu) || []) {
  const id = icon.codePointAt(0).toString(16);
  const file = [id, id + "-fe0f"]
    .map((n) => "node_modules/@lobehub/fluent-emoji-3d/assets/" + n + ".webp")
    .find((f) => fs.existsSync(f));
  if (file)
    icons[icon] =
      "data:image/webp;base64," + fs.readFileSync(file).toString("base64");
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
export default { base: "./", define: { __ICONS__: JSON.stringify(icons) } };
