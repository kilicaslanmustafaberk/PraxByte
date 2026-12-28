import { CikisSirasi } from "../app/cikisSirasi.ts";
import { cev, cevAd, yerel } from "../dil";
/**
 * Proje çalışma ekranı (0.6C.11, K39–K43). Ayrı pakettir; yalnız proje açılınca yüklenir.
 * Kod yalnız eğitim modelinde, ayrı bir işçide (Web Worker) değerlendirilir. Otomatik kayıt
 * yalnız son kodu yazar; sürüm geçmişi elle, geri yüklemede ve başarılı değerlendirmede oluşur.
 */

import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { uygulamadanCik } from "../app/cikis";
import { hataMetni } from "../app/hataMetni";
import { navigate, projeListesi, viewFor } from "../app/navigation";
import { IN_TAURI } from "../app/platform";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions, type Settings } from "../app/settings";
import { getSettings, updateSettings, useSettings } from "../app/settingsStore";
import { ORNEK_BILGI } from "../cpplab/bicim.ts";
import {
  dersteAcmaKaydet,
  PROJE_HAZIRLIK,
  sonCppDosyasi,
} from "../cpplab/dersBagi.ts";
import { Sema } from "../devre/Sema";
import { sahne as devreSahnesi } from "../devre/sahneler";
import { devreTasi } from "../devre/tasi";
import { loadEditorModule } from "../editor/loadEditor";
import type {
  CodeEditor,
  CursorPosition,
  EditorKind,
  EditorModule,
  EditorOptions,
} from "../editor/types";
import { laboratuvaraTasi } from "../jslab/tasi";
import { kodLabaTasi } from "../kodlab/tasi";
import DersNotu, { type NotKapisi } from "../lessons/DersNotu";
import { listNotes, type NoteSummary } from "../notes/api";
import type { SessionKey } from "../profile/api";
import { leaveProfile, useProfileState } from "../profile/store";
import { createAutosave, type SaveStatus } from "../prototype/autosave";
import { DraftDialog, type LeaveKind } from "../prototype/DraftDialog";
import { EditorHost } from "../prototype/EditorHost";
import {
  fitLayout,
  type Layout,
  MIN_SIZE,
  maxPanelSize,
  type PanelId,
  resizePanel,
  togglePanel,
} from "../prototype/layout";
import { Splitter } from "../prototype/Splitter";
import { Dialog } from "../ui/Dialog";
import { MenuButton } from "../ui/Menu";
import {
  createVersion,
  getVersion,
  openProject,
  type ProjectWork,
  recordProject,
  saveProject,
  type VersionMeta,
} from "./api";
import { CppDenetim } from "./CppDenetim";
import { loadProject, projectMeta } from "./catalog";
import { quickProblems } from "./evaluate";
import type { JsDegerlendirme } from "./js/degerlendir";
import { createKosuRunner } from "./kosu/calistirici";
import type { ArduinoDegerlendirme, MetinDegerlendirme } from "./kosu/tanim";
import { createRunner } from "./runner";
import { SqlProje } from "./SqlProje";
import {
  type EvalMode,
  type EvalReport,
  type Problem,
  type ProjectContent,
  type ProjectMeta,
  summarize,
} from "./types";
import "../prototype/prototype.css";
import "../devre/devre.css";
import "../lessons/dersler.css";
import "./projects.css";

const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };
const EDITOR_LABELS: Record<EditorKind, string> = {
  codemirror: "CodeMirror",
  monaco: "Monaco",
};
const KIND_LABELS: Record<VersionMeta["kind"], string> = {
  elle: cev("Adlandırılmış"),
  kurtarma: cev("Kurtarma"),
  basarili: cev("Başarılı"),
};
/** Bu genişliğin altında paneller sekmelere dönüşür. */
const NARROW = 900;

type Gecis = {
  run: () => Promise<void>;
  leave?: LeaveKind;
  /** Başka ekrana geçiş mi? */
  ayrilis: boolean;
};
type Confirm =
  | { kind: "reset" }
  | { kind: "restore"; version: VersionMeta }
  | { kind: "solution" }
  | null;
type BottomTab = "problems" | "cases" | "state" | "versions";
type NarrowTab = "task" | "code" | "results" | "help";

