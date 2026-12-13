import { Art } from "./art";
import "./motion.css";
import { useState, useEffect, useRef } from "react";
import {
  all,
  worlds,
  letters,
  lessons,
  games,
  mix,
  type Card,
} from "./lessons";
import approved from "./approved.json";
import "./academy.css";
const path = [0, 1, 2, 3, 4, 5, 6, 10, 7, 11];
const visible = (c: Card) => !!(c.cup || c.tile || c.icon || c.color || c.num);
const pics = all.filter(visible);
const memoryKey = "lughati-v2";
const start = {
  xp: 0,
  stars: {} as Record<string, number>,
  due: {} as Record<string, number[]>,
  voice: "Ustadz",
  seconds: 45,
  n: 3,
};
function read() {
  try {
    return JSON.parse(localStorage.getItem(memoryKey) || "null") || start;
  } catch {
    return start;
  }
}
const arab = (c: Card) => (
  <div lang="ar" dir="rtl">
    {c.ar}
  </div>
);
function Listen({ c, voice }: { c: Card; voice: string }) {
  const [reveal, set] = useState(false),
    [failed, error] = useState(false);
  const ref = useRef<HTMLAudioElement>(null);
  const src = voice + "/" + c.key.replace(/^join-/, "") + ".mp3";
  if (!failed && (approved as string[]).includes(src))
    return (
      <>
        <audio ref={ref} src={"./audio/" + src} onError={() => error(true)} />
        <button
          onClick={() => {
            if (ref.current) {
              ref.current.currentTime = 0;
              ref.current.play().catch(() => error(true));
            }
          }}
        >
          ▶ Dengarkan
        </button>
      </>
    );
  return (
    <details open={reveal} onToggle={(e) => set(e.currentTarget.open)}>
      <summary>
        {failed ? "Audio gagal. " : ""}Pendamping · buka untuk membacakan
      </summary>
      {arab(c)}
      {c.id}
      <p>Tutup kembali sebelum anak menjawab.</p>
    </details>
  );
}
function Trace({ c, answer }: { c: Card; answer: (v: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [drawn, set] = useState(false);
  return (
    <>
      <p>Ikuti bentuk huruf {c.id} dengan jari. Minta pendamping memeriksa.</p>
      <div className="trace" data-ink={drawn}>
        {arab(c)}
        <canvas
          ref={ref}
          width="300"
          height="240"
          aria-label="Papan menulis"
          onPointerDown={(e) => {
            const el = e.currentTarget;
            el.setPointerCapture(e.pointerId);
            const ctx = el.getContext("2d")!;
            ctx.beginPath();
            ctx.moveTo(
              (e.nativeEvent.offsetX * 300) / el.clientWidth,
              (e.nativeEvent.offsetY * 240) / el.clientHeight,
            );
          }}
          onPointerMove={(e) => {
            const el = e.currentTarget;
            if (!el.hasPointerCapture(e.pointerId)) return;
            const ctx = el.getContext("2d")!;
            ctx.strokeStyle = "#088674";
            ctx.lineCap = "round";
            ctx.lineWidth = 8;
            ctx.lineTo(
              (e.nativeEvent.offsetX * 300) / el.clientWidth,
              (e.nativeEvent.offsetY * 240) / el.clientHeight,
            );
            ctx.stroke();
            set(true);
          }}
        />
      </div>
      <button
        onClick={() => {
          ref.current?.getContext("2d")?.clearRect(0, 0, 300, 240);
          set(false);
        }}
      >
        Hapus
      </button>
      <button disabled={!drawn} onClick={() => answer(true)}>
        Sudah diperiksa ✓
      </button>
    </>
  );
}
function Memory({
  cards,
  finish,
}: {
  cards: Card[];
  finish: (n: number) => void;
}) {
  const [deck] = useState(() =>
    mix(
      cards.slice(0, 4).flatMap((c) => [
        { c, a: true },
        { c, a: false },
      ]),
    ),
  );
  const [open, set] = useState<number[]>([]),
    [pairs, keep] = useState<string[]>([]),
    [miss, mark] = useState<string[]>([]);
  const a = deck[open[0]],
    b = deck[open[1]];
  return (
    <>
      <p>
        Temukan pasangan Arab dan artinya. {pairs.length} / {deck.length / 2}
      </p>
      <div className="grid memory">
        {deck.map(({ c, a }, i) => (
          <button
            key={i}
            data-flip={
              pairs.includes(c.key)
                ? "paired"
                : open.includes(i)
                  ? "open"
                  : "closed"
            }
            disabled={
              open.includes(i) || pairs.includes(c.key) || open.length === 2
            }
            onClick={() => set([...open, i])}
          >
            {pairs.includes(c.key)
              ? "✓"
              : open.includes(i)
                ? a
                  ? arab(c)
                  : c.id
                : "?"}
          </button>
        ))}
      </div>
      {b && (
        <button
          className="primary"
          onClick={() => {
            if (a.c === b.c) {
              keep([...pairs, a.c.key]);
              if (pairs.length + 1 === deck.length / 2)
                finish(deck.length / 2 - new Set(miss).size);
            } else mark([...miss, a.c.key, b.c.key]);
            set([]);
          }}
        >
          {a.c === b.c ? "Cocok! Simpan" : "Coba lagi"}
        </button>
      )}
    </>
  );
}
function Spell({ c, answer }: { c: Card; answer: (v: boolean) => void }) {
  const target = c.ar.replace(/[ً-ْـ ]/g, "");
  const [tiles] = useState(() => mix([...target]));
  const [used, set] = useState<number[]>([]);
  const word = used.map((j) => tiles[j]).join("");
  return (
    <>
      <p>Susun huruf dari kanan tanpa harakat dan spasi</p>
      <h2>{c.id}</h2>
      <div className="assembled" key={word} lang="ar" dir="rtl">
        {word || "…"}
      </div>
      <div dir="rtl">
        {tiles.map((v, j) => (
          <button
            key={j}
            disabled={used.includes(j)}
            onClick={() => set([...used, j])}
          >
            <b lang="ar">{v}</b>
          </button>
        ))}
      </div>
      <button onClick={() => set(used.slice(0, -1))}>Batalkan</button>
      <button
        className="primary"
        disabled={used.length !== tiles.length}
        onClick={() => answer(word === target)}
      >
        Periksa
      </button>
    </>
  );
}
type Props = {
  cards: Card[];
  pool: Card[];
  mode: number;
  prefs: typeof start;
  complete: (score: number, total: number, miss: Card[], deck: Card[]) => void;
};
function Round({ cards, pool, mode, prefs, complete }: Props) {
  const [deck] = useState(() =>
    mode === 0
      ? cards
      : mix(cards).slice(0, mode === 3 ? 4 : mode === 11 ? 10 : cards.length),
  );
  const [pos, step] = useState(0),
    [result, judge] = useState<boolean | null>(null),
    [miss, mark] = useState<Card[]>([]);
  const [left, tick] = useState(prefs.seconds),
    [show, reveal] = useState(false);
  const c = deck[pos];
  const kind =
    mode === 11
      ? [5, 10, 6, c.ar.replace(/[ً-ْـ ]/g, "").length > 1 ? 4 : 5, 10][pos % 5]
      : mode;
  const [sets] = useState(() =>
    deck.map((item) => {
      const source = mode === 1 ? pics : mode === 8 ? all : pool;
      const candidates = mix(
        source.filter((v) => v.id !== item.id && v.ar !== item.ar),
      );
      const selected = [item];
      for (const v of candidates) {
        if (selected.length >= prefs.n) break;
        if (
          !selected.some(
            (s) =>
              s.id === v.id ||
              s.ar === v.ar ||
              (mode === 8 && group(s) === group(v)) ||
              (mode === 1 && picture(s) === picture(v)),
          )
        )
          selected.push(v);
      }
      return mix(selected);
    }),
  );
  function group(v: Card) {
    return worlds.find((w) => w.cards.includes(v))?.name;
  }
  function picture(v: Card) {
    return v.cup || v.tile || v.icon || v.color || v.num;
  }
  useEffect(() => {
    if (kind !== 7 || result !== null) return;
    if (!left) {
      judge(false);
      return;
    }
    const id = setTimeout(() => tick(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, kind, result]);
  function next() {
    const errors = result === false ? [...miss, c] : miss;
    if (pos + 1 === deck.length) {
      complete(deck.length - errors.length, deck.length, errors, deck);
      return;
    }
    step(pos + 1);
    judge(null);
    mark(errors);
    tick(prefs.seconds);
    reveal(false);
  }
  if (mode === 3)
    return (
      <Memory cards={deck} finish={(n) => complete(n, deck.length, [], [])} />
    );
  return (
    <div
      key={pos}
      className="task"
      data-game={mode}
      data-stage={kind}
      data-revealed={show}
    >
      <progress max={deck.length} value={pos + 1} />
      <div>
        {pos + 1} / {deck.length}
      </div>
      {mode === 10 && (
        <div className="bridge">
          {deck.map((_, i) => (
            <i
              key={i}
              data-current={i === pos}
              className={i <= pos ? "on" : ""}
            >
              {i < pos ? "✓" : i + 1}
            </i>
          ))}
        </div>
      )}
      {result !== null ? (
        <div role="status" data-right={result}>
          <Art c={c} />
          <h2>
            {result
              ? "Masyaallah, tepat!"
              : left
                ? "Ayo pelajari lagi"
                : "Waktunya habis"}
          </h2>
          {arab(c)}
          <p>
            {c.id} {kind === 8 ? " · " + group(c) : ""}
          </p>
          <button className="primary" onClick={next}>
            {pos + 1 === deck.length ? "Lihat hasil" : "Lanjut →"}
          </button>
        </div>
      ) : kind === 0 ? (
        <>
          <Art c={c} />
          {arab(c)}
          {show ? (
            <>
              <h2>{c.id}</h2>
              <Listen c={c} voice={prefs.voice} />
              <button
                disabled={!pos}
                onClick={() => {
                  step(pos - 1);
                  reveal(false);
                }}
              >
                Kembali
              </button>
              <button className="primary" onClick={next}>
                Lanjut →
              </button>
            </>
          ) : (
            <button className="primary" onClick={() => reveal(true)}>
              Balik kartu
            </button>
          )}
        </>
      ) : kind === 9 ? (
        <Trace c={c} answer={judge} />
      ) : kind === 4 ? (
        <Spell c={c} answer={judge} />
      ) : (
        <>
          {kind === 7 && (
            <h2 className="clock" key={left}>
              {left} detik
            </h2>
          )}
          {kind === 2 ? (
            <Listen c={c} voice={prefs.voice} />
          ) : kind === 6 ? (
            <>
              {!show ? (
                <button className="chest" onClick={() => reveal(true)}>
                  Buka peti misteri
                </button>
              ) : (
                <p className="prize">Temukan arti kata di dalam peti</p>
              )}
              {show && arab(c)}
            </>
          ) : kind === 5 || kind === 10 ? (
            <>
              <p>
                {kind === 5 ? "Pecahkan balon" : "Pilih pijakan"} dengan tulisan
                yang tepat
              </p>
              <h2>{c.id}</h2>
            </>
          ) : (
            <>
              <p>
                {kind === 8
                  ? "Termasuk kelompok mana?"
                  : kind === 1
                    ? "Pilih gambar yang tepat"
                    : "Apa artinya?"}
              </p>
              {arab(c)}
              {kind === 8 && c.id}
            </>
          )}
          <div
            hidden={kind === 6 && !show}
            className={"grid answers mode" + kind}
          >
            {sets[pos].map((v) => (
              <button key={v.key} onClick={() => judge(v === c)}>
                {kind === 1 ? (
                  <Art c={v} />
                ) : kind === 8 ? (
                  group(v)
                ) : [2, 5, 10].includes(kind) ? (
                  arab(v)
                ) : kind === 6 ? (
                  <>
                    <img src="./star.webp" alt="" />
                    {v.id}
                  </>
                ) : (
                  v.id
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
type Run = {
  mode: number;
  cards: Card[];
  pool: Card[];
  key: string;
  title: string;
};
export default function Academy() {
  const [prefs, save] = useState<typeof start>(read);
  const [page, go] = useState("Beranda"),
    [w, world] = useState(0),
    [term, find] = useState(""),
    [part, select] = useState(0);
  const [run, play] = useState<Run | null>(null),
    [end, finish] = useState<{
      score: number;
      total: number;
      miss: Card[];
    } | null>(null);
  const [local, ok] = useState(true);
  useEffect(() => {
    try {
      localStorage.setItem(memoryKey, JSON.stringify(prefs));
    } catch {
      ok(false);
    }
  }, [prefs]);
  const stars = Object.values(prefs.stars).reduce((a, b) => a + b, 0);
  const due = all.filter((c) => prefs.due[c.key]?.[1] <= Date.now());
  const current = worlds[w];
  const parts = Array.from(
    { length: Math.ceil(current.cards.length / 5) },
    (_, i) => current.cards.slice(i * 5, i * 5 + 5),
  );
  function nav(p: string) {
    go(p);
    play(null);
    finish(null);
    window.scrollTo(0, 0);
  }
  function launch(
    mode: number,
    cards: Card[],
    key: string,
    title: string,
    pool = cards,
  ) {
    if (mode === 1) {
      pool = pics;
      cards = cards.filter(visible);
      if (!cards.length) {
        title = "Galeri gambar";
        cards = mix(pics).slice(0, 8);
        key = "gallery";
      }
    }
    if (mode === 9) {
      pool = letters;
      if (!cards.every((v) => letters.includes(v))) cards = letters.slice();
      title = "Hijaiyah";
    }
    if (mode === 8) pool = all;
    play({ mode, cards, key, title, pool });
    finish(null);
    window.scrollTo(0, 0);
  }
  function complete(score: number, total: number, miss: Card[], deck: Card[]) {
    if (!run) return;
    const rating =
      run.mode === 0
        ? 1
        : score === total
          ? 3
          : score / total >= 0.6
            ? 2
            : score
              ? 1
              : 0;
    const old = prefs.stars[run.key] || 0;
    const schedule = { ...prefs.due };
    for (const c of deck) {
      if (!all.includes(c)) continue;
      const prev = schedule[c.key];
      if (run.mode === 0 && prev) continue;
      if (!miss.includes(c) && prev?.[1] > Date.now()) continue;
      const rank =
        miss.includes(c) || run.mode === 0
          ? 0
          : Math.min(5, (prev?.[0] || 0) + 1);
      schedule[c.key] = [
        rank,
        Date.now() + [0, 1, 3, 7, 14, 30][rank] * 86400000,
      ];
    }
    save({
      ...prefs,
      due: schedule,
      xp: prefs.xp + score * 5,
      stars: { ...prefs.stars, [run.key]: Math.max(old, rating) },
    });
    finish({ score, total, miss });
  }
  const medal = (key: string) => "★".repeat(prefs.stars[key] || 0);
  const [h, unit] = useState(0);
  const lesson = lessons[h];
  const clean = (v: string) => v.toLowerCase().replace(/[ً-ْ]/g, "");
  const filtered = all.filter((c) =>
    clean(c.id + " " + c.ar).includes(clean(term)),
  );
  return (
    <div className="academy">
      <div className="scene" aria-hidden>
        <span>
          <img src="./cloud.webp" />
        </span>
        <span>
          <img src="./cloud.webp" />
        </span>
      </div>
      <header>
        <button className="logo" onClick={() => nav("Beranda")}>
          <img src="./apel.webp" alt="" />
          Lughati <em>Kids</em>
        </button>
        <button className="badge" onClick={() => nav("Progres")}>
          ★ {stars} · {prefs.xp} XP
        </button>
      </header>
      <main>
        {!local && <p>Perangkat ini tidak bisa menyimpan progres.</p>}
        {run ? (
          <section className="panel">
            <div className="row">
              <button onClick={() => nav(page)}>← Kembali</button>
              <small>{run.title}</small>
            </div>
            <h2>{games[run.mode]}</h2>
            {end ? (
              <>
                <img src="./star.webp" alt="" />
                <h2>
                  {run.mode === 0 ? "Kartu dipelajari" : "Hasil latihan"} ·{" "}
                  {end.score}/{end.total}
                </h2>
                {end.miss.length > 0 && (
                  <>
                    <p>Latih lagi — {end.miss.map((c) => c.id).join(", ")}</p>
                    <button
                      className="primary"
                      onClick={() =>
                        launch(
                          run.mode,
                          end.miss,
                          run.key + "-ulang",
                          run.title,
                          run.pool,
                        )
                      }
                    >
                      Ulangi yang belum tepat
                    </button>
                  </>
                )}
                <button onClick={() => finish(null)}>Main lagi</button>
                <button onClick={() => nav(page)}>Selesai</button>
              </>
            ) : (
              <Round {...run} prefs={prefs} complete={complete} />
            )}
          </section>
        ) : (
          <>
            <nav>
              {[
                "Beranda",
                "Mufradat",
                "Hijaiyah",
                "Permainan",
                "Kamus",
                "Progres",
              ].map((p) => (
                <button
                  key={p}
                  aria-pressed={page === p}
                  onClick={() => nav(p)}
                >
                  {p}
                </button>
              ))}
            </nav>
            {page === "Beranda" ? (
              <>
                <section className="hero">
                  <div className="intro">
                    <small>17 DUNIA • 520 KATA</small>
                    <h1>
                      Ayo belajar
                      <br />
                      <em>bahasa Arab!</em>
                    </h1>
                    <p>Pilih dunia pertamamu atau mulai dari huruf hijaiyah.</p>
                    <button className="primary" onClick={() => nav("Mufradat")}>
                      Jelajahi dunia →
                    </button>
                  </div>
                  <div className="pile">
                    {[
                      "anggur",
                      "pisang",
                      "pir",
                      "apel",
                      "jeruk",
                      "stroberi",
                    ].map((v) => (
                      <span key={v}>
                        <img src={"./" + v + ".webp"} alt="" />
                      </span>
                    ))}
                  </div>
                </section>
                <div className="grid">
                  <button onClick={() => nav("Hijaiyah")}>
                    ا ب ت　20 level hijaiyah
                  </button>
                  <button onClick={() => nav("Permainan")}>12 mini-game</button>
                  <button
                    onClick={() => {
                      location.hash = "buah";
                      location.reload();
                    }}
                  >
                    Kebun Buah · Pemula
                  </button>
                </div>
              </>
            ) : (
              <section className="wide">
                <h2>{page === "Dunia" ? current.name : page}</h2>
                {page === "Mufradat" ? (
                  <div className="grid">
                    {worlds.map(({ name, cards }, j) => (
                      <button
                        key={name}
                        onClick={() => {
                          world(j);
                          select(0);
                          nav("Dunia");
                        }}
                      >
                        {name}
                        <sub>
                          {cards.length} kata ·{" "}
                          {cards.filter((c) => prefs.due[c.key]).length}{" "}
                          dipelajari
                        </sub>
                      </button>
                    ))}
                  </div>
                ) : page === "Dunia" ? (
                  <>
                    <p>Pilih kelompok kata lalu pilih level.</p>
                    {parts.map((cs, j) => (
                      <button
                        key={j}
                        aria-pressed={part === j}
                        onClick={() => select(j)}
                      >
                        {j * 5 + 1}–{j * 5 + cs.length}
                      </button>
                    ))}
                    <p>{parts[part].map((c) => c.id).join(" · ")}</p>
                    <div className="grid">
                      {path.map((m, j) => {
                        const key = w + "-" + part + "-" + j;
                        const fallback = m === 1 && !parts[part].some(visible);
                        return (
                          <button
                            key={j}
                            onClick={() =>
                              launch(
                                fallback ? 10 : m,
                                j === 9 ? current.cards : parts[part],
                                key,
                                current.name,
                                current.cards,
                              )
                            }
                          >
                            {j + 1}. {fallback ? "Pasangkan arti" : games[m]}
                            <sub>{medal(key)}</sub>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : page === "Hijaiyah" ? (
                  <>
                    <div className="grid">
                      {lessons.map((l, j) => (
                        <button
                          key={j}
                          aria-pressed={h === j}
                          onClick={() => unit(j)}
                        >
                          {j + 1}. {l.name} {medal("h" + j)}
                        </button>
                      ))}
                    </div>
                    <h2>
                      {h + 1}. {lesson.name}
                    </h2>
                    <p>
                      {lesson.cards.length} kartu · geser untuk melihat semua
                    </p>
                    <div className="strip">
                      {lesson.cards.map((c) => (
                        <article key={c.key}>
                          {arab(c)}
                          {c.id}
                        </article>
                      ))}
                    </div>
                    <button
                      className="primary"
                      onClick={() =>
                        launch(
                          h === 8 ? 2 : h === 19 ? 11 : 10,
                          lesson.cards,
                          "h" + h,
                          lesson.name,
                        )
                      }
                    >
                      Latihan level {h + 1}
                    </button>
                    <button
                      onClick={() =>
                        launch(0, lesson.cards, "hc" + h, lesson.name)
                      }
                    >
                      Kartu belajar
                    </button>
                    <button
                      onClick={() => launch(9, letters, "trace", "Hijaiyah")}
                    >
                      Menulis
                    </button>
                  </>
                ) : page === "Permainan" ? (
                  <>
                    <label>
                      Dunia{" "}
                      <select
                        value={w}
                        onChange={(e) => {
                          world(+e.target.value);
                          select(0);
                        }}
                      >
                        {worlds.map((v, i) => (
                          <option key={i} value={i}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="grid">
                      {games.map((name, m) => (
                        <button
                          key={name}
                          onClick={() =>
                            launch(
                              m,
                              m === 1
                                ? mix(current.cards.filter(visible)).slice(0, 8)
                                : m === 8
                                  ? mix(all).slice(0, 8)
                                  : mix(current.cards).slice(0, 10),
                              "g" + w + "-" + m,
                              m === 8 ? "Semua dunia" : current.name,
                              current.cards,
                            )
                          }
                        >
                          {name}
                          <sub>
                            {m === 1
                              ? "Kartu bergambar"
                              : m === 2
                                ? "Bersama pendamping"
                                : m === 7
                                  ? prefs.seconds + " detik per soal"
                                  : m === 9
                                    ? "Papan tulis"
                                    : medal("g" + w + "-" + m)}
                          </sub>
                        </button>
                      ))}
                    </div>
                  </>
                ) : page === "Kamus" ? (
                  <>
                    <input
                      aria-label="Cari kata"
                      placeholder="Cari Arab atau Indonesia"
                      value={term}
                      onChange={(e) => find(e.target.value)}
                    />
                    <p>{filtered.length} kata</p>
                    <div className="grid">
                      {filtered.map((c) => (
                        <article key={c.key}>
                          <Art c={c} />
                          {arab(c)}
                          {c.id}
                        </article>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <h2>{Object.keys(prefs.due).length} / 520 kata</h2>
                    <p>
                      {stars} bintang · {prefs.xp} XP ·{" "}
                      {stars >= 50
                        ? "Bintang Ilmu"
                        : stars >= 10
                          ? "Penjelajah"
                          : stars
                            ? "Langkah Pertama"
                            : "Mulai berlatih"}
                    </p>
                    <button
                      disabled={!due.length}
                      onClick={() =>
                        launch(10, due.slice(0, 5), "review", "Ulangan", all)
                      }
                    >
                      Ulangi hari ini ({due.length})
                    </button>
                    <h2>Pengaturan</h2>
                    <label>
                      Pilihan jawaban{" "}
                      <select
                        value={prefs.n}
                        onChange={(e) => save({ ...prefs, n: +e.target.value })}
                      >
                        {[2, 3, 4].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Detik per soal Time Attack{" "}
                      <select
                        value={prefs.seconds}
                        onChange={(e) =>
                          save({ ...prefs, seconds: +e.target.value })
                        }
                      >
                        {[45, 30, 20, 15, 10].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Narator{" "}
                      <select
                        value={prefs.voice}
                        onChange={(e) =>
                          save({ ...prefs, voice: e.target.value })
                        }
                      >
                        <option>Ustadz</option>
                        <option>Ustadzah</option>
                      </select>
                    </label>
                    <p>
                      Jika rekaman belum tersedia, pendamping membacakan kartu.
                      Materi dalam tahap pemeriksaan. Progres disimpan di
                      perangkat ini.
                    </p>
                  </>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
