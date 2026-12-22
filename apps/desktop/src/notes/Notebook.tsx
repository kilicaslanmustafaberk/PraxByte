import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { exitApp } from "../app/platform";
import { Shell } from "../app/Shell";
import {
  flushSettings,
  updateSettings,
  useSettings,
} from "../app/settingsStore";
import { CATALOG } from "../lessons/catalog";
import type { SessionKey } from "../profile/api";
import { leaveProfile, useProfileState } from "../profile/store";
import { createAutosave, type SaveStatus } from "../prototype/autosave";
import { DraftDialog, type LeaveKind } from "../prototype/DraftDialog";
import { Splitter } from "../prototype/Splitter";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import {
  createNote,
  emptyTrash,
  IN_TAURI,
  listNotes,
  type Note,
  type NoteSummary,
  noteAction,
  openNote,
  saveNote,
} from "./api";
import "./notes.css";

const UNTITLED = "Başlıksız not";
const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };
const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
});
const when = (iso: string) => dateFmt.format(new Date(iso));

interface Props {
  onHome: () => void;
  onOpenEditor: () => void;
  onOpenLessons: () => void;
  onOpenLab: (s: "lab" | "labs") => void;
  /** Ders notundan derse geçiş (0.8.10A). */
  onDers: (lessonId: string) => void;
}

/** Not defteri (0.6C.4). Profil yoksa kalıcı kayıt yapılmaz ve bu açıkça söylenir. */
export default function Notebook(props: Props) {
  const profile = useProfileState();
  const session = profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION);
  if (!session)
    return (
      <Shell
        screen="notes"
        trail={["Not defterim"]}
        unsavedFiles={() => []}
        onBack={props.onHome}
        onNavigate={(s) => {
          if (s === "home") props.onHome();
          if (s === "editor") props.onOpenEditor();
          if (s === "lessons") props.onOpenLessons();
          if (s === "lab" || s === "labs") props.onOpenLab(s);
        }}
      >
        <div className="pb-notes-empty">
          <h1>Not defterim</h1>
          <p>
            Profilsiz kullanımda notlar kalıcı olarak kaydedilmez. Not defterini
            kullanmak için bir profille giriş yap.
          </p>
        </div>
      </Shell>
    );
  return <Workspace {...props} session={session} />;
}

interface Current {
  id: string;
  revision: number;
  title: string;
  body: string;
  savedTitle: string;
  savedBody: string;
}
type Mode = "notes" | "trash";
type Confirm = { kind: "purge"; note: NoteSummary } | { kind: "empty" } | null;
interface Problem {
  run: () => Promise<void>;
  leave?: LeaveKind;
}

