import Academy from "./Academy";
import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import "@fontsource/nunito/latin-900.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/noto-naskh-arabic/arabic-700.css";
import "./style.css";
import approved from "./approved.json";
const words = [
  ["apel", "تُفَّاحَة", "tuffāḥah"],
  ["pisang", "مَوْزَة", "mauzah"],
  ["jeruk", "بُرْتُقَالَة", "burtuqālah"],
  ["anggur", "عِنَب", "‘inab"],
  ["stroberi", "فَرَاوِلَة", "farāwilah"],
  ["semangka", "بِطِّيخ", "biṭṭīkh"],
  ["mangga", "مَانْجُو", "mānjū"],
  ["pir", "كُمَّثْرَى", "kummathrā"],
];
const ids = words.map((_, i) => i);
function shuffle(list: number[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function choices(i: number, n: number) {
  return shuffle([i, ...shuffle(ids.filter((j) => j !== i)).slice(0, n - 1)]);
}
const initial = {
  page: "study",
  card: 0,
  n: 2,
  voice: "Ustadz",
  queue: [] as number[],
  options: [] as number[],
  first: {} as Record<number, boolean>,
  picked: -1,
  best: 0,
};
const key = "lughati-fruit-v1";
function restore() {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || initial;
  } catch {
    return initial;
  }
}
const img = (name: string, alt = "") => (
  <img src={"./" + name + ".webp"} alt={alt} />
);
const nameOf = (i: number) => (i === 2 ? "jeruk manis" : words[i][0]);
let player: HTMLAudioElement | undefined;
function App() {
  const [s, set] = useState<typeof initial>(restore);
  const [home, show] = useState(true),
    [error, fail] = useState(false),
    [saved, save] = useState(true);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
      save(true);
    } catch {
      save(false);
    }
  }, [s]);
  function change(p: Partial<typeof initial>) {
    player?.pause();
    fail(false);
    set({ ...s, ...p });
  }
  const { page, card, queue, options, picked, first, n, voice, best } = s;
  const study = page === "study",
    done = page === "done",
    i = study ? card : (queue[0] ?? 0);
  const [fruit, arab, latin] = words[i],
    audio = voice + "/" + fruit + ".mp3";
  const wrong = ids.filter((j) => first[j] === false),
    score = Object.values(first).filter(Boolean).length,
    total = Object.keys(first).length;
  function quiz(list: number[]) {
    const q = shuffle(list);
    change({
      queue: q,
      first: {},
      picked: -1,
      options: choices(q[0], n),
      page: "quiz",
    });
  }
  function answer(j: number) {
    const ok = j === i;
    change({
      picked: j,
      first: i in first ? first : { ...first, [i]: ok },
      queue: ok ? queue : [...queue, i],
    });
  }
  function next() {
    const q = queue.slice(1);
    change(
      q.length
        ? { queue: q, picked: -1, options: choices(q[0], n) }
        : { page: "done", best: total === 8 ? Math.max(best, score) : best },
    );
  }
  const resume = card > 0 || page === "quiz";
  const restart = () => {
    change({ ...initial, n, voice, best });
    show(false);
  };
  return (
    <>
      <div className="scene" aria-hidden>
        {["cloud", "cloud", "tree", "tree", "flower", "flower"].map((v, j) => (
          <span key={j}>{img(v)}</span>
        ))}
      </div>
      <a href="./" style={{ display: "block", textAlign: "center" }}>
        ← Semua dunia
      </a>
      <header>
        <button
          className="logo"
          onClick={() => {
            player?.pause();
            show(true);
          }}
        >
          {img("apel")} Lughati <em>Kids</em>
        </button>
        <div className="badge">
          {img("star")} Terbaik {best}/8
        </div>
      </header>
      <main>
        {!saved && <p>Progres hanya berlaku selama halaman ini terbuka.</p>}
        {home ? (
          <section className="hero">
            <div className="intro">
              <small>BAHASA ARAB　•　LEVEL 1</small>
              <h1>Kebun Buah</h1>
              <p>Yuk, kenali 8 buah dalam bahasa Arab!</p>
              {resume ? (
                <p>
                  {study
                    ? "Kartu " + (card + 1) + " dari 8"
                    : "Kuis sedang berlangsung"}
                </p>
              ) : (
                <>
                  <b>Pilihan per soal</b>
                  <div className="switch">
                    {[2, 3].map((v) => (
                      <button
                        key={v}
                        aria-pressed={n === v}
                        onClick={() => change({ n: v })}
                      >
                        {v === 2 ? "2 · Pemula" : "3 · Siap"}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button
                className="primary"
                onClick={() => (done ? restart() : show(false))}
              >
                {resume ? "Lanjutkan" : done ? "Belajar lagi" : "Mulai belajar"}
                　→
              </button>
              {done && <button onClick={() => show(false)}>Lihat hasil</button>}
            </div>
            <div className="pile" aria-hidden>
              {[3, 1, 7, 0, 2, 4].map((j) => (
                <span key={j}>{img(words[j][0])}</span>
              ))}
            </div>
          </section>
        ) : (
          <section className="panel" key={page + i}>
            <div className="row">
              <button
                onClick={() => {
                  player?.pause();
                  show(true);
                }}
              >
                ← Beranda
              </button>
              <small>
                {study
                  ? "KELOMPOK " + (card < 4 ? "1" : "2") + " / 2"
                  : done
                    ? "HASIL"
                    : "KUIS BUAH"}
              </small>
            </div>
            {done ? (
              <>
                {img("star")}
                <h2>Masyaallah, selesai!</h2>
                <p>Benar di percobaan pertama</p>
                <h1>
                  {score} / {total}
                </h1>
                {wrong.length > 0 && (
                  <>
                    <p>Latih lagi — {wrong.map(nameOf).join(", ")}</p>
                    <button className="primary" onClick={() => quiz(wrong)}>
                      Ulangi yang belum tepat
                    </button>
                  </>
                )}
                <button onClick={() => quiz(ids)}>Kuis semua buah</button>
                <button onClick={restart}>Belajar dari awal</button>
              </>
            ) : (
              <>
                {study ? (
                  <>
                    <progress value={card + 1} max="8" />
                    <div>Kartu {card + 1} dari 8</div>
                    {img(fruit, nameOf(i))}
                  </>
                ) : (
                  <>
                    <p>
                      {queue.length - (picked >= 0 && picked !== i ? 1 : 0)}{" "}
                      soal tersisa
                    </p>
                    <h2>Pilih gambar yang sesuai</h2>
                  </>
                )}
                <div lang="ar" dir="rtl">
                  {arab}
                </div>
                {study && (
                  <>
                    <div>{latin}</div>
                    <h2 className="fruit">{nameOf(i)}</h2>
                  </>
                )}
                <div className="audio">
                  <select
                    aria-label="Narator"
                    value={voice}
                    onChange={(e) => change({ voice: e.target.value })}
                  >
                    <option>Ustadz</option>
                    <option>Ustadzah</option>
                  </select>
                  <button
                    disabled={!(approved as string[]).includes(audio)}
                    onClick={() => {
                      player?.pause();
                      player = new Audio("./audio/" + audio);
                      player
                        .play()
                        .then(() => fail(false))
                        .catch(() => fail(true));
                    }}
                  >
                    {error
                      ? "Coba lagi"
                      : (approved as string[]).includes(audio)
                        ? "▶ Dengarkan"
                        : "Audio belum tersedia"}
                  </button>
                </div>
                {study ? (
                  <div className="row">
                    <button
                      disabled={!card}
                      onClick={() => change({ card: card - 1 })}
                    >
                      ← Kembali
                    </button>
                    <button
                      className="primary"
                      onClick={() =>
                        card === 7 ? quiz(ids) : change({ card: card + 1 })
                      }
                    >
                      {card === 7
                        ? "Mulai kuis"
                        : card === 3
                          ? "Kelompok 2"
                          : "Berikutnya"}{" "}
                      →
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="choices">
                      {options.map((j) => (
                        <button
                          key={j}
                          disabled={picked >= 0}
                          className={
                            picked < 0
                              ? ""
                              : j === i
                                ? "good"
                                : picked === j
                                  ? "bad"
                                  : ""
                          }
                          onClick={() => answer(j)}
                        >
                          {img(words[j][0], nameOf(j))}
                        </button>
                      ))}
                    </div>
                    <div role="status">
                      {picked >= 0 && (
                        <>
                          <p>
                            {picked === i ? "Tepat!" : "Kita ulangi nanti."} Ini{" "}
                            {nameOf(i)}.
                          </p>
                          <button className="primary" onClick={next}>
                            {queue.length === 1 ? "Lihat hasil" : "Lanjut →"}
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  location.hash === "#buah" ? <App /> : <Academy />,
);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
