import { useEffect, useState } from "react";
import { IN_TAURI } from "../app/platform";
import { type Screen, Shell } from "../app/Shell";
import type { SessionKey } from "../profile/api";
import { useProfileState } from "../profile/store";
import {
  getProgress,
  type LessonProgress,
  listReview,
  markProgress,
  markReview,
  type ReviewItem,
} from "./api";
import { CATALOG, type LessonMeta } from "./catalog";
import { Code, ExerciseCard, formatValue } from "./Exercises";
import type { LessonContent } from "./types";
import { demoSteps, keyLabel } from "./types";
import "./lessons.css";

const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };
const NONE: LessonProgress = { completed: false, review: false };

/** Eğitimler. Katalog küçüktür; ders içeriği yalnız açılınca, modül parçası olarak yüklenir. */
export default function Lessons(props: {
  onNavigate: (screen: Screen) => void;
}) {
  const profile = useProfileState();
  const session = profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION);
  const [open, setOpen] = useState<LessonMeta | null>(null);
  const [content, setContent] = useState<LessonContent | null>(null);
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewItem[] | null>(null);

  useEffect(() => {
    setContent(null);
    if (!open) return;
    let live = true;
    open
      .load()
      .then((c) => live && setContent(c))
      .catch(() => live && setError("Ders içeriği yüklenemedi."));
    return () => {
      live = false;
    };
  }, [open]);

  // Ders açılınca, bu profilde bekleyen yanlış örnekler okunur.
  useEffect(() => {
    if (!open) return setReview(null);
    if (!session) return setReview([]);
    listReview(session, open.id)
      .then(setReview)
      .catch(() => {
        setReview([]);
        setError("Tekrar bekleyen örnekler okunamadı.");
      });
  }, [open, session]);

  useEffect(() => {
    if (!session) return;
    void Promise.all(CATALOG.map((l) => getProgress(session, l.id)))
      .then((list) =>
        setProgress(
          Object.fromEntries(CATALOG.map((l, i) => [l.id, list[i] ?? NONE])),
        ),
      )
      .catch(() => setError("Ders ilerlemesi okunamadı."));
  }, [session]);

  const mark = (id: string, change: Partial<LessonProgress>) => {
    if (!session) return;
    const next = { ...(progress[id] ?? NONE), ...change };
    markProgress(session, id, next)
      .then((p) => {
        setProgress((all) => ({ ...all, [id]: p }));
        setError(null);
      })
      .catch(() => setError("İşaret kaydedilemedi. Yeniden dene."));
  };

  return (
    <Shell
      screen="lessons"
      trail={
        open ? ["Eğitimler", open.course.title, open.title] : ["Eğitimler"]
      }
      unsavedFiles={() => []}
      onBack={() => (open ? setOpen(null) : props.onNavigate("home"))}
      backLabel={open ? "Geri: ders listesi" : "Geri: ana sayfa"}
      onNavigate={props.onNavigate}
      status={
        <span>
          {session
            ? "Ders içeriği çevrimdışı. İşaretler bu profilde saklanır."
            : "Profilsiz kullanımda ilerleme işaretleri saklanmaz."}
        </span>
      }
    >
      <div className="pb-lessons">
        {error && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {error}
          </p>
        )}
        {open ? (
          content ? (
            <LessonView
              meta={open}
              lesson={content}
              progress={progress[open.id] ?? NONE}
              canMark={!!session}
              onMark={(c) => mark(open.id, c)}
              review={review}
              onReview={(exerciseId, seed, generator) => {
                if (!session) return;
                markReview(session, open.id, exerciseId, seed, generator).catch(
                  () => setError("Yanlış örnek kaydedilemedi."),
                );
              }}
            />
          ) : (
            <p className="pb-lesson-summary">Ders yükleniyor…</p>
          )
        ) : (
          <Catalog progress={progress} onOpen={setOpen} />
        )}
      </div>
    </Shell>
  );
}

function Badges({ p }: { p: LessonProgress }) {
  return (
    <span className="pb-lesson-badges">
      {p.completed && (
        <span className="pb-badge pb-badge-done">Tamamlandı</span>
      )}
      {p.review && <span className="pb-badge">Tekrar çalışılacak</span>}
    </span>
  );
}

const lessonNumber = (m: LessonMeta) =>
  CATALOG.filter((l) => l.course.id === m.course.id).indexOf(m) + 1;

