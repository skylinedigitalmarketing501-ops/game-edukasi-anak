import { visual } from "./art";
import raw from "./words.txt?raw";
declare const __ICONS__: Record<string, string>;
const icons = __ICONS__;
export type Card = {
  ar: string;
  id: string;
  key: string;
  icon?: string;
  tile?: [string, number];
  clue?: string[];
  cup?: boolean;
  color?: string;
  num?: number;
};
const colors =
  "ed3843 235fd7 ffea21 26ab54 ffffff 131419 75401f ff8717 8d40c0 ff95bc 888888 dbab17 c4cace 85dafe 15244a".split(
    " ",
  );
export const worlds = raw
  .trim()
  .split("#")
  .slice(1)
  .map((s, w) => {
    const [name, ...rows] = s.trim().split("\n");
    const cards: Card[] = rows.map((line, j) => {
      const [, ar, tail] = line.match(/^([\u0600-\u06ff ]+) (.+)$/)!;
      const icon = tail.match(/\p{Extended_Pictographic}/u)?.[0];
      return {
        ar,
        id: tail.replace(/\p{Extended_Pictographic}/gu, "").trim(),
        key: w === 0 && j < 8 ? tail.split(" ")[0] : w + "-" + j,
        ...visual(w, j, icon, icons),
        color: w === 9 ? "#" + colors[j] : undefined,
        num: w === 10 ? j + 1 : undefined,
      };
    });
    return { name, cards };
  });
export const all = worlds.flatMap((w) => w.cards);
const chars = [..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"];
const names =
  "Alif Ba Ta Tsa Jim Ḥa Kha Dal Dzal Ra Zai Sin Syin Shad Dhad Tha Zha Ain Ghain Fa Qaf Kaf Lam Mim Nun Ha-ringan Wau Ya".split(
    " ",
  );
export const letters = chars.map((ar, i) => ({
  ar,
  id: names[i],
  key: "h" + i,
}));
const sounds =
  "b t ts j ḥ kh d dz r z s sy ṣ ḍ ṭ ẓ ‘ gh f q k l m n h w y".split(" ");
function patterns(forms: string[], labels: string[]) {
  return chars.slice(1).flatMap((c, j) =>
    forms.map((f, k) => ({
      ar: f.replace("X", c),
      id: labels[k].replaceAll("X", sounds[j]),
      key:
        "har-" +
        j +
        "-" +
        f
          .replace("X", "")
          .split("")
          .map((x) => x.charCodeAt(0))
          .join("-"),
    })),
  );
}
const marks = [
  patterns(["Xَ"], ["Xa"]),
  patterns(["Xِ"], ["Xi"]),
  patterns(["Xُ"], ["Xu"]),
  patterns(["Xًا", "Xٍ", "Xٌ"], ["Xan", "Xin", "Xun"]),
  patterns(["أَXْ"], ["aX"]),
  patterns(["أَXَّ"], ["aXXa"]),
  patterns(["Xَا", "Xِي", "Xُو"], ["Xā", "Xī", "Xū"]),
];
marks[0].unshift({ ar: "أَ", id: "a", key: "hamza-a" });
marks[1].unshift({ ar: "إِ", id: "i", key: "hamza-i" });
marks[2].unshift({ ar: "أُ", id: "u", key: "hamza-u" });
const joined = letters.map((l) => ({
  ...l,
  key: "join-" + l.key,
  ar: "ادذرزو".includes(l.ar)
    ? "ـ" + l.ar
    : [l.ar + "ـ", "ـ" + l.ar + "ـ", "ـ" + l.ar].join("  "),
}));
export const lessons: { name: string; cards: Card[] }[] = [
  ...Array.from({ length: 7 }, (_, i) => ({
    name: chars.slice(i * 4, i * 4 + 4).join("  "),
    cards: letters.slice(i * 4, i * 4 + 4),
  })),
  {
    name: "Huruf mirip",
    cards: letters.filter((c) => "بتثجحخدذرزسشصضطظعغفق".includes(c.ar)),
  },
  { name: "Tebak suara", cards: letters },
  { name: "Evaluasi 28 huruf", cards: letters },
  ...marks.map((cards, i) => ({
    name: [
      "Fathah",
      "Kasrah",
      "Dhammah",
      "Tanwin",
      "Sukun",
      "Tasydid",
      "Mad dasar",
    ][i],
    cards,
  })),
  { name: "Huruf sambung", cards: joined },
  {
    name: "Baca kata",
    cards: all.filter((c) => c.ar.replace(/[ً-ْ]/g, "").length <= 3).slice(0, 20),
  },
  { name: "Final Hijaiyah", cards: [...letters, ...marks.flat()] },
];
export const games = [
  "Flashcard Interaktif",
  "Tebak Gambar",
  "Tebak Suara",
  "Memory Card",
  "Susun Huruf",
  "Pecahkan Balon",
  "Peti Misteri",
  "Time Attack",
  "Kelompokkan Benda",
  "Menulis Hijaiyah",
  "Jembatan Ilmu",
  "Final Challenge",
];
export function mix<T>(items: T[]) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
