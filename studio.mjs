import fs from "node:fs";
import { createServer } from "vite";
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { worlds, lessons, letters } =
    await server.ssrLoadModule("/lessons.tsx");
  const rows = [];
  function add(group, c, ar = c.ar) {
    rows.push([
      group,
      ar,
      c.id,
      ...["Ustadz", "Ustadzah"].map((v) => v + "/" + c.key + ".mp3"),
    ]);
  }
  worlds.forEach((w) => w.cards.forEach((c) => add(w.name, c)));
  const names =
    "أَلِف بَاء تَاء ثَاء جِيم حَاء خَاء دَال ذَال رَاء زَاي سِين شِين صَاد ضَاد طَاء ظَاء عَيْن غَيْن فَاء قَاف كَاف لَام مِيم نُون هَاء وَاو يَاء".split(
      " ",
    );
  letters.forEach((c, i) => add("Hijaiyah", c, names[i]));
  lessons.slice(10, 17).forEach((l) => l.cards.forEach((c) => add(l.name, c)));
  const paths = rows.flatMap((r) => r.slice(3));
  if (new Set(paths).size !== paths.length) throw Error("Nama ganda");
  fs.mkdirSync("studio", { recursive: true });
  fs.writeFileSync(
    "studio/rekaman.csv",
    "\ufeff" +
      [
        [
          "Kelompok",
          "Bacakan",
          "Petunjuk (jangan dibaca)",
          "Ustadz",
          "Ustadzah",
          "Cek guru L",
          "Cek guru P",
        ],
        ...rows.map((r) => [...r, "", ""]),
      ]
        .map((row) => row.map((v) => '"' + v + '"').join(","))
        .join("\n"),
  );
  for (const [name, items] of [
    ["01-pilot", rows.slice(0, 8)],
    ["02-mufradat", rows.slice(0, 520)],
    ["03-huruf", rows.slice(520, 548)],
    ["04-harakat", rows.slice(548)],
  ]) {
    fs.writeFileSync(
      "studio/" + name + ".txt",
      items.map((r) => r[1]).join("\n") + "\n",
    );
  }
  console.log(rows.length, "teks;", paths.length, "klip");
} finally {
  await server.close();
}