function Workspace({
  session,
  onHome,
  onOpenEditor,
  onOpenLessons,
  onOpenLab,
  onDers,
}: Props & { session: SessionKey }) {
  const { settings } = useSettings();
  const [mode, setMode] = useGecmisState<Mode>("not-liste", "notes");
  const [query, setQuery] = useGecmisState("not-arama", "");
  const [yalnizDers, setYalnizDers] = useGecmisState("not-ders", false);
  const [items, setItems] = useState<NoteSummary[] | null>(null);
  const [selected, setSelected] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<SaveStatus | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [error, setError] = useState<string | null>(null);
  const cur = useRef<Current | null>(null);
  const busy = useRef(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const [focusTitle, setFocusTitle] = useState(false);
  // Yeni not çizildikten sonra başlık alanı odak alır.
  useEffect(() => {
    if (focusTitle && selected) {
      titleInput.current?.focus();
      setFocusTitle(false);
    }
  }, [focusTitle, selected]);

  // Tek yazıcı: kayıt yalnız değişiklik varsa yapılır; yanıt eski nota aitse yok sayılır.
  const autosave = useMemo(
    () =>
      createAutosave(
        async () => {
          const c = cur.current;
          if (!c) return;
          const t = c.title;
          const b = c.body;
          if (t === c.savedTitle && b === c.savedBody) return;
          const r = await saveNote(session, c.id, c.revision, t, b);
          c.revision = r.revision;
          c.savedTitle = t;
          c.savedBody = b;
          // Liste yazarken yeniden sıralanmaz; yalnız bu satırın adı ve tarihi güncellenir.
          setItems(
            (list) =>
              list?.map((n) =>
                n.id === c.id ? { ...n, title: t, updatedAt: r.updatedAt } : n,
              ) ?? list,
          );
        },
        setStatus,
        () => undefined,
      ),
    [session],
  );
  useEffect(() => () => autosave.dispose(), [autosave]);

  const load = useCallback((n: Note | null) => {
    cur.current =
      n && !n.deletedAt
        ? {
            id: n.id,
            revision: n.revision,
            title: n.title,
            body: n.body,
            savedTitle: n.title,
            savedBody: n.body,
          }
        : null;
    setSelected(n);
    setTitle(n?.title ?? "");
    setBody(n?.body ?? "");
    setStatus(null);
  }, []);

  /** Önce bekleyen kayıt yazılır; başarısızsa işlem yapılmaz ve seçenekler sunulur. */
  const transition = useCallback(
    async (run: () => Promise<void>, leave?: LeaveKind) => {
      if (busy.current) return;
      busy.current = true;
      try {
        try {
          await autosave.flush();
        } catch {
          setProblem({ run, leave });
          return;
        }
        setError(null);
        await run();
      } catch {
        setError("İşlem tamamlanamadı. Yeniden dene.");
      } finally {
        busy.current = false;
      }
    },
    [autosave],
  );

  const refresh = useCallback(
    async (m: Mode, q: string) => {
      const list = await listNotes(session, m === "trash", q);
      setItems(list.notes);
      return list;
    },
    [session],
  );

  // İlk açılış: son açık not (yoksa en yenisi) açılır. Geri dönüldüyse arama da sürer.
  const ilk = useRef({ mode, query });
  useEffect(() => {
    void (async () => {
      try {
        const list = await refresh(ilk.current.mode, ilk.current.query);
        const id =
          list.notes.find((n) => n.id === list.lastNote)?.id ??
          list.notes[0]?.id;
        load(id ? await openNote(session, id) : null);
      } catch {
        setError("Notlar okunamadı.");
        setItems([]);
      }
    })();
  }, [refresh, load, session]);

  // Arama her tuşta değil, yazmaya 250 ms ara verilince çalışır.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => {
      refresh(mode, query).catch(() => setError("Arama yapılamadı."));
    }, 250);
    return () => window.clearTimeout(t);
  }, [mode, query, refresh]);

  // Ctrl+S yalnız bu ekranda ve yalnız açık notu kaydeder.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === "KeyS") {
        e.preventDefault();
        void autosave.flush().catch(() => undefined);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [autosave]);

  const open = (n: NoteSummary) => {
    if (n.id === selected?.id) return;
    void transition(async () => load(await openNote(session, n.id)));
  };
  const create = () =>
    void transition(async () => {
      const n = await createNote(session);
      setQuery("");
      setYalnizDers(false);
      setMode("notes");
      await refresh("notes", "");
      load(n);
      setFocusTitle(true);
    });
  const moveToTrash = () => {
    const id = selected?.id;
    if (!id) return;
    void transition(async () => {
      await noteAction(session, id, "trash");
      cur.current = null;
      const list = await refresh(mode, query);
      const next = list.notes[0];
      load(next ? await openNote(session, next.id) : null);
    });
  };
  const switchMode = (m: Mode) =>
    void transition(async () => {
      setMode(m);
      setQuery("");
      const list = await refresh(m, "");
      const next = list.notes[0];
      load(next ? await openNote(session, next.id) : null);
    });
  const restore = (n: NoteSummary) =>
    void transition(async () => {
      await noteAction(session, n.id, "restore");
      const list = await refresh("trash", query);
      const next = list.notes[0];
      load(next ? await openNote(session, next.id) : null);
    });
  const runConfirm = async () => {
    const c = confirm;
    setConfirm(null);
    if (!c) return;
    try {
      if (c.kind === "purge") await noteAction(session, c.note.id, "purge");
      else await emptyTrash(session);
      const list = await refresh("trash", query);
      const next = list.notes[0];
      load(next ? await openNote(session, next.id) : null);
    } catch {
      setError("Kalıcı silme tamamlanamadı.");
    }
  };

  const finish = async (kind: LeaveKind) => {
    if (kind === "exit") {
      await flushSettings();
      await exitApp();
    } else await leaveProfile();
  };

  const edit = (t: string, b: string) => {
    const c = cur.current;
    if (!c) return;
    c.title = t;
    c.body = b;
    autosave.change();
  };

  const trash = mode === "trash";
  const empty = items !== null && items.length === 0;
  const gorunen = yalnizDers ? items?.filter((n) => n.lessonId) : items;
  const dersAdi = (id: string | null | undefined) =>
    CATALOG.find((l) => l.id === id)?.title;
  const seciliDers = dersAdi(selected?.lessonId);
  const listWidth = settings.notebook.listWidth;
  const label = selected ? selected.title || UNTITLED : "";

  return (
    <Shell
      screen="notes"
      trail={["Not defterim", ...(trash ? ["Çöp kutusu"] : [])]}
      unsavedFiles={() => []}
      onLeave={(kind) => void transition(() => finish(kind), kind)}
      onGecis={(run) => void transition(run)}
      onBack={() => void transition(async () => onHome())}
      onNavigate={(s) => {
        if (s === "home") void transition(async () => onHome());
        if (s === "editor") void transition(async () => onOpenEditor());
        if (s === "lessons") void transition(async () => onOpenLessons());
        if (s === "lab" || s === "labs")
          void transition(async () => onOpenLab(s));
      }}
      status={
        <span className="pb-notes-status">
          {status === "Kaydedilemedi" ? (
            <>
              <span role="status" className="pb-notes-failed">
                Kaydedilemedi. Notun ekranda duruyor.
              </span>
              <button
                type="button"
                className="pb-link-button"
                onClick={() => void autosave.flush().catch(() => undefined)}
              >
                Yeniden dene
              </button>
            </>
          ) : (
            <span role="status">{status ?? ""}</span>
          )}
          <span className="pb-notes-privacy">
            Notlar bu profilde, bu bilgisayarda saklanır; şifreli değildir.
          </span>
        </span>
      }
    >
      <div
        className="pb-notes"
        style={{ "--pb-note-list": `${listWidth}px` } as React.CSSProperties}
      >
        <aside id="pb-note-list" className="pb-note-side" aria-label="Notlarım">
          <div className="pb-note-side-head">
            <h2>{trash ? "Çöp kutusu" : "Notlarım"}</h2>
            {trash ? (
              <button
                type="button"
                className="pb-button pb-button-danger"
                disabled={empty}
                onClick={() => setConfirm({ kind: "empty" })}
              >
                Boşalt
              </button>
            ) : (
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={create}
              >
                <Icon name="plus" size={16} />
                Yeni not
              </button>
            )}
          </div>
          <label className="pb-note-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              placeholder={trash ? "Çöpte ara" : "Notlarda ara"}
              aria-label={trash ? "Çöp kutusunda ara" : "Notlarda ara"}
              value={query}
              maxLength={200}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="pb-note-ders-filtre">
            <input
              type="checkbox"
              checked={yalnizDers}
              onChange={(e) => setYalnizDers(e.target.checked)}
            />
            Yalnız ders notları
          </label>
          {yalnizDers && !empty && gorunen?.length === 0 && (
            <p className="pb-note-hint">
              Burada ders notu yok. Bir dersi açıp “Ders notum” bölümüne
              yazabilirsin.
            </p>
          )}
          {query && empty && <p className="pb-note-hint">Sonuç bulunamadı.</p>}
          {selected &&
            gorunen &&
            !gorunen.some((n) => n.id === selected.id) && (
              <p className="pb-note-outside" role="status">
                Açık not bu listede görünmüyor:{" "}
                <strong>{title || UNTITLED}</strong>. Düzenlemeye devam
                edebilirsin; kayıt sürer.
              </p>
            )}
          <ul className="pb-note-items">
            {gorunen?.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  className="pb-note-item"
                  aria-current={selected?.id === n.id ? "true" : undefined}
                  onClick={() => open(n)}
                >
                  <span className="pb-note-item-title">
                    {n.title || UNTITLED}
                  </span>
                  {dersAdi(n.lessonId) && (
                    <small>{`Ders: ${dersAdi(n.lessonId)}`}</small>
                  )}
                  <small>
                    {when(trash && n.deletedAt ? n.deletedAt : n.updatedAt)}
                  </small>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="pb-note-trash-link"
            onClick={() => switchMode(trash ? "notes" : "trash")}
          >
            <Icon name={trash ? "back" : "trash"} size={16} />
            {trash ? "Notlarıma dön" : "Çöp kutusu"}
          </button>
        </aside>
        <Splitter
          orientation="vertical"
          label="Not listesi genişliği"
          controls="pb-note-list"
          value={listWidth}
          min={200}
          max={560}
          panelSide="before"
          onChange={(v) =>
            updateSettings((s) => ({
              ...s,
              notebook: {
                ...s.notebook,
                listWidth: Math.round(Math.min(560, Math.max(200, v))),
              },
            }))
          }
        />
        <section className="pb-note-main" aria-label="Not">
          {error && (
            <p className="pb-notice pb-notice-warn" role="alert">
              {error}
            </p>
          )}
          {!selected && empty && !trash && !query ? (
            <div className="pb-notes-empty">
              <h1>Henüz notun yok</h1>
              <p>
                Ders sırasında aklına gelenleri buraya yazabilirsin. Notlar
                yalnız bu profilde saklanır.
              </p>
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={create}
              >
                İlk notunu oluştur
              </button>
            </div>
          ) : selected?.deletedAt ? (
            <>
              <div className="pb-note-head">
                <h1 className="pb-note-readonly-title">{label}</h1>
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => restore(selected)}
                >
                  Geri yükle
                </button>
                <button
                  type="button"
                  className="pb-button pb-button-danger"
                  onClick={() => setConfirm({ kind: "purge", note: selected })}
                >
                  Kalıcı sil
                </button>
              </div>
              <textarea
                className="pb-note-body"
                aria-label="Not içeriği (çöp kutusunda, salt okunur)"
                value={body}
                readOnly
              />
            </>
          ) : selected ? (
            <>
              <div className="pb-note-head">
                <input
                  ref={titleInput}
                  className="pb-note-title"
                  aria-label="Not başlığı"
                  placeholder={UNTITLED}
                  maxLength={200}
                  value={title}
                  onChange={(e) => {
                    const t = e.target.value.replace(/[\r\n\t]/g, " ");
                    setTitle(t);
                    edit(t, body);
                  }}
                />
                {seciliDers && (
                  <button
                    type="button"
                    className="pb-button"
                    title={`Ders: ${seciliDers}`}
                    onClick={() => {
                      const id = selected.lessonId;
                      if (id) void transition(async () => onDers(id));
                    }}
                  >
                    Derse git
                  </button>
                )}
                <button
                  type="button"
                  className="pb-icon-button"
                  aria-label="Notu çöp kutusuna taşı"
                  title="Notu çöp kutusuna taşı"
                  onClick={moveToTrash}
                >
                  <Icon name="trash" size={18} />
                </button>
              </div>
              <p className="pb-note-meta">
                Son düzenleme:{" "}
                {when(
                  items?.find((n) => n.id === selected.id)?.updatedAt ??
                    selected.updatedAt,
                )}
              </p>
              <textarea
                className="pb-note-body"
                aria-label="Not içeriği"
                placeholder="Yazmaya başla…"
                spellCheck={false}
                maxLength={500000}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  edit(title, e.target.value);
                }}
              />
            </>
          ) : (
            <p className="pb-note-hint">
              {trash ? "Çöp kutusu boş." : "Soldan bir not seç."}
            </p>
          )}
        </section>
      </div>
      {problem && (
        <DraftDialog
          noun="not"
          file={title || UNTITLED}
          lostFiles={[title || UNTITLED]}
          code={() => (title ? `${title}\n\n${body}` : body)}
          restore={false}
          leave={problem.leave}
          profile
          onCancel={() => setProblem(null)}
          onRetry={() => {
            const p = problem;
            setProblem(null);
            void transition(p.run, p.leave);
          }}
          onDiscard={(kind) => {
            autosave.dispose();
            void finish(kind);
          }}
        />
      )}
      {confirm && (
        <Dialog
          titleId="pb-note-confirm"
          className="pb-exit"
          onClose={() => setConfirm(null)}
        >
          <h2 id="pb-note-confirm">
            {confirm.kind === "empty"
              ? "Çöp kutusu boşaltılsın mı?"
              : "Not kalıcı olarak silinsin mi?"}
          </h2>
          <p className="pb-dialog-text">
            {confirm.kind === "empty"
              ? "Çöp kutusundaki bütün notlar kalıcı olarak silinecek."
              : `"${confirm.note.title || UNTITLED}" kalıcı olarak silinecek.`}{" "}
            Bu işlem geri alınamaz.
          </p>
          <div className="pb-exit-actions">
            <button
              type="button"
              className="pb-button"
              data-autofocus
              onClick={() => setConfirm(null)}
            >
              Vazgeç
            </button>
            <button
              type="button"
              className="pb-button pb-button-danger"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              onClick={() => void runConfirm()}
            >
              Evet, kalıcı sil
            </button>
          </div>
        </Dialog>
      )}
    </Shell>
  );
}