const layoutOf = (s: Settings): Layout => ({
  ...s.layout,
  editorExpanded: s.editor.focusMode,
});
function saveLayout(next: Layout) {
  updateSettings((d) => {
    const { editorExpanded, ...panels } = next;
    d.layout = {
      ...panels,
      ders: d.layout.ders,
      menuDar: d.layout.menuDar,
    };
    d.editor.focusMode = editorExpanded;
    return d;
  });
}
const time = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString(yerel(), {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";

export default function ProjectWorkspace(props: {
  projectId: string;
  editor: EditorKind;
}) {
  const meta = projectMeta(props.projectId);
  if (meta?.language === "cpp")
    return <CppProject meta={meta} editor={props.editor} />;
  if (meta?.language === "tsql")
    return (
      <SqlProje
        meta={meta}
        gorev={(content, onLesson) => (
          <TaskPanel
            content={content}
            reqState={new Map()}
            onLesson={onLesson}
          />
        )}
      />
    );
  return <KodProjesi {...props} />;
}

/**
 * 0.7.5A C++ bitirme projesi: görev, gereksinimler, ara hedefler ve sırayla açılan yardım.
 * Öğrenci çözümünü C++ laboratuvarında kendi dosyasına yazar. Otomatik değerlendirme
 * `CppDenetim` içindedir ve yalnız Rust öğrenci koduna izin verirse görünür; örnek çözüm güvenilir sabit örnek
 * listesinden laboratuvarda çalışır.
 */
function CppProject({
  meta,
  editor,
}: {
  meta: ProjectMeta;
  editor: EditorKind;
}) {
  const profile = useProfileState();
  const key = `praxbyte.cpp-proje-yardim.${profile.session?.profileId ?? "profilsiz"}.${meta.id}`;
  const [content, setContent] = useState<ProjectContent | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [level, setLevel] = useState(() => {
    const n = Number(localStorage.getItem(key) ?? 0);
    return Number.isInteger(n) && n >= 0 && n <= HELP_TITLES.length ? n : 0;
  });
  useEffect(() => {
    let live = true;
    loadProject(meta.id).then(
      (c) => live && setContent(c),
      () => live && setFailure(cev("Proje açılamadı. Yeniden dene.")),
    );
    return () => {
      live = false;
    };
  }, [meta.id]);
  const leave = (s: Screen) =>
    void navigate(viewFor(s === "profile" ? "lessons" : s));
  const onLesson = (lesson: string) =>
    void navigate({ screen: "lessons", lesson });
  const openHelp = (n: number) => {
    setLevel(n);
    try {
      localStorage.setItem(key, String(n));
    } catch {
      // Depolama kapalıysa düzey yalnız bu açılışta geçerli kalır.
    }
  };
  const openLab = (sample?: string) => {
    if (sample) dersteAcmaKaydet({ ders: meta.id, ornek: sample, kaydirma: 0 });
    void navigate({ screen: "cpplab", editor });
  };
  /** Laboratuvar son açık dosyayla açılır; seçim oradan aktarılır. */
  const openFile = (dosya: string) => {
    if (profile.session) sonCppDosyasi(profile.session.profileId, dosya);
    openLab();
  };
  const copyStarter = () => {
    if (!content) return;
    navigator.clipboard.writeText(content.starter.join("\n")).then(
      () => setCopied(cev("Başlangıç iskeleti panoya kopyalandı.")),
      () =>
        setCopied(cev("Kopyalanamadı; iskeleti elle seçip kopyalayabilirsin.")),
    );
  };
  return (
    <Shell
      screen="lessons"
      trail={[cev("Eğitimler"), "C++", cev("Projeler"), meta.title]}
      unsavedFiles={() => []}
      onBack={() => void navigate(projeListesi(meta.course.id))}
      backLabel={cev("Geri: proje listesi")}
      onNavigate={leave}
    >
      {!content ? (
        <div className="loading-screen" role="status">
          {failure ?? cev("Proje yükleniyor…")}
        </div>
      ) : (
        <div className="pb-cpp-project">
          <header className="pb-card-section">
            <p className="pb-lesson-num">
              {cev("C++ bitirme projesi · {0}", cevAd(meta.level))}
            </p>
            <h1>{meta.title}</h1>
            <p>
              {cev(
                "Çözümünü C++ laboratuvarında kendi çalışma dosyana yaz ve kaydet. Sonra gereksinimler, örnek ve kenar durum tabloları ile sayfanın altındaki “Programını denetle” bölümünü kullanarak denetle.",
              )}
            </p>
            <div className="pb-cpp-project-actions">
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={() => openLab()}
              >
                {cev("C++ laboratuvarını aç")}
              </button>
              <button type="button" className="pb-button" onClick={copyStarter}>
                {cev("Başlangıç iskeletini kopyala")}
              </button>
            </div>
            {copied && <output className="pb-project-sub">{copied}</output>}
            <details className="pb-project-help">
              <summary>{cev("Başlangıç iskeleti")}</summary>
              <CodeLines lines={content.starter} />
            </details>
          </header>
          <TaskPanel
            content={content}
            reqState={new Map()}
            onLesson={onLesson}
          />
          {PROJE_HAZIRLIK[meta.id] && (
            <section className="pb-card-section pb-cpp-hazirlik">
              <h2>{cev("Hazırlık örnekleri")}</h2>
              <p>
                {cev(
                  "Projenin zor parçalarını önce küçük programlarda gör. Bunlar projenin çözümü değildir.",
                )}
              </p>
              <ol>
                {PROJE_HAZIRLIK[meta.id]?.map((ad) => (
                  <li key={ad}>
                    <p>{ORNEK_BILGI[ad]?.aciklama}</p>
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => openLab(ad)}
                    >
                      {cev("Laboratuvarda aç:")} {ORNEK_BILGI[ad]?.ad}
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <CppDenetim
            content={content}
            session={profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION)}
            onLab={openFile}
          />
          <HelpPanel
            content={content}
            level={level}
            onLesson={onLesson}
            onOpen={openHelp}
          />
          {level >= 6 && content.sampleName && (
            <section className="pb-card-section">
              <h2>{cev("Örnek çözümü çalıştır")}</h2>
              <p>
                {cev(
                  "Örnek çözüm laboratuvarda örnek girdisiyle, yalıtılmış derleyiciyle çalışır. Salt okunurdur; kendi çözümün ayrı dosyada kalır.",
                )}
              </p>
              <button
                type="button"
                className="pb-button"
                onClick={() => openLab(content.sampleName)}
              >
                {cev("Örnek çözümü laboratuvarda aç")}
              </button>
            </section>
          )}
        </div>
      )}
    </Shell>
  );
}

/** Kodu uygulamada kendiliğinden değerlendirilen projelerin dile bağlı adları. */
const DIL_BILGISI = {
  asm8086: {
    editor: "asm8086",
    uzanti: "asm",
    durum: cev("Assembly 8086 · eğitim modeli"),
    sureMs: undefined,
  },
  javascript: {
    editor: "javascript",
    uzanti: "js",
    durum: cev("JavaScript · yalıtılmış motor"),
    sureMs: 20_000,
  },
  python: {
    editor: "python",
    uzanti: "py",
    durum: cev("Python · yalıtılmış çalışma ortamı"),
    sureMs: undefined,
  },
  c: {
    editor: "c",
    uzanti: "c",
    durum: cev("C17 · yalıtılmış derleyici"),
    sureMs: undefined,
  },
  arduino: {
    editor: "cpp",
    uzanti: "ino",
    durum: cev("Arduino Uno · devre benzetimi"),
    sureMs: undefined,
  },
} as const;
type DegerlendirilenDil = keyof typeof DIL_BILGISI;
const dilBilgisi = (l: ProjectMeta["language"]) =>
  DIL_BILGISI[l in DIL_BILGISI ? (l as DegerlendirilenDil) : "asm8086"];

/** Değerlendirmenin nerede ve hangi sınırla yapıldığı; sonuç panelinde görünür. */
const ORTAM_NOTU: Record<DegerlendirilenDil, string> = {
  asm8086: cev(
    "Kod gerçek işlemcide değil, PraxByte'ın sınırlı 8086 eğitim modelinde çalışır. Gizli sınamalar değerlendirmeden önce gösterilmez; çevrimdışı uygulamada kesin gizli sayılmaz.",
  ),
  javascript: cev(
    "Kod yalıtılmış bir JavaScript motorunda çalışır. Gizli sınamalar değerlendirmeden önce gösterilmez.",
  ),
  python: cev(
    "Program, bilgisayarındaki dosyalara erişemeyen ayrı bir Python ortamında çalışır. Girdiler ve veri dosyaları sınamayla birlikte verilir.",
  ),
  c: cev(
    "Program C17 olarak derlenir ve bilgisayarındaki dosyalara erişemeyen yalıtılmış ortamda çalışır.",
  ),
  arduino: cev(
    "Program, projenin sabit devresine bağlı sanal bir Arduino Uno’da çalışır. Benzetim gerçek kartın bütün özelliklerini göstermez.",
  ),
};

/** Kodu kendiliğinden değerlendirilen projeler: Assembly, JavaScript (0.9.5), Python, C ve Arduino (0.9.8). */
function KodProjesi(props: { projectId: string; editor: EditorKind }) {
  const profile = useProfileState();
  const session = profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION);
  const meta = projectMeta(props.projectId);
  const [content, setContent] = useState<ProjectContent | null>(null);
  const [work, setWork] = useState<ProjectWork | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    if (!meta) return setFailure(cev("Bu proje bulunamadı."));
    if (!session)
      return setFailure(cev("Projeler için bir profille giriş yap."));
    let live = true;
    void (async () => {
      try {
        const c = await loadProject(meta.id);
        let w = await openProject(session, meta.id);
        // İlk açılış: başlangıç kodu kaydedilir, proje "Devam ediyor" olur.
        if (!w) {
          await saveProject(
            session,
            meta.id,
            c.version,
            0,
            c.starter.join("\n"),
          );
          w = await openProject(session, meta.id);
        }
        if (!live) return;
        setContent(c);
        setWork(w);
      } catch {
        if (live) setFailure(cev("Proje açılamadı. Yeniden dene."));
      }
    })();
    return () => {
      live = false;
    };
  }, [meta, session]);

  const leave = (s: Screen) =>
    void navigate(viewFor(s === "profile" ? "lessons" : s));

  if (!meta || !session || !content || !work)
    return (
      <Shell
        screen="lessons"
        trail={[
          cev("Eğitimler"),
          meta?.course.title ?? cev("Projeler"),
          cev("Projeler"),
          meta?.title ?? cev("Proje"),
        ]}
        unsavedFiles={() => []}
        onBack={() => void navigate(projeListesi(meta?.course.id))}
        backLabel={cev("Geri: proje listesi")}
        onNavigate={leave}
      >
        <div className="loading-screen" role="status">
          {failure ?? cev("Proje yükleniyor…")}
        </div>
      </Shell>
    );
  return (
    <Workspace
      meta={meta}
      content={content}
      initial={work}
      session={session}
      kind={props.editor}
    />
  );
}

function Workspace({
  meta,
  content,
  initial,
  session,
  kind,
}: {
  meta: ProjectMeta;
  content: ProjectContent;
  initial: ProjectWork;
  session: SessionKey;
  kind: EditorKind;
}) {
  const { settings } = useSettings();
  const layout = layoutOf(settings);
  const dil = dilBilgisi(meta.language);
  const starter = content.starter.join("\n");
  const [module, setModule] = useState<EditorModule | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [status, setStatus] = useState<SaveStatus | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [versions, setVersions] = useState(initial.versions);
  const [summary, setSummary] = useState(initial.summary);
  const [report, setReport] = useState<EvalReport | null>(null);
  const [running, setRunning] = useState<EvalMode | null>(null);
  const [recording, setRecording] = useState(false);
  const restoring = useRef<Promise<unknown> | null>(null);
  const [live, setLive] = useState<Problem[]>([]);
  const [problem, setProblem] = useState<Gecis | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [naming, setNaming] = useState<string | null>(null);
  const [viewing, setViewing] = useState<{
    version: VersionMeta;
    code: string;
  } | null>(null);
  const [bottomTab, setBottomTab] = useState<BottomTab>("problems");
  const [narrowTab, setNarrowTab] = useState<NarrowTab>("code");
  const [caseIndex, setCaseIndex] = useState(0);
  const [area, setArea] = useState({ width: 1200, height: 700 });
  const editorRef = useRef<CodeEditor | null>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [notlar, setNotlar] = useState<NoteSummary[]>([]);
  const notKapisi = useRef<NotKapisi | null>(null);
  const notlariOku = useCallback(() => {
    if (!IN_TAURI) return;
    listNotes(session, false).then(
      (l) => setNotlar(l.notes),
      () => setError(cev("Teslim notu okunamadı.")),
    );
  }, [session]);
  useEffect(notlariOku, [notlariOku]);
  const applying = useRef(false);
  const cikis = useRef(new CikisSirasi<Gecis>());
  const lintTimer = useRef<number | undefined>(undefined);
  /** Aynı kod ikinci kez geçince yeni "başarılı" sürüm açılmaz. */
  const cur = useRef({
    revision: initial.revision,
    saved: initial.code ?? starter,
  });
  const [lastEval, setLastEval] = useState(() => {
    try {
      const saved = initial.lastEval && JSON.parse(initial.lastEval);
      return saved && saved.revision === initial.revision
        ? (saved as ReturnType<typeof summarize>)
        : null;
    } catch {
      return null;
    }
  });

  const readCode = useCallback(
    () => editorRef.current?.getValue() ?? cur.current.saved,
    [],
  );

  // Editör modülü yalnız seçilen editör için yüklenir.
  useEffect(() => {
    let alive = true;
    loadEditorModule(kind).then(
      (m) => alive && setModule(m),
      (e: unknown) =>
        alive && setError(cev("Editör yüklenemedi. {0}", hataMetni(e))),
    );
    return () => {
      alive = false;
    };
  }, [kind]);

  useEffect(() => {
    const element = workspaceRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        setArea({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Tek yazıcı; eski yanıt yeni kodu kaydedildi göstermez (autosave.ts).
  const autosave = useMemo(
    () =>
      createAutosave(
        async () => {
          if (restoring.current) await restoring.current;
          const code = readCode();
          if (code === cur.current.saved) return;
          const r = await saveProject(
            session,
            meta.id,
            content.version,
            cur.current.revision,
            code,
          );
          cur.current = { revision: r.revision, saved: code };
          setSummary((s) => ({ ...s, updatedAt: r.updatedAt }));
        },
        setStatus,
        () => undefined,
      ),
    [session, meta.id, content.version, readCode],
  );
  useEffect(() => () => autosave.dispose(), [autosave]);

  // Değerlendirici işçisi ekrandan çıkınca kapanır.
  const runner = useMemo(
    () =>
      meta.language === "python" ||
      meta.language === "c" ||
      meta.language === "arduino"
        ? createKosuRunner(session)
        : createRunner(),
    [meta.language, session],
  );
  useEffect(() => () => runner.dispose(), [runner]);
  useEffect(() => () => window.clearTimeout(lintTimer.current), []);

  const showDiagnostics = useCallback((list: Problem[]) => {
    editorRef.current?.setDiagnostics(
      list
        .filter((p) => p.line > 0)
        .map((p) => ({
          line: p.line,
          severity: p.severity,
          message: p.message,
        })),
    );
  }, []);

  const finish = useCallback(async (k: LeaveKind) => {
    if (k === "exit") {
      await uygulamadanCik();
    } else await leaveProfile();
  }, []);

  /** Önce bekleyen kayıt yazılır; başarısızsa işlem yapılmaz, seçenekler sunulur (K31). */
  const transition = useCallback(
    async (run: () => Promise<void>, leave?: LeaveKind, ayrilis = !!leave) => {
      try {
        await cikis.current.iste(
          { run, leave, ayrilis },
          leave ? "kesin" : ayrilis ? "ayrilis" : "yerinde",
          {
            hazirla: async () => {
              await autosave.flush();
              await notKapisi.current?.yaz();
            },
            calistir: async (x) => {
              await x.run();
            },
            kaydedilemedi: (x) => setProblem(x),
          },
        );
      } catch {
        setError(cev("İşlem tamamlanamadı. Yeniden dene."));
      }
    },
    [autosave],
  );
  /** Başka ekrana geçiş: kayıt sürerken basılan son menü geçerlidir (0132). */
  const ayril = useCallback(
    (run: () => Promise<void>) => void transition(run, undefined, true),
    [transition],
  );

  const go = useCallback(
    (s: Screen) =>
      ayril(async () => {
        runner.dispose();
        await navigate(viewFor(s === "profile" ? "lessons" : s));
      }),
    [ayril, runner],
  );
  const openLesson = (lessonId: string) =>
    ayril(async () => {
      runner.dispose();
      await navigate({
        screen: "lessons",
        lesson: lessonId,
        returnTo: meta.id,
      });
    });
  const switchEditor = (next: EditorKind) => {
    if (next === kind) return;
    ayril(async () => {
      updateSettings((d) => {
        d.editor.kind = next;
        return d;
      });
      await navigate({ screen: "project", projectId: meta.id, editor: next });
    });
  };

  // Ctrl+S: elle kaydet. Sürüm geçmişine yazmaz; adlandırılmış sürüm ayrı komuttur.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === "KeyS") {
        e.preventDefault();
        e.stopPropagation();
        void autosave.flush().then(
          () => setNotice(cev("Kaydedildi.")),
          () => setNotice(null),
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [autosave]);

  const initialOptions = useCallback(
    (): EditorOptions => ({
      value: cur.current.saved,
      language: dil.editor,
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev("{0} kodu", meta.title),
    }),
    [meta.title, dil.editor],
  );
  const onReady = useCallback((ed: CodeEditor) => {
    editorRef.current = ed;
    setReady(true);
  }, []);
  const generation = useRef(0);
  const invalidate = useCallback(() => {
    generation.current++;
    runner.cancel();
    setReport(null);
    setLastEval(null);
    window.clearTimeout(lintTimer.current);
    showDiagnostics([]);
  }, [runner, showDiagnostics]);
  const events = useMemo(
    () => ({
      onChange: () => {
        if (applying.current) return;
        invalidate();
        autosave.change();
        lintTimer.current = window.setTimeout(() => {
          const p = quickProblems(meta.language, readCode());
          setLive(p);
          showDiagnostics(p);
        }, 400);
      },
      onCursorChange: (pos: CursorPosition) => setCursor(pos),
    }),
    [autosave, readCode, showDiagnostics, invalidate, meta.language],
  );
  // Görünüm ayarları canlı uygulanır.
  useEffect(() => {
    editorRef.current?.configure(editorViewOptions(settings));
    editorRef.current?.setTheme(settings.editor.theme);
  }, [settings]);

  /** Kodu değiştirir; değişiklik kayıt sayılmaz, çağıran kaydeder. */
  const replaceCode = (code: string) => {
    const ed = editorRef.current;
    if (!ed) return;
    invalidate();
    applying.current = true;
    try {
      ed.setValue(code);
    } finally {
      applying.current = false;
    }
    setLive([]);
    showDiagnostics([]);
  };

  /** Geri yükleme ve sıfırlama: şimdiki kod kurtarma sürümü olarak saklanır (K41). */
  const replaceSaved = (source: string | number, recovery: string) => {
    const ticket = generation.current;
    return transition(async () => {
      const code =
        typeof source === "string"
          ? source
          : await getVersion(session, meta.id, source);
      if (ticket !== generation.current) {
        setNotice(cev("Yeni metin yazıldığı için geri yükleme durduruldu."));
        return;
      }
      const write = saveProject(
        session,
        meta.id,
        content.version,
        cur.current.revision,
        code,
        recovery,
      );
      restoring.current = write;
      let r: Awaited<typeof write>;
      try {
        r = await write;
        cur.current = { revision: r.revision, saved: code };
      } finally {
        restoring.current = null;
      }
      const changedDuringRestore = generation.current !== ticket;
      if (changedDuringRestore) {
        autosave.change();
        setNotice(cev("Geri yükleme sırasında yazdığın yeni metin korundu."));
      } else replaceCode(code);
      const rec = r.recovery;
      if (rec) setVersions((v) => [rec, ...v]);
      if (!changedDuringRestore)
        setNotice(
          rec
            ? cev(
                'Önceki kod "{0}" adıyla sürüm geçmişine kaydedildi.',
                rec.name,
              )
            : cev("Kod değişmediği için kurtarma sürümü gerekmedi."),
        );
    });
  };

  const evaluate = async (mode: EvalMode) => {
    const code = readCode();
    const ticket = generation.current;
    setRunning(mode);
    setError(null);
    try {
      const r = await runner.run(meta.id, code, mode, dil.sureMs);
      setRunning(null);
      if (r.status === "cancelled" || ticket !== generation.current) return;
      setReport(r);
      setCaseIndex(0);
      showDiagnostics(r.problems);
      setBottomTab(r.problems.length ? "problems" : "cases");
      if (mode === "full" && r.status !== "timeout") {
        setRecording(true);
        await autosave.flush();
        if (ticket !== generation.current || code !== cur.current.saved) return;
        const passed = r.status === "passed";
        const [s, version] = await recordProject(
          session,
          meta.id,
          JSON.stringify({ ...summarize(r), revision: cur.current.revision }),
          passed,
          null,
        );
        setSummary(s);
        if (version) setVersions((list) => [version, ...list]);
      }
    } catch {
      setError(cev("Değerlendirme sonucu kaydedilemedi."));
      setRunning(null);
    } finally {
      setRecording(false);
    }
  };

  const openHelp = (level: number) =>
    void recordProject(session, meta.id, null, false, level).then(
      ([s]) => setSummary(s),
      () => setError(cev("Yardım düzeyi kaydedilemedi.")),
    );

  // --- Düzen -------------------------------------------------------------------------
  const narrow = area.width < NARROW;
  const fitted = fitLayout(layout, area.width, area.height);
  const setPanelSize = (panel: PanelId, size: number) =>
    saveLayout(resizePanel(layout, panel, size, area.width, area.height));
  const panelShown = (p: PanelId) =>
    p === "left"
      ? fitted.showLeft
      : p === "right"
        ? fitted.showRight
        : fitted.showBottom;
  const togglePanelFromMenu = (p: PanelId) => {
    if (!fitted.autoHidden.includes(p))
      return saveLayout(togglePanel(layout, p));
    saveLayout({
      ...layout,
      editorExpanded: false,
      showLeft: p === "right" ? false : layout.showLeft,
      showRight: p === "left" ? false : layout.showRight,
    });
  };
  const columns = narrow
    ? "minmax(0, 1fr)"
    : [
        fitted.showLeft ? `${fitted.left}px 6px` : "",
        "minmax(0, 1fr)",
        fitted.showRight ? `6px ${fitted.right}px` : "",
      ]
        .filter(Boolean)
        .join(" ");
  const showBottom = !narrow && fitted.showBottom;
  const rows = showBottom
    ? `minmax(0, 1fr) 6px ${fitted.bottom}px`
    : "minmax(0, 1fr)";

  const reqState = new Map(
    (report?.requirements ?? lastEval?.gereksinim ?? []).map((r) => [
      r.id,
      r.passed,
    ]),
  );
  const evalStatus = running
    ? cev("Değerlendiriliyor")
    : report
      ? cev("{0}/{1} sınama geçti", report.passed, report.total)
      : lastEval
        ? cev("Son değerlendirme: {0}/{1}", lastEval.gecen, lastEval.toplam)
        : cev("Değerlendirilmedi");
  const problems = report?.problems.length ? report.problems : live;

  const actions = (
    <>
      <MenuButton
        label={cev("Editör")}
        items={[
          { kind: "label", label: cev("Kod editörü") },
          ...(["codemirror", "monaco"] as const).map((k) => ({
            kind: "radio" as const,
            label: EDITOR_LABELS[k],
            checked: kind === k,
            onSelect: () => switchEditor(k),
          })),
          { kind: "separator" },
          {
            kind: "action",
            label: cev("Geri al"),
            hint: "Ctrl+Z",
            disabled: !ready,
            onSelect: () => editorRef.current?.undo(),
          },
          {
            kind: "action",
            label: cev("Yinele"),
            hint: "Ctrl+Y",
            disabled: !ready,
            onSelect: () => editorRef.current?.redo(),
          },
          { kind: "separator" },
          {
            kind: "action",
            label: cev("Kaydet"),
            hint: "Ctrl+S",
            disabled: !ready,
            onSelect: () =>
              void autosave.flush().then(
                () => setNotice(cev("Kaydedildi.")),
                () => undefined,
              ),
          },
          {
            kind: "action",
            label: cev("Sürüm olarak kaydet…"),
            disabled: !ready,
            onSelect: () => setNaming(""),
          },
          {
            kind: "action",
            label: cev("Başlangıç koduna dön…"),
            disabled: !ready,
            onSelect: () => setConfirm({ kind: "reset" }),
          },
        ]}
      >
        <span className="pb-menu-value">{EDITOR_LABELS[kind]}</span>
      </MenuButton>
      {!narrow && (
        <MenuButton
          label={cev("Düzen")}
          items={[
            ...(["left", "right", "bottom"] as const).map((p) => ({
              kind: "check" as const,
              label: {
                left: cev("Görev paneli"),
                right: cev("Sonuç ve yardım paneli"),
                bottom: cev("Alt panel"),
              }[p],
              checked: panelShown(p),
              onSelect: () => togglePanelFromMenu(p),
            })),
            { kind: "separator" },
            {
              kind: "check",
              label: cev("Editör odak modu"),
              checked: layout.editorExpanded,
              onSelect: () =>
                saveLayout({
                  ...layout,
                  editorExpanded: !layout.editorExpanded,
                }),
            },
          ]}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 5h16v14H4zM10 5v14M10 12h10" />
          </svg>
        </MenuButton>
      )}
    </>
  );

  const statusBar = (
    <>
      <span>{EDITOR_LABELS[kind]}</span>
      <span>{dil.durum}</span>
      <span>
        {cev("Satır")} {cursor.line}
        {cev(", Sütun")} {cursor.column}
      </span>
      <span className="pb-status-push" />
      <span>{evalStatus}</span>
      <span data-state={status === "Kaydedilemedi" ? "warn" : undefined}>
        {error ??
          (!ready ? cev("Editör yükleniyor") : (status ?? cev("Kaydedildi")))}
      </span>
    </>
  );

  const laboratuvar = LABLAR[meta.language];
  const laboratuvardaAc = laboratuvar
    ? () => {
        laboratuvar.tasi(meta, content, readCode());
        ayril(async () => {
          runner.dispose();
          await navigate({ screen: laboratuvar.ekran });
        });
      }
    : undefined;
  const task = (
    <TaskPanel
      content={content}
      reqState={reqState}
      onLesson={openLesson}
      not={
        IN_TAURI && (
          <DersNotu
            key={`${session.profileId}-${meta.id}`}
            session={session}
            ders={meta}
            proje
            notlar={notlar.filter((n) => n.lessonId === meta.id)}
            kapi={notKapisi}
            onDegisti={notlariOku}
            onNotDefteri={() => go("notes")}
          />
        )
      }
    />
  );
  const results = (
    <ResultsPanel
      report={report}
      running={running}
      content={content}
      reqState={reqState}
      completed={summary.status === "tamam"}
      last={lastEval}
      onCase={(i) => {
        setCaseIndex(i);
        setBottomTab("cases");
      }}
    />
  );
  const help = (
    <HelpPanel
      content={content}
      level={summary.helpLevel}
      onLesson={openLesson}
      onOpen={(lv) =>
        lv === 6 ? setConfirm({ kind: "solution" }) : openHelp(lv)
      }
    />
  );
  const bottom = (
    <BottomPanel
      tab={bottomTab}
      onTab={setBottomTab}
      problems={problems}
      report={report}
      caseIndex={caseIndex}
      onCase={setCaseIndex}
      versions={versions}
      durumSekmesi={meta.language === "asm8086"}
      onGoTo={(line) => {
        editorRef.current?.setCursor({ line, column: 1 });
        editorRef.current?.focus();
      }}
      onView={(v) =>
        void getVersion(session, meta.id, v.id).then(
          (code) => setViewing({ version: v, code }),
          () => setError(cev("Sürüm okunamadı.")),
        )
      }
      onRestore={(v) => setConfirm({ kind: "restore", version: v })}
    />
  );

  const toolbar = (
    <div
      className="pb-project-run"
      role="toolbar"
      aria-label={cev("Değerlendirme")}
    >
      <button
        type="button"
        className="pb-button"
        disabled={!ready || !!running || recording}
        onClick={() => void evaluate("syntax")}
      >
        {cev("Sözdizimi denetle")}
      </button>
      <button
        type="button"
        className="pb-button"
        disabled={!ready || !!running || recording}
        onClick={() => void evaluate("examples")}
      >
        {cev("Örnekleri dene")}
      </button>
      <button
        type="button"
        className="pb-button pb-button-primary"
        disabled={!ready || !!running || recording}
        onClick={() => void evaluate("full")}
      >
        {cev("Projeyi değerlendir")}
      </button>
      {laboratuvardaAc && (
        <button
          type="button"
          className="pb-button"
          disabled={!ready || !!running || recording}
          title={cev(
            "Kodunun bir kopyasını laboratuvarda çalıştırır; proje kodu burada kalır.",
          )}
          onClick={laboratuvardaAc}
        >
          {cev("Laboratuvarda dene")}
        </button>
      )}
      {running && (
        <button
          type="button"
          className="pb-button"
          onClick={() => runner.cancel()}
        >
          {cev("Durdur")}
        </button>
      )}
    </div>
  );

  const editorSection = (
    <section
      className="pb-editor pb-project-editor"
      aria-label={`${meta.title} · ${EDITOR_LABELS[kind]}`}
    >
      <div className="pb-editor-tabs">
        <div className="pb-editor-tab" title={cev("Proje kodu")}>
          <span>{`${meta.title}.${dil.uzanti}`}</span>
        </div>
      </div>
      {toolbar}
      {module ? (
        <EditorHost
          module={module}
          generation={0}
          initialOptions={initialOptions}
          events={events}
          onReady={onReady}
          onDisposed={() => {
            editorRef.current = null;
          }}
          onError={(m) => setError(cev("Editör açılamadı: {0}", m))}
        />
      ) : (
        <div className="pb-editor-loading" role="status">
          {error ?? cev("{0} yükleniyor…", EDITOR_LABELS[kind])}
        </div>
      )}
    </section>
  );

  return (
    <Shell
      screen="lessons"
      trail={[cev("Eğitimler"), meta.course.title, cev("Projeler"), meta.title]}
      actions={actions}
      status={statusBar}
      unsavedFiles={() => []}
      onLeave={(k) => void transition(() => finish(k), k)}
      onGecis={(run) =>
        ayril(async () => {
          runner.dispose();
          await run();
        })
      }
      onBack={() =>
        ayril(async () => {
          runner.dispose();
          await navigate(projeListesi(meta.course.id));
        })
      }
      backLabel={cev("Geri: proje listesi")}
      onNavigate={go}
      onEditorSwitch={switchEditor}
    >
      <h1 className="pb-sr">{meta.title}</h1>
      {(notice || initial.contentVersion !== content.version) && (
        <p className="pb-notice pb-project-notice" role="status">
          {notice ??
            cev(
              "Proje içeriği güncellendi. Kodun korunuyor; sınamalar yeni sürüme göre yapılır.",
            )}
          {notice && (
            <button
              type="button"
              className="pb-button"
              onClick={() => setNotice(null)}
            >
              {cev("Tamam")}
            </button>
          )}
        </p>
      )}
      {narrow && (
        <div
          className="pb-tabs pb-project-tabs"
          role="tablist"
          aria-label={cev("Proje bölümleri")}
        >
          {(
            [
              ["task", cev("Görev")],
              ["code", cev("Kod")],
              ["results", cev("Sonuçlar")],
              ["help", cev("Yardım")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              className="pb-tab"
              aria-selected={narrowTab === id}
              onClick={() => setNarrowTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div
        ref={workspaceRef}
        className="pb-workspace pb-project"
        style={{ gridTemplateColumns: columns }}
      >
        {!narrow && fitted.showLeft && (
          <>
            <aside id="pb-left" className="pb-panel" aria-label={cev("Görev")}>
              <div className="pb-panel-body">{task}</div>
            </aside>
            <Splitter
              orientation="vertical"
              label={cev("Görev paneli genişliği")}
              controls="pb-left"
              value={fitted.left}
              min={MIN_SIZE.left}
              max={maxPanelSize(layout, "left", area.width, area.height)}
              panelSide="before"
              onChange={(v) => setPanelSize("left", v)}
            />
          </>
        )}
        {narrow && narrowTab !== "code" && (
          <aside className="pb-panel" aria-label={cev("Proje bölümü")}>
            <div className="pb-panel-body">
              {narrowTab === "task" ? (
                task
              ) : narrowTab === "help" ? (
                help
              ) : (
                <>
                  {results}
                  {bottom}
                </>
              )}
            </div>
          </aside>
        )}
        <div
          className="pb-center"
          style={{ gridTemplateRows: rows }}
          hidden={narrow && narrowTab !== "code"}
        >
          {editorSection}
          {showBottom && (
            <>
              <Splitter
                orientation="horizontal"
                label={cev("Alt panel yüksekliği")}
                controls="pb-bottom"
                value={fitted.bottom}
                min={MIN_SIZE.bottom}
                max={maxPanelSize(layout, "bottom", area.width, area.height)}
                panelSide="after"
                onChange={(v) => setPanelSize("bottom", v)}
              />
              <aside
                id="pb-bottom"
                className="pb-panel"
                aria-label={cev("Sorunlar ve sınamalar")}
              >
                {bottom}
              </aside>
            </>
          )}
        </div>
        {!narrow && fitted.showRight && (
          <>
            <Splitter
              orientation="vertical"
              label={cev("Sonuç paneli genişliği")}
              controls="pb-right"
              value={fitted.right}
              min={MIN_SIZE.right}
              max={maxPanelSize(layout, "right", area.width, area.height)}
              panelSide="after"
              onChange={(v) => setPanelSize("right", v)}
            />
            <aside
              id="pb-right"
              className="pb-panel"
              aria-label={cev("Sonuçlar ve yardım")}
            >
              <div className="pb-panel-body">
                {results}
                {help}
              </div>
            </aside>
          </>
        )}
      </div>
      {problem && (
        <DraftDialog
          file={`${meta.title}.${dil.uzanti}`}
          lostFiles={[`${meta.title}.${dil.uzanti}`]}
          code={readCode}
          restore={false}
          leave={problem.leave}
          profile
          onCancel={() => setProblem(null)}
          onRetry={() => {
            const p = problem;
            setProblem(null);
            void transition(p.run, p.leave, p.ayrilis);
          }}
          onDiscard={(k) => {
            autosave.dispose();
            runner.dispose();
            void finish(k);
          }}
        />
      )}
      {confirm && (
        <Dialog
          titleId="pb-project-confirm"
          className="pb-exit"
          onClose={() => setConfirm(null)}
        >
          <h2 id="pb-project-confirm">
            {confirm.kind === "reset"
              ? cev("Başlangıç koduna dönülsün mü?")
              : confirm.kind === "restore"
                ? cev('"{0}" geri yüklensin mi?', confirm.version.name)
                : cev("Örnek çözüm açılsın mı?")}
          </h2>
          <p className="pb-dialog-text">
            {confirm.kind === "solution"
              ? cev(
                  "Örnek çözüm ayrı bir alanda, salt okunur gösterilir. Kodun değişmez. Önce kendin denemek öğrenmeyi güçlendirir.",
                )
              : cev(
                  "Şu anki kodun silinmez: sürüm geçmişine kurtarma sürümü olarak kaydedilir ve istediğinde geri yüklenebilir.",
                )}
          </p>
          <div className="pb-exit-actions">
            <button
              type="button"
              className="pb-button"
              onClick={() => setConfirm(null)}
            >
              {cev("Vazgeç")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => {
                const c = confirm;
                setConfirm(null);
                if (c.kind === "solution") return openHelp(6);
                if (c.kind === "reset")
                  return void replaceSaved(
                    starter,
                    cev(
                      "Başlangıca dönmeden önce · {0}",
                      time(new Date().toISOString()),
                    ),
                  );
                void replaceSaved(
                  c.version.id,
                  cev(
                    "Geri yüklemeden önce · {0}",
                    time(new Date().toISOString()),
                  ),
                );
              }}
            >
              {confirm.kind === "solution"
                ? cev("Çözümü aç")
                : confirm.kind === "reset"
                  ? cev("Başlangıca dön")
                  : cev("Geri yükle")}
            </button>
          </div>
        </Dialog>
      )}
      {naming !== null && (
        <Dialog
          titleId="pb-project-name"
          className="pb-exit"
          onClose={() => setNaming(null)}
        >
          <h2 id="pb-project-name">{cev("Sürüm olarak kaydet")}</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const name = naming.trim();
              if (!name) return;
              setNaming(null);
              void transition(async () => {
                const v = await createVersion(
                  session,
                  meta.id,
                  "elle",
                  name,
                  readCode(),
                );
                setVersions((list) => [v, ...list]);
                setNotice(cev('"{0}" sürümü kaydedildi.', v.name));
              });
            }}
          >
            <label className="pb-project-field">
              <span>{cev("Sürüm adı")}</span>
              <input
                autoFocus
                maxLength={80}
                value={naming}
                onChange={(e) => setNaming(e.target.value)}
              />
            </label>
            <div className="pb-exit-actions">
              <button
                type="button"
                className="pb-button"
                onClick={() => setNaming(null)}
              >
                {cev("Vazgeç")}
              </button>
              <button
                type="submit"
                className="pb-button pb-button-primary"
                disabled={!naming.trim()}
              >
                {cev("Kaydet")}
              </button>
            </div>
          </form>
        </Dialog>
      )}
      {viewing && (
        <Dialog
          titleId="pb-project-view"
          className="pb-exit pb-project-view"
          onClose={() => setViewing(null)}
        >
          <h2 id="pb-project-view">{viewing.version.name}</h2>
          <p className="pb-dialog-text">
            {cev(
              "{0} sürüm · {1} · salt okunur",
              KIND_LABELS[viewing.version.kind],
              time(viewing.version.createdAt),
            )}
          </p>
          <CodeLines lines={viewing.code.split(/\r\n|\r|\n/)} />
          <div className="pb-exit-actions">
            <button
              type="button"
              className="pb-button"
              onClick={() => setViewing(null)}
            >
              {cev("Kapat")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => {
                const v = viewing.version;
                setViewing(null);
                setConfirm({ kind: "restore", version: v });
              }}
            >
              {cev("Geri yükle…")}
            </button>
          </div>
        </Dialog>
      )}
    </Shell>
  );
}

function CodeLines({ lines }: { lines: string[] }) {
  return (
    <ol className="pb-code" aria-label={cev("Kod")}>
      {lines.map((l, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
        <li key={i}>
          <code>{l || " "}</code>
        </li>
      ))}
    </ol>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="pb-project-table">
      <table className="pb-table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.join("|")}>
              {r.map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: sütunlar sabit sırada
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Mark = ({ ok }: { ok: boolean | undefined }) =>
  ok === undefined ? (
    <span className="pb-req-mark">·</span>
  ) : ok ? (
    <span
      className="pb-req-mark pb-req-ok"
      role="img"
      aria-label={cev("Geçti")}
    >
      ✓
    </span>
  ) : (
    <span
      className="pb-req-mark pb-req-bad"
      role="img"
      aria-label={cev("Geçmedi")}
    >
      ✗
    </span>
  );

/** Kod, projenin ilk görünür durumunun girdisi ve veri dosyalarıyla birlikte taşınır. */
const ilkDurum = (m: ProjectMeta, c: ProjectContent, kod: string) => {
  const s = (c.evaluation as MetinDegerlendirme).senaryolar[0];
  return {
    ad: m.title,
    kod,
    girdi: s?.girdi ?? "",
    yerel: { ...s?.dosyalar },
  };
};
/** Projedeki kodun kopyasını, aynı dilin laboratuvarına taşır. */
const LABLAR: Partial<
  Record<
    ProjectMeta["language"],
    {
      ekran: "jslab" | "pylab" | "clab" | "devrelab";
      tasi: (m: ProjectMeta, c: ProjectContent, kod: string) => void;
    }
  >
> = {
  javascript: {
    ekran: "jslab",
    tasi: (m, c, kod) =>
      laboratuvaraTasi({
        ad: m.title,
        kod,
        html:
          (c.evaluation as JsDegerlendirme).sinamalar.find((s) => s.html)
            ?.html ?? "",
        girdi: "",
      }),
  },
  arduino: {
    ekran: "devrelab",
    tasi: (_, c, kod) =>
      devreTasi({ sahne: (c.evaluation as ArduinoDegerlendirme).sahne, kod }),
  },
  python: {
    ekran: "pylab",
    tasi: (m, c, kod) => kodLabaTasi("python", ilkDurum(m, c, kod)),
  },
  c: {
    ekran: "clab",
    tasi: (m, c, kod) => kodLabaTasi("c", ilkDurum(m, c, kod)),
  },
};

/** Elektronik projesinin sabit devresi; bağlantılar okunur, değiştirilmez. */
function ProjeDevresi({ sahneId }: { sahneId: string }) {
  const s = devreSahnesi(sahneId);
  if (!s) return null;
  return (
    <section className="pb-card-section">
      <h2>{cev("Devre")}</h2>
      <figure className="pb-dv-ders">
        <Sema
          ad={cev("Devre: {0}", s.ad)}
          devre={s.devre}
          cozum={null}
          onBasili={() => {}}
        />
        <figcaption>{s.gorev}</figcaption>
      </figure>
    </section>
  );
}

function TaskPanel({
  content,
  reqState,
  onLesson,
  not,
}: {
  content: ProjectContent;
  reqState: Map<string, boolean>;
  onLesson: (id: string) => void;
  /** Öğrencinin teslim notu; yalnız kayıtlı profilde. */
  not?: ReactNode;
}) {
  return (
    <div className="pb-project-task">
      <section className="pb-card-section">
        <h2>{cev("Senaryo")}</h2>
        <p>{content.scenario}</p>
        {content.duration && (
          <p className="pb-project-sub">
            {cev("Tahmini süre: {0}", content.duration)}
          </p>
        )}
      </section>
      <section className="pb-card-section">
        <h2>{cev("Görev")}</h2>
        {content.problem.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
      {content.language === "arduino" && (
        <ProjeDevresi
          sahneId={(content.evaluation as ArduinoDegerlendirme).sahne}
        />
      )}
      <section className="pb-card-section">
        <h2>{cev("Hedefler")}</h2>
        <ul>
          {content.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </section>
      <section className="pb-card-section">
        <h2>{cev("Gereksinimler")}</h2>
        <ul className="pb-req-list">
          {content.requirements.map((r) => (
            <li key={r.id}>
              <Mark ok={reqState.get(r.id)} />
              <span>{r.text}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="pb-card-section">
        <h2>{cev("Giriş ve çıkış")}</h2>
        <p className="pb-project-sub">{cev("Giriş")}</p>
        <ul>
          {content.io.inputs.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="pb-project-sub">{cev("Çıkış")}</p>
        <ul>
          {content.io.outputs.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>
      <section className="pb-card-section">
        <h2>{content.layoutTitle ?? cev("Bellek ve portlar")}</h2>
        <Table {...content.layout} />
        <p className="pb-project-sub">{cev("İzin verilen değişiklikler")}</p>
        <ul>
          {content.allowed.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="pb-project-sub">{cev("Bitiş")}</p>
        <p>{content.finish}</p>
      </section>
      <section className="pb-card-section">
        <h2>{cev("Ara hedefler")}</h2>
        <ol className="pb-req-list">
          {content.milestones.map((m) => {
            const states = m.requirements.map((r) => reqState.get(r));
            const ok = states.some((s) => s === undefined)
              ? undefined
              : states.every(Boolean);
            return (
              <li key={m.title}>
                <Mark ok={ok} />
                <span>
                  <strong>{m.title}</strong> {m.text}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
      {content.examples.map((e) => (
        <section key={e.title} className="pb-card-section">
          <h2>{e.title}</h2>
          <Table {...e.table} />
        </section>
      ))}
      {content.mistakes && (
        <section className="pb-card-section">
          <h2>{cev("Sık yapılan hatalar")}</h2>
          <ul className="pb-project-explained">
            {content.mistakes.map((m) => (
              <li key={m.wrong}>
                <code>{m.wrong}</code>
                <span>{m.why}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {not && (
        <section className="pb-card-section">
          <h2>{cev("Teslim notu")}</h2>
          <p>
            {cev(
              "Projeyi bitirince neyi nasıl çözdüğünü, neyin zorladığını ve neyi geliştireceğini kendi cümlelerinle yaz.",
            )}
          </p>
          {not}
        </section>
      )}
      <section className="pb-card-section">
        <h2>{cev("İlgili dersler")}</h2>
        <ul className="pb-project-links">
          {content.related.map((l) => (
            <li key={l.lessonId}>
              <button
                type="button"
                className="pb-link"
                onClick={() => onLesson(l.lessonId)}
              >
                {l.title}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="pb-card-section">
        <h2>{cev("Kaynaklar")}</h2>
        <ul>
          {content.sources.map((s) => (
            <li key={s.where}>{`${s.title}: ${s.where}`}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const STATUS_TEXT: Record<EvalReport["status"], string> = {
  passed: cev("Geçti"),
  failed: cev("Geçmedi"),
  error: cev("Hata"),
  cancelled: cev("Durduruldu"),
  timeout: cev("Süre aşıldı"),
  limit: cev("Sınır aşıldı"),
};

function ResultsPanel({
  report,
  running,
  content,
  reqState,
  completed,
  last,
  onCase,
}: {
  report: EvalReport | null;
  running: EvalMode | null;
  content: ProjectContent;
  reqState: Map<string, boolean>;
  completed: boolean;
  last: ReturnType<typeof summarize> | null;
  onCase: (i: number) => void;
}) {
  const failures = report
    ? [
        ...new Set(
          report.cases.flatMap((c) => c.failures.map((f) => f.message)),
        ),
      ]
    : [];
  return (
    <section className="pb-card-section" aria-live="polite">
      <h2>{cev("Değerlendirme")}</h2>
      <p className="pb-project-model">
        {ORTAM_NOTU[content.language as DegerlendirilenDil]}
      </p>
      {completed && (
        <p>
          <span className="pb-badge pb-badge-done">
            {cev("Proje tamamlandı")}
          </span>{" "}
          {cev("Bu işaret önceki başarıyı da kapsar.")}
        </p>
      )}
      {running ? (
        <p role="status">{cev("Değerlendiriliyor…")}</p>
      ) : report ? (
        <>
          <p>
            <strong>{STATUS_TEXT[report.status]}</strong> · {report.message}
          </p>
          {report.total > 0 && (
            <p className="pb-project-sub">
              {cev(
                "{0}/{1} sınama · {2} ms",
                report.passed,
                report.total,
                Math.round(report.ms),
              )}
            </p>
          )}
          {reqState.size > 0 && (
            <ul className="pb-req-list">
              {content.requirements
                .filter((r) => reqState.has(r.id))
                .map((r) => (
                  <li key={r.id}>
                    <Mark ok={reqState.get(r.id)} />
                    <span>{r.text}</span>
                  </li>
                ))}
            </ul>
          )}
          {failures.length > 0 && (
            <>
              <p className="pb-project-sub">{cev("Görülen sorunlar")}</p>
              <ul className="pb-project-fails">
                {failures.slice(0, 8).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </>
          )}
          {report.cases.some((c) => !c.passed) && (
            <button
              type="button"
              className="pb-link"
              onClick={() => onCase(report.cases.findIndex((c) => !c.passed))}
            >
              {cev("İlk geçmeyen sınamaya git")}
            </button>
          )}
        </>
      ) : last ? (
        <p>
          {cev(
            "Son tam değerlendirme: {0}/{1} sınama geçti · {2}",
            last.gecen,
            last.toplam,
            new Date(last.zaman).toLocaleString(yerel(), {
              dateStyle: "short",
              timeStyle: "short",
            }),
          )}
        </p>
      ) : (
        <p>{cev("Henüz değerlendirme yapılmadı.")}</p>
      )}
    </section>
  );
}

const HELP_TITLES = [
  cev("Küçük ipucu"),
  "Kavramsal ipucu",
  cev("İlgili dersler"),
  cev("Algoritma mantığı"),
  cev("Sözde kod"),
  cev("Örnek çözüm"),
  cev("Satır satır açıklamalı çözüm"),
];

function HelpPanel({
  content,
  level,
  onLesson,
  onOpen,
}: {
  content: ProjectContent;
  level: number;
  onLesson: (id: string) => void;
  onOpen: (level: number) => void;
}) {
  const h = content.help;
  const body = (lv: number) => {
    switch (lv) {
      case 1:
        return <p>{h.hint}</p>;
      case 2:
        return h.concept.map((c) => <p key={c}>{c}</p>);
      case 3:
        return (
          <>
            <p>{h.lessonsNote}</p>
            <ul className="pb-project-links">
              {content.related.map((l) => (
                <li key={l.lessonId}>
                  <button
                    type="button"
                    className="pb-link"
                    onClick={() => onLesson(l.lessonId)}
                  >
                    {l.title}
                  </button>
                </li>
              ))}
            </ul>
          </>
        );
      case 4:
        return (
          <ol>
            {h.algorithm.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        );
      case 5:
        return <CodeLines lines={h.pseudocode} />;
      case 6:
        return (
          <>
            <p className="pb-project-sub">
              {cev(
                "Salt okunur. Kodun değiştirilmedi; doğru başka çözümler de kabul edilir.",
              )}
            </p>
            <CodeLines lines={h.solution} />
          </>
        );
      default:
        return (
          <ul className="pb-project-explained">
            {h.explained.map((e) => (
              <li key={e.line}>
                <code>{`${e.line}. ${h.solution[e.line - 1]?.trim() ?? ""}`}</code>
                <span>{e.text}</span>
              </li>
            ))}
          </ul>
        );
    }
  };
  return (
    <section className="pb-card-section">
      <h2>{cev("Yardım")}</h2>
      <p className="pb-project-sub">
        {cev(
          "Yardımlar sırayla açılır. Açtığın düzey bu profilde saklanır; puan ya da ceza yoktur.",
        )}
      </p>
      {HELP_TITLES.slice(0, level).map((t, i) => (
        <details key={t} className="pb-project-help" open={i === level - 1}>
          <summary>{`${i + 1}. ${t}`}</summary>
          {body(i + 1)}
        </details>
      ))}
      {level < HELP_TITLES.length && (
        <button
          type="button"
          className="pb-button"
          onClick={() => onOpen(level + 1)}
        >
          {cev("{0}. yardımı aç: {1}", level + 1, HELP_TITLES[level])}
        </button>
      )}
    </section>
  );
}

function BottomPanel({
  tab,
  onTab,
  problems,
  report,
  caseIndex,
  onCase,
  versions,
  durumSekmesi,
  onGoTo,
  onView,
  onRestore,
}: {
  tab: BottomTab;
  onTab: (t: BottomTab) => void;
  problems: Problem[];
  report: EvalReport | null;
  caseIndex: number;
  onCase: (i: number) => void;
  versions: VersionMeta[];
  /** Yazmaç ve bellek sekmesi yalnız Assembly projelerinde vardır. */
  durumSekmesi: boolean;
  onGoTo: (line: number) => void;
  onView: (v: VersionMeta) => void;
  onRestore: (v: VersionMeta) => void;
}) {
  const cases = report?.cases ?? [];
  const selected = cases[caseIndex];
  const visible = cases.filter((c) => !c.hidden);
  const shownCase = selected && !selected.hidden ? selected : visible[0];
  const tabs: [BottomTab, string][] = [
    ["problems", cev("Sorunlar ({0})", problems.length)],
    [
      "cases",
      cev(
        "Sınamalar{0}",
        report?.total ? ` (${report.passed}/${report.total})` : "",
      ),
    ],
    ...(durumSekmesi
      ? ([["state", cev("Yazmaç ve bellek")]] as [BottomTab, string][])
      : []),
    ["versions", cev("Sürümler ({0})", versions.length)],
  ];
  return (
    <div className="pb-bottom">
      <div className="pb-tabs" role="tablist" aria-label={cev("Alt panel")}>
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="pb-tab"
            aria-selected={tab === id}
            onClick={() => onTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="pb-tabpanel" role="tabpanel">
        {tab === "problems" &&
          (problems.length ? (
            <ul className="pb-problems">
              {problems.map((p) => (
                <li key={`${p.line}:${p.message}`}>
                  {p.line > 0 ? (
                    <button
                      type="button"
                      className="pb-link"
                      onClick={() => onGoTo(p.line)}
                    >
                      {cev("Satır {0}", p.line)}
                    </button>
                  ) : (
                    <span className="pb-project-sub">{cev("Genel")}</span>
                  )}{" "}
                  {p.message}
                </li>
              ))}
            </ul>
          ) : (
            <p className="pb-project-sub">{cev("Sorun yok.")}</p>
          ))}
        {tab === "cases" &&
          (cases.length ? (
            <ul className="pb-project-cases">
              {cases.map((c, i) => (
                <li
                  key={c.id}
                  aria-current={i === caseIndex ? "true" : undefined}
                >
                  <button
                    type="button"
                    className="pb-link"
                    onClick={() => onCase(i)}
                  >
                    <Mark ok={c.passed} />{" "}
                    {c.hidden ? cev("Gizli sınama · {0}", c.group) : c.title}
                  </button>
                  {i === caseIndex && (
                    <div className="pb-project-case">
                      {c.error && (
                        <p>
                          {cev("Satır {0}: {1}", c.error.line, c.error.message)}
                        </p>
                      )}
                      {c.failures.map((f) => (
                        <p key={f.message}>{f.message}</p>
                      ))}
                      {c.shown && (
                        <dl className="pb-facts">
                          {c.shown.map((s) => (
                            <div key={s.label}>
                              <dt>{s.label}</dt>
                              <dd>{s.value}</dd>
                            </div>
                          ))}
                          {c.outputs?.map((o) => (
                            <div key={o.port}>
                              <dt>{cev("Port {0} çıktısı", o.port)}</dt>
                              <dd>{o.values.join(" ") || "—"}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {c.hidden && (
                        <p className="pb-project-sub">
                          {cev("Gizli sınamanın verisi gösterilmez.")}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="pb-project-sub">
              {cev(
                'Sınama sonuçları için "Örnekleri dene" ya da "Projeyi değerlendir".',
              )}
            </p>
          ))}
        {tab === "state" &&
          (shownCase?.state ? (
            <>
              <p className="pb-project-sub">
                {cev("Eğitim modelinin son durumu · {0}", shownCase.title)}
              </p>
              <dl className="pb-facts pb-project-regs">
                {shownCase.state.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="pb-project-sub">
              {cev(
                "Görünür bir örnek çalıştırınca son yazmaç değerleri burada görünür.",
              )}
            </p>
          ))}
        {tab === "versions" &&
          (versions.length ? (
            <ul className="pb-project-versions">
              {versions.map((v) => (
                <li key={v.id}>
                  <span>
                    <strong>{v.name}</strong>
                    <span className="pb-project-sub">
                      {cev(
                        " · {0} · {1} · {2} karakter",
                        KIND_LABELS[v.kind],
                        time(v.createdAt),
                        v.chars,
                      )}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => onView(v)}
                  >
                    {cev("Görüntüle")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => onRestore(v)}
                  >
                    {cev("Geri yükle…")}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pb-project-sub">
              {cev(
                'Henüz sürüm yok. Editör menüsündeki "Sürüm olarak kaydet" ile adlandırılmış sürüm oluşturabilirsin.',
              )}
            </p>
          ))}
      </div>
    </div>
  );
}
