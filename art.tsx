import symbols from "./symbols.txt?raw";
import type { Card } from "./lessons";

const sheets: Record<string, string> = {
  garden: "0:0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15",
  fruits: "0:16,17,18,19,20,21,22,23,24,25,26,27,28,29 6:28,29",
  vegetables: "3:10,11,13,15,16,17,18,19,20,21,22,24 2:19,20,28,29",
  home: "7:5,8,9,10,12,13,16,17,20,21,22,23,24,29,32,33",
  school: "8:4,5,8,10,11,12,14,18,20,23,24,25,31,32,34 14:7",
  plants: "2:4,5,6,7,8,10,13,15,18,22,23,24,25,26,27 7:36",
  nature: "13:0,3,7,9,12,13,14,15,16,19,21,23,24,25,29 5:13",
  meals: "6:4,5,9,13,14,16,17,35,36,37,38,39 7:38,39,42,44",
  places: "14:1,2,3,4,5,6,8,9 5:15,16,18,21,23,24 7:45,46",
};
const tiles = new Map<string, [string, number]>();
for (const [sheet, groups] of Object.entries(sheets)) {
  let j = 0;
  for (const group of groups.split(" ")) {
    const [w, items] = group.split(":");
    for (const i of items.split(",")) tiles.set(w + "-" + i, [sheet, j++]);
  }
  if (j !== 16) throw Error(sheet);
}
const hints = new Map<string, string>();
symbols
  .trim()
  .split("#")
  .slice(1)
  .forEach((group, g) => {
    const w = [1, 4, 11, 12, 14, 15, 16][g];
    group
      .slice(group.indexOf("\n"))
      .trim()
      .split(/\s+/)
      .forEach((pair, i) => hints.set(w + "-" + i, pair));
  });
export function visual(
  w: number,
  i: number,
  icon: string | undefined,
  icons: Record<string, string>,
) {
  const key = w + "-" + i;
  const tile = tiles.get(key);
  if (tile) return { tile };
  if (key === "7-40") return { cup: true };
  const hint = hints.get(key);
  if (hint) return { clue: Array.from(hint, (v) => icons[v]) };
  if (w === 9 || w === 10) return {};
  if (!icon || !icons[icon]) throw Error("Ilustrasi belum tersedia " + key);
  return { icon: icons[icon] };
}
export function Art({ c }: { c: Card }) {
  if (!c.cup && !c.tile && !c.icon && !c.clue && !c.color && !c.num)
    return null;
  return (
    <figure
      role="img"
      aria-label={(c.clue ? "Simbol untuk " : "") + c.id}
      className={"toy " + (c.clue ? "hint" : "")}
    >
      {c.cup ? (
        <div className="teacup" />
      ) : c.tile ? (
        <div
          className="sprite"
          style={{
            backgroundImage: "url(./art/" + c.tile[0] + ".webp)",
            backgroundPosition:
              ((c.tile[1] % 4) * 100) / 3 +
              "% " +
              (Math.floor(c.tile[1] / 4) * 100) / 3 +
              "%",
          }}
        />
      ) : c.clue ? (
        <>
          {c.clue.map((src, j) => (
            <img src={src} key={j} alt="" />
          ))}
          <figcaption>Petunjuk</figcaption>
        </>
      ) : c.color ? (
        <div className="paint" style={{ backgroundColor: c.color }} />
      ) : c.num ? (
        <div className="number">{c.num}</div>
      ) : (
        <img src={c.icon} alt="" />
      )}
    </figure>
  );
}