function Catalog(props: {
  progress: Record<string, LessonProgress>;
  onOpen: (l: LessonMeta) => void;
}) {
  const courses = [...new Set(CATALOG.map((l) => l.course.title))];
  return (
    <div className="pb-lesson-page">
      <h1>Eğitimler</h1>
      <p className="pb-lesson-summary">
        Önerilen sıra yukarıdan aşağıyadır; istediğin derse doğrudan
        geçebilirsin.
      </p>
      {courses.map((c) => {
        const list = CATALOG.filter((l) => l.course.title === c);
        const levels = [...new Set(list.map((l) => l.level))];
        return (
          <section key={c} aria-label={c}>
            <h2>{c}</h2>
            {levels.map((lv) => {
              const mods = [
                ...new Set(
                  list
                    .filter((l) => l.level === lv)
                    .map((l) => `${l.module.code} · ${l.module.title}`),
                ),
              ];
              return (
                <section key={lv} aria-label={`${c} ${lv}`}>
                  <h3 className="pb-lesson-level">{`${lv} seviye`}</h3>
                  {mods.map((m) => (
                    <details key={m} className="pb-lesson-module" open>
                      <summary>{m}</summary>
                      <ul className="pb-lesson-list">
                        {list
                          .filter(
                            (l) => `${l.module.code} · ${l.module.title}` === m,
                          )
                          .map((l) => (
                            <li key={l.id}>
                              <button
                                type="button"
                                className="pb-lesson-card"
                                onClick={() => props.onOpen(l)}
                              >
                                <span className="pb-lesson-num">{`Ders ${lessonNumber(l)}`}</span>
                                <strong>{l.title}</strong>
                                <span className="pb-lesson-summary">
                                  {l.summary}
                                </span>
                                <Badges p={props.progress[l.id] ?? NONE} />
                              </button>
                            </li>
                          ))}
                      </ul>
                    </details>
                  ))}
                </section>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

function SectionView({
  s,
  level = 2,
}: {
  s: LessonContent["intro"][number];
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <section className="pb-lesson-section">
      <H>{s.heading}</H>
      {s.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {s.code && <Code lines={s.code} />}
      {s.table && (
        <table className="pb-lesson-table">
          <thead>
            <tr>
              {s.table.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.table.rows.map((row) => (
              <tr key={row.join("|")}>
                {row.map((c, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabit
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function LessonView(props: {
  meta: LessonMeta;
  lesson: LessonContent;
  progress: LessonProgress;
  canMark: boolean;
  onMark: (c: Partial<LessonProgress>) => void;
  review: ReviewItem[] | null;
  onReview: (
    exerciseId: string,
    seed: number | null,
    generator: number,
  ) => void;
}) {
  const { lesson: l, meta: m, progress: p } = props;
  const pending = (props.review ?? []).filter((r) =>
    l.exercises.some((g) => g.id === r.exerciseId && g.version === r.generator),
  );
  return (
    <article className="pb-lesson-page" aria-labelledby="pb-lesson-title">
      <p className="pb-lesson-num">{`${m.course.title} · ${m.module.code} ${m.module.title} · Ders ${lessonNumber(m)}`}</p>
      <h1 id="pb-lesson-title">{m.title}</h1>
      <section className="pb-lesson-why" aria-label="Neden ve nerede">
        <p>{`Neden öğreniyoruz? ${l.why}`}</p>
        <p>{`Nerede kullanılır? ${l.use}`}</p>
      </section>
      {l.intro.map((s) => (
        <SectionView key={s.heading} s={s} />
      ))}
      {l.demo && <Demo lesson={l} />}
      {l.terms.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Terimler</summary>
          <dl className="pb-lesson-terms">
            {l.terms.map((t) => (
              <div key={t.tr}>
                <dt>{`${t.tr} (${t.en})`}</dt>
                <dd>{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {l.mistakes.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Sık yapılan hatalar</summary>
          {l.mistakes.map((x) => (
            <section key={x.mistake} className="pb-lesson-mistake">
              <h3>{x.mistake}</h3>
              <p>{`Neden olur? ${x.why}`}</p>
              <p>{`Nasıl düzeltilir? ${x.fix}`}</p>
            </section>
          ))}
        </details>
      )}
      {l.realWorld.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Gerçek hayatta</summary>
          {l.realWorld.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </details>
      )}
      {l.details.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Ayrıntılar</summary>
          {l.details.map((s) => (
            <SectionView key={s.heading} s={s} level={3} />
          ))}
        </details>
      )}
      <h2>Uygulamalar</h2>
      {pending.length > 0 && (
        <p className="pb-ex-review" role="note">
          {`Tekrar bekleyen örnek: ${pending.length}. Yanlış yanıtladığın örnekler aşağıda yeniden açıldı.`}
        </p>
      )}
      {props.review === null ? (
        <p className="pb-lesson-summary">Uygulamalar hazırlanıyor…</p>
      ) : (
        l.exercises.map((g) => {
          const saved = pending.find((r) => r.exerciseId === g.id);
          return (
            <ExerciseCard
              key={g.id}
              gen={g}
              initialSeed={saved?.seed ?? 0}
              fromReview={!!saved}
              onReview={(seed) => props.onReview(g.id, seed, g.version)}
            />
          );
        })
      )}
      <section className="pb-lesson-marks" aria-label="Ders işaretleri">
        <button
          type="button"
          className="pb-button"
          aria-pressed={p.completed}
          disabled={!props.canMark}
          onClick={() => props.onMark({ completed: !p.completed })}
        >
          {p.completed ? "✓ Tamamladım" : "Tamamladım"}
        </button>
        <button
          type="button"
          className="pb-button"
          aria-pressed={p.review}
          disabled={!props.canMark}
          onClick={() => props.onMark({ review: !p.review })}
        >
          {p.review ? "✓ Tekrar çalışacağım" : "Tekrar çalışacağım"}
        </button>
      </section>
      <details className="pb-lesson-sources">
        <summary>Kaynaklar</summary>
        <ul>
          {l.sources.map((s) => (
            <li key={s.where}>
              <strong>{s.title}</strong>. {s.where}
              <br />
              <span className="pb-lesson-url">{s.url}</span>
            </li>
          ))}
        </ul>
        <p className="pb-lesson-summary">
          Açıklamalar bu belgelere dayanarak özgün Türkçe yazıldı. Bağlantılar
          çevrimdışı kullanımda açılmaz; yalnız bilgi içindir.
        </p>
      </details>
    </article>
  );
}

function Demo({ lesson }: { lesson: LessonContent }) {
  const d = lesson.demo;
  const [i, setI] = useState(0);
  if (!d) return null;
  const { steps } = demoSteps(d);
  const step = steps[i];
  if (!step) return null;
  const before = steps[Math.max(0, i - 1)]?.values ?? step.values;
  return (
    <section className="pb-demo" aria-labelledby="pb-demo-title">
      <h2 id="pb-demo-title">Adım gösterimi</h2>
      <p className="pb-demo-note">
        Hazır örnek: kod ve değerler ders için önceden belirlendi. Bu ekran kod
        çalıştırmaz; satırları senin yerine izler.
      </p>
      <p className="pb-demo-note">{d.assumption}</p>
      <div className="pb-demo-grid">
        <Code lines={d.code} active={step.line} />
        <table className="pb-demo-regs">
          <caption>{`Adım ${i} / ${steps.length - 1}`}</caption>
          <thead>
            <tr>
              <th scope="col">Ad</th>
              <th scope="col">Önce</th>
              <th scope="col">Sonra</th>
            </tr>
          </thead>
          <tbody>
            {d.show.map((k, n) => {
              const a = before[n] ?? null;
              const b = step.values[n] ?? null;
              const changed = i > 0 && a !== b;
              return (
                <tr key={k} data-changed={changed || undefined}>
                  <th scope="row">{keyLabel(k)}</th>
                  <td>{i === 0 ? "–" : formatValue(k, a, d.format)}</td>
                  <td>{`${formatValue(k, b, d.format)}${changed ? " · değişti" : ""}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p role="status" className="pb-demo-text">
        {d.notes[i] ?? ""}
      </p>
      <div className="pb-ex-actions">
        <button
          type="button"
          className="pb-button"
          disabled={i === 0}
          onClick={() => setI(i - 1)}
        >
          Önceki adım
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={i === steps.length - 1}
          onClick={() => setI(i + 1)}
        >
          Sonraki adım
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={i === 0}
          onClick={() => setI(0)}
        >
          Baştan
        </button>
      </div>
    </section>
  );
}
