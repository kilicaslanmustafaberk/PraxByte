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
import { Code, ExerciseCard } from "./Exercises";
import { LESSONS } from "./index";
import type { Lesson } from "./types";
import "./lessons.css";

const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };
const NONE: LessonProgress = { completed: false, review: false };
const hex = (n: number) => `${n.toString(16).toUpperCase().padStart(4, "0")}h`;

/** Eğitimler (0.6C.5). Ders içeriği uygulamayla gelir; ağ gerekmez. */
export default function Lessons(props: {
  onNavigate: (screen: Screen) => void;
}) {
  const profile = useProfileState();
  const session = profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION);
  const [open, setOpen] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewItem[] | null>(null);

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
    void Promise.all(LESSONS.map((l) => getProgress(session, l.id)))
      .then((list) =>
        setProgress(
          Object.fromEntries(LESSONS.map((l, i) => [l.id, list[i] ?? NONE])),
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
          <LessonView
            lesson={open}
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

function Catalog(props: {
  progress: Record<string, LessonProgress>;
  onOpen: (l: Lesson) => void;
}) {
  const courses = [...new Set(LESSONS.map((l) => l.course.title))];
  return (
    <div className="pb-lesson-page">
      <h1>Eğitimler</h1>
      {courses.map((c) => (
        <section key={c} aria-label={c}>
          <h2>{c}</h2>
          <ul className="pb-lesson-list">
            {LESSONS.filter((l) => l.course.title === c).map((l, i) => (
              <li key={l.id}>
                <button
                  type="button"
                  className="pb-lesson-card"
                  onClick={() => props.onOpen(l)}
                >
                  <span className="pb-lesson-num">Ders {i + 1}</span>
                  <strong>{l.title}</strong>
                  <span className="pb-lesson-summary">{l.summary}</span>
                  <Badges p={props.progress[l.id] ?? NONE} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function LessonView(props: {
  lesson: Lesson;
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
  const { lesson: l, progress: p } = props;
  const pending = (props.review ?? []).filter((r) =>
    l.exercises.some((g) => g.id === r.exerciseId && g.version === r.generator),
  );
  return (
    <article className="pb-lesson-page" aria-labelledby="pb-lesson-title">
      <p className="pb-lesson-num">{l.course.title} · Ders 1</p>
      <h1 id="pb-lesson-title">{l.title}</h1>
      {l.intro.map((s) => (
        <section key={s.heading} className="pb-lesson-section">
          <h2>{s.heading}</h2>
          {s.paragraphs.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </section>
      ))}
      <details className="pb-lesson-details">
        <summary>Ayrıntılar</summary>
        {l.details.map((s) => (
          <section key={s.heading}>
            <h3>{s.heading}</h3>
            {s.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </section>
        ))}
      </details>
      <Demo lesson={l} />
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
      <section className="pb-lesson-sources" aria-label="Kaynaklar">
        <h2>Kaynaklar</h2>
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
          Açıklamalar bu belgeye dayanarak özgün Türkçe yazıldı. Bağlantı
          çevrimdışı kullanımda açılmaz; yalnız bilgi içindir.
        </p>
      </section>
    </article>
  );
}

function Demo({ lesson }: { lesson: Lesson }) {
  const d = lesson.demo;
  const [i, setI] = useState(0);
  const step = d.steps[i];
  if (!step) return null;
  const before = d.steps[Math.max(0, i - 1)]?.values ?? step.values;
  return (
    <section className="pb-demo" aria-labelledby="pb-demo-title">
      <h2 id="pb-demo-title">Adım gösterimi</h2>
      <p className="pb-demo-note">
        Hazır örnek: değerler ders için önceden hazırlandı, kod çalıştırılmıyor.
      </p>
      <p className="pb-demo-note">{d.assumption}</p>
      <div className="pb-demo-grid">
        <Code lines={d.code} active={step.line} />
        <table className="pb-demo-regs">
          <caption>{`Adım ${i} / ${d.steps.length - 1}`}</caption>
          <thead>
            <tr>
              <th scope="col">Yazmaç</th>
              <th scope="col">Önce</th>
              <th scope="col">Sonra</th>
            </tr>
          </thead>
          <tbody>
            {d.registers.map((r) => {
              const a = before[r] ?? 0;
              const b = step.values[r] ?? 0;
              const changed = i > 0 && a !== b;
              return (
                <tr key={r} data-changed={changed || undefined}>
                  <th scope="row">{r}</th>
                  <td>{i === 0 ? "–" : `${a} (${hex(a)})`}</td>
                  <td>{`${b} (${hex(b)})${changed ? " · değişti" : ""}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p role="status" className="pb-demo-text">
        {step.text}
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
          disabled={i === d.steps.length - 1}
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
