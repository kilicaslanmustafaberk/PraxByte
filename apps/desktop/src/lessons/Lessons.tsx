import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { uygulamadanCik } from "../app/cikis";
import {
  kaydet,
  kaydirmaVer,
  merkezSekmesi,
  useGecmisState,
} from "../app/gecmis";
import { ornekIste } from "../app/labOrnek";
import { navigate } from "../app/navigation";
import { IN_TAURI } from "../app/platform";
import { type Screen, Shell } from "../app/Shell";
import { getSettings } from "../app/settingsStore";
import { dersKaydirmasiAl, dersteAcmaKaydet } from "../cpplab/dersBagi.ts";
import { cev, metinler } from "../dil";
import { listNotes, type NoteSummary } from "../notes/api";
import { useYardimBaglami } from "../ogretmen/baglam";
import type { SessionKey } from "../profile/api";
import { leaveProfile, useProfileState } from "../profile/store";
import { listProjects, type ProjectSummary } from "../projects/api";
import { projectMeta } from "../projects/catalog";
import { DraftDialog, type LeaveKind } from "../prototype/DraftDialog";
import type { EgitimBolumu, MerkezSekmesi } from "../session";
import { writeSession } from "../session";
import type { LessonProgress } from "./api";
import { CATALOG, dersDili, type LessonMeta } from "./catalog";
import { type AramaSecimi, aramaVar, BOS_ARAMA, DersArama } from "./DersArama";
import { DersDenetimleri, DersEkrani, useDersKabugu } from "./DersEkrani";
import DersNotu, { type NotKapisi } from "./DersNotu";
import { dersinUstu } from "./dersDuzeni";
import { type Dizin, dizinYukle } from "./dizin";
import {
  type DersOzeti,
  dersOzetleri,
  type OgrenmeDurumu,
  sonDersler,
} from "./durum";
import { EgitimAna } from "./EgitimAna";
import { egitimDurumu } from "./egitimDurumu";
import { type Egitim, egitimBul } from "./egitimler";
import { ETKILESIMLI } from "./etkilesim/dersler";
import { karsilastirmaBaslangici } from "./Karsilastirma";
import { Merkez } from "./Merkez";
import { useOgrenme } from "./ogrenme";
import { dersOrnekleri } from "./ornekler";
import { sozlukBaslangici } from "./sozlukDurumu";
import type { LessonContent } from "./types";
import { useKonum } from "./useKonum";
import "./dersler.css";

const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };
const NONE: LessonProgress = { completed: false, review: false };

const Ilerleme = lazy(() => import("./Ilerleme"));
const Karsilastirma = lazy(() => import("./Karsilastirma"));
const Pratik = lazy(() => import("./Pratik"));
const HataRehberi = lazy(() => import("./HataRehberi"));
const AlgoritmaKarsilastirma = lazy(() => import("./AlgoritmaKarsilastirma"));
const BellekAdresi = lazy(() => import("./BellekAdresi"));
const KonsolSekilleri = lazy(() => import("./KonsolSekilleri"));
const SayiDonusturucu = lazy(() => import("./SayiDonusturucu"));
const Sinav = lazy(() => import("./Sinav"));
const WebAraclari = lazy(() => import("../weblab/WebAraclari"));
const Meslekler = lazy(() => import("./Meslekler"));
const Elektronik = lazy(() => import("../lab/Elektronik"));
const SoruBankasi = lazy(() => import("./SoruBankasi"));
const Sozluk = lazy(() => import("./Sozluk"));
const Yanlislar = lazy(() => import("./Yanlislar"));

/** Eğitimler ana sayfasının bölümleri; bütün eğitimleri birlikte kapsar. Ders açıkken gösterilmez. */
const BOLUMLER: [EgitimBolumu, string][] = [
  ["dersler", cev("Eğitimler")],
  ["pratik", cev("Pratik")],
  ["yanlislar", cev("Yanlışlarım")],
  ["ilerleme", cev("İlerleme")],
  ["sozluk", cev("Sözlük")],
  ["karsilastirma", cev("Diller arası")],
  ["meslekler", cev("Meslek görevleri")],
];

/** Son çalışılan derslerin dili; kayıt yoksa ilk dil. */
const sonDil = (d: OgrenmeDurumu) =>
  CATALOG.find((l) => l.id === sonDersler(d)[0]?.lessonId)?.course.id ??
  CATALOG[0]?.course.id ??
  "";

function bolumeGit(alan: HTMLElement | null, bolum: string) {
  const e = [...(alan?.querySelectorAll<HTMLElement>("[data-bolum]") ?? [])];
  const hedef = e.find((x) => x.dataset.bolum === bolum);
  requestAnimationFrame(() => hedef?.scrollIntoView({ block: "start" }));
}

/** Eğitimler. Katalog küçüktür; ders içeriği yalnız açılınca, modül parçası olarak yüklenir. */
export default function Lessons(props: {
  onNavigate: (screen: Screen) => void;
  /** Görsel SQL ortamı (0.8.4); verilmezse bağlantı gösterilmez. */
  onOpenSql?: () => void;
  /** C++ laboratuvarı; verilmezse bağlantı gösterilmez. */
  onOpenCppLab?: () => void;
  /** JavaScript laboratuvarını açar (0.9.5). */
  onOpenJs?: () => void;
  onOpenWeb?: (proje?: string) => void;
  /** Açılışta gösterilecek ders (ör. projeden gelindiyse). */
  lesson?: string;
  preview?: boolean;
  /** Dersten dönülecek proje (0.6C.11). */
  returnTo?: string;
  /** Açılacak bölüm (0.8.7); verilmezse ders listesi. */
  bolum?: EgitimBolumu;
  /** Açılacak eğitim merkezi ve sekmesi (0.9.0); verilmezse bütün eğitimler. */
  egitim?: string;
  sekme?: MerkezSekmesi;
  /** Uygulamalar sekmesinde açılacak çalışma (0.9.5). */
  uygulama?: string;
  /** Ders, son kalınan bölümden açılır (0.8.7C). */
  devam?: boolean;
}) {
  const profile = useProfileState();
  const session = profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION);
  const [open, setOpen] = useState<LessonMeta | null>(
    () => CATALOG.find((l) => l.id === props.lesson) ?? null,
  );
  useEffect(() => {
    if (open && profile.active && !props.preview)
      localStorage.setItem("lesson-" + profile.active.id, open.id);
  }, [open, profile.active, props.preview]);
  const [projects, setProjects] = useState<Record<string, ProjectSummary>>({});
  const returnProject = props.returnTo
    ? projectMeta(props.returnTo)
    : undefined;
  const openProject = (projectId: string) =>
    void gec(() =>
      navigate({
        screen: "project",
        projectId,
        editor: getSettings().editor.kind,
      }),
    );
  const kaydirma = useRef<HTMLDivElement>(null);
  useYardimBaglami(
    () => open && { yer: open.title, dil: dersDili(open.id), ders: open.id },
    [open],
  );
  const [content, setContent] = useState<LessonContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Bulunulan sayfa. Ders açıkken, dersten bir üst düzeye çıkınca dönülecek yerdir. */
  const [yer, setYer] = useState(() => {
    const y = { egitim: egitimBul(props.egitim)?.id, bolum: props.bolum };
    return open && !props.preview
      ? dersinUstu(open, y)
      : { ...y, bolum: y.bolum ?? "dersler" };
  });
  const bolum = yer.bolum;
  const [sekme, setSekme] = useState<MerkezSekmesi>(props.sekme ?? "genel");
  const [dizin, setDizin] = useState<Dizin | null>(null);
  /** Dersten soru bankasına geçilirken seçili gelecek konu. */
  const [soruKonusu, setSoruKonusu] = useState("");
  /** Dersten seçilen uygulamalı çalışma; başka bir sayfaya geçince unutulur. */
  const [calisma, setCalisma] = useState(props.uygulama ?? "");
  // Arama, ders açılıp geri dönülünce korunur.
  const [arama, setArama] = useGecmisState<AramaSecimi>("arama", BOS_ARAMA);
  const [sozlukDurumu, setSozlukDurumu] = useGecmisState("sozluk", () =>
    sozlukBaslangici(),
  );
  const [karsilastirma, setKarsilastirma] = useGecmisState(
    "karsilastirma",
    () => karsilastirmaBaslangici(),
  );
  /** Bütün sayfa değişimleri geçmişe buradan işlenir. */
  const gecisYap = (
    ders: LessonMeta | null,
    y: { egitim?: string; bolum: EgitimBolumu },
    // Merkeze dönüşte öğrencinin bıraktığı sekme açılır.
    t: MerkezSekmesi = (!ders && y.egitim && merkezSekmesi(y.egitim)) || sekme,
  ) => {
    if (!props.preview)
      kaydet({
        screen: "lessons",
        bolum: y.bolum,
        ...(y.egitim ? { egitim: y.egitim, sekme: t } : {}),
        ...(ders ? { lesson: ders.id } : {}),
        ...(props.returnTo ? { returnTo: props.returnTo } : {}),
      });
    // Aynı kaydırma alanı kullanılır; yeni sayfa baştan açılır.
    if (kaydirma.current) kaydirma.current.scrollTop = 0;
    setYer(y);
    setSekme(t);
    setOpen(ders);
    setCalisma("");
  };
  const dersAc = (m: LessonMeta) =>
    void gec(() => gecisYap(m, props.preview ? yer : dersinUstu(m, yer)));
  const ogrenme = useOgrenme(session);
  const progress = useMemo(
    () =>
      Object.fromEntries(
        (ogrenme.durum?.progress ?? []).map((p) => [
          p.lessonId,
          { completed: p.completed, review: p.review },
        ]),
      ),
    [ogrenme.durum],
  );
  const [notlar, setNotlar] = useState<NoteSummary[]>([]);
  const notlariOku = useCallback(() => {
    if (!session) return;
    listNotes(session, false).then(
      (l) => setNotlar(l.notes.filter((n) => n.lessonId)),
      () => setError(cev("Ders notları okunamadı.")),
    );
  }, [session]);
  useEffect(notlariOku, [notlariOku]);
  const notlu = useMemo(
    () => new Set(notlar.flatMap((n) => n.lessonId ?? [])),
    [notlar],
  );
  const notKapisi = useRef<NotKapisi | null>(null);
  const [notSorunu, setNotSorunu] = useState<{
    run: () => void;
    leave?: LeaveKind;
  } | null>(null);
  /** Dersten çıkmadan önce yazılmamış not kaydedilir; kaydedilemezse çıkılmaz. */
  const gec = async (run: () => void, leave?: LeaveKind) => {
    if (notKapisi.current?.bekliyor())
      try {
        await notKapisi.current.yaz();
      } catch {
        setNotSorunu({ run, leave });
        return;
      }
    run();
  };
  const ayril = async (kind: LeaveKind) => {
    if (kind === "exit") {
      await uygulamadanCik();
    } else await leaveProfile();
  };
  const ozetler = useMemo(
    () =>
      dizin && ogrenme.durum
        ? dersOzetleri(ogrenme.durum, dizin)
        : new Map<string, DersOzeti>(),
    [dizin, ogrenme.durum],
  );
  // Açılıştaki konum saklanır; ders okunurken değişen kayıt bu ekranı etkilemez.
  const [acilis, setAcilis] = useState<{
    ders: string;
    bolum: string | null;
  } | null>(null);
  if (open && ogrenme.durum && acilis?.ders !== open.id)
    setAcilis({
      ders: open.id,
      bolum:
        ogrenme.durum.activity.find((a) => a.lessonId === open.id)?.section ??
        null,
    });
  if (!open && acilis) setAcilis(null);
  const hazir = !!open && content?.id === open.id && acilis?.ders === open.id;
  useKonum({
    kap: kaydirma,
    ders: hazir && !props.preview ? open.id : null,
    onceki: acilis?.bolum ?? null,
    ziyaret: ogrenme.ziyaret,
  });
  const devamEdildi = useRef(false);
  useEffect(() => {
    if (!props.devam || !hazir || devamEdildi.current) return;
    devamEdildi.current = true;
    if (acilis?.bolum) bolumeGit(kaydirma.current, acilis.bolum);
  }, [props.devam, hazir, acilis]);

  // C++ laboratuvarından "Derse dön" ile gelindiyse önceki kaydırma konumu geri yüklenir.
  useEffect(() => {
    if (!open || !content) return;
    const y = dersKaydirmasiAl(open.id);
    if (y !== null)
      requestAnimationFrame(() => kaydirmaVer(() => kaydirma.current, y));
  }, [open, content]);
  const cppAc = (ornek: string) => {
    if (!open) return;
    dersteAcmaKaydet({
      ders: open.id,
      ornek,
      kaydirma: kaydirma.current?.scrollTop ?? 0,
    });
    void gec(() =>
      navigate({ screen: "cpplab", editor: getSettings().editor.kind }),
    );
  };

  useEffect(() => {
    setContent(null);
    if (!open) return;
    let live = true;
    open
      .load()
      .then((c) => live && setContent(c))
      .catch(() => live && setError(cev("Ders içeriği yüklenemedi.")));
    return () => {
      live = false;
    };
  }, [open]);

  // Ders dışındaki bölümler dizini kullanır; ders listesi onsuz da açılır.
  useEffect(() => {
    dizinYukle().then(setDizin, () =>
      setError(cev("Eğitim dizini yüklenemedi.")),
    );
  }, []);

  useEffect(() => {
    if (!session) return;
    listProjects(session)
      .then((list) =>
        setProjects(Object.fromEntries(list.map((p) => [p.projectId, p]))),
      )
      .catch(() => setError(cev("Proje durumları okunamadı.")));
  }, [session]);

  const egitim = egitimBul(open?.course.id ?? yer.egitim);
  // Soru bankası ve sınav yalnız bir eğitimin içinden açılır; ana sayfanın bölümleri arasında yer almaz.
  const bolumAdi =
    bolum === "sorular"
      ? metinler().soru.baslik
      : bolum === "sinav"
        ? metinler().sinav.baslik
        : bolum === "hatalar"
          ? metinler().hatalar.baslik
          : bolum === "sayilar"
            ? metinler().sayi.baslik
            : bolum === "web-araclari"
              ? cev("Etkileşimli araçlar")
              : bolum === "elektronik"
                ? cev("Elektronik devreler")
                : bolum === "adresler"
                  ? metinler().adres.baslik
                  : bolum === "algoritmalar"
                    ? metinler().algoritma.baslik
                    : bolum === "sekiller"
                      ? metinler().sekil.baslik
                      : (BOLUMLER.find(([id]) => id === bolum)?.[1] ?? "");
  const sagVar =
    !!open &&
    content?.id === open.id &&
    dersOrnekleri(content, open).length > 0;
  const kabuk = useDersKabugu(
    kaydirma,
    sagVar,
    open && ETKILESIMLI[open.id] ? open.id : undefined,
  );
  if (kabuk.odak && !open) kabuk.odakDegistir();
  const satir = useMemo(
    () =>
      egitim && {
        d: egitimDurumu(egitim, ogrenme.durum),
        ozetler,
        notlu,
      },
    [egitim, ogrenme.durum, ozetler, notlu],
  );
  const merkezAc = (e: Egitim, t: MerkezSekmesi = "genel") =>
    gecisYap(null, { egitim: e.id, bolum: "dersler" }, t);
  const bolumAc = (b: EgitimBolumu) => {
    const e = yer.egitim;
    if (b === "sozluk" && e && sozlukDurumu.dil !== e)
      setSozlukDurumu({ ...sozlukBaslangici(), dil: e });
    setSoruKonusu("");
    gecisYap(null, { ...yer, bolum: b });
  };
  /** Bir üst düzey: ders → merkez ya da bölüm → merkez → Eğitimler → ana sayfa. */
  const ustSayfa = () => {
    if (open) gecisYap(null, yer);
    else if (yer.egitim && bolum !== "dersler")
      gecisYap(null, { ...yer, bolum: "dersler" });
    else if (yer.egitim) gecisYap(null, { bolum: "dersler" }, "genel");
    else props.onNavigate("home");
  };
  const ustAd = open
    ? bolum !== "dersler"
      ? bolumAdi
      : cev("{0} merkezi", egitim?.ad ?? "")
    : yer.egitim
      ? bolum !== "dersler"
        ? cev("{0} merkezi", egitim?.ad ?? "")
        : cev("Eğitimler")
      : cev("ana sayfa");
  const lablar = {
    asm: () => props.onNavigate("lab"),
    cpp: props.onOpenCppLab,
    sql: props.onOpenSql,
    js: props.onOpenJs,
    web: props.onOpenWeb && (() => props.onOpenWeb?.()),
    git: () => props.onNavigate("gitlab"),
    py: () => props.onNavigate("pylab"),
    c: () => props.onNavigate("clab"),
    devre: () => props.onNavigate("devrelab"),
    donanim: () => props.onNavigate("donanimlab"),
  };
  const aramaAlani = (e: Egitim | null) =>
    dizin && (
      <DersArama
        dizin={dizin}
        durum={ogrenme.durum}
        ozetler={ozetler}
        notlu={notlu}
        egitim={e?.id}
        secim={arama}
        setSecim={setArama}
        onDers={dersAc}
        onTerim={(q) => {
          setSozlukDurumu({ ...sozlukBaslangici(q), dil: e?.id ?? "" });
          gecisYap(null, { ...yer, bolum: "sozluk" });
        }}
      />
    );
  const uyarilar = (
    <>
      {(error ?? ogrenme.hata) && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {error ?? ogrenme.hata}
        </p>
      )}
      {returnProject && (
        <p className="pb-notice pb-return" role="note">
          {cev("Proje: {0}. Kodun kaydedildi.", returnProject.title)}
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={() => openProject(returnProject.id)}
          >
            {cev("Projeye dön")}
          </button>
        </p>
      )}
    </>
  );

  return (
    <Shell
      screen="lessons"
      trail={
        open
          ? [cev("Eğitimler"), open.course.title, open.title]
          : [
              cev("Eğitimler"),
              ...(yer.egitim && egitim ? [egitim.ad] : []),
              ...(bolum === "dersler" ? [] : [bolumAdi]),
            ]
      }
      onTrail={(n) =>
        void gec(() =>
          n === 0 || !egitim
            ? gecisYap(null, { bolum: "dersler" }, "genel")
            : gecisYap(null, { egitim: egitim.id, bolum: "dersler" }),
        )
      }
      odak={kabuk.odak}
      onEscape={() => {
        if (!kabuk.odak) return false;
        kabuk.odakDegistir();
        return true;
      }}
      actions={
        open &&
        content &&
        !props.preview && <DersDenetimleri k={kabuk} sagVar={sagVar} />
      }
      unsavedFiles={() => []}
      onLeave={(kind) => void gec(() => void ayril(kind), kind)}
      onGecis={(run) => void gec(run)}
      onBack={() => void gec(ustSayfa)}
      backLabel={cev("Geri: {0}", ustAd)}
      // K45: raydaki Eğitimler simgesi bir üst düzeye, en son bütün eğitimlere döndürür.
      onNavigate={(s) =>
        void gec(() => {
          if (s !== "lessons") props.onNavigate(s);
          else if (open || yer.egitim) ustSayfa();
          else gecisYap(null, { bolum: "dersler" });
        })
      }
      status={
        session ? undefined : (
          <span>
            {cev("Profilsiz kullanımda ilerleme işaretleri saklanmaz.")}
          </span>
        )
      }
    >
      {open && content && egitim && satir ? (
        <DersEkrani
          key={open.id}
          k={kabuk}
          kap={kaydirma}
          egitim={egitim}
          satir={satir}
          ust={uyarilar}
          meta={open}
          lesson={content}
          progress={progress[open.id] ?? NONE}
          canMark={!!session}
          onMark={(c) => ogrenme.isaretle(open.id, c)}
          onDers={dersAc}
          onMerkez={() =>
            void gec(() =>
              gecisYap(null, { egitim: egitim.id, bolum: "dersler" }),
            )
          }
          onOpenSql={
            props.onOpenSql && (() => void gec(() => props.onOpenSql?.()))
          }
          onOpenJs={
            props.preview || !props.onOpenJs
              ? undefined
              : () => void gec(() => props.onOpenJs?.())
          }
          onOpenWeb={
            props.preview || !props.onOpenWeb
              ? undefined
              : () => void gec(() => props.onOpenWeb?.())
          }
          onOpenGit={
            props.preview
              ? undefined
              : () => void gec(() => props.onNavigate("gitlab"))
          }
          onOpenKod={
            props.preview ||
            !["py", "c", "devre", "donanim"].includes(egitim.lab?.tur ?? "")
              ? undefined
              : () =>
                  void gec(() =>
                    props.onNavigate(
                      egitim.lab?.tur === "c"
                        ? "clab"
                        : egitim.lab?.tur === "devre"
                          ? "devrelab"
                          : egitim.lab?.tur === "donanim"
                            ? "donanimlab"
                            : "pylab",
                    ),
                  )
          }
          gecmis={ogrenme.durum?.history ?? null}
          kalinan={acilis?.bolum ?? null}
          onBolum={(b) => bolumeGit(kaydirma.current, b)}
          yerImi={
            session
              ? !!ogrenme.durum?.activity.find((a) => a.lessonId === open.id)
                  ?.bookmark
              : null
          }
          onYerImi={(acik) => ogrenme.yerImi(open.id, acik)}
          not={
            session &&
            !props.preview && (
              <DersNotu
                key={`${session.profileId}-${open.id}`}
                session={session}
                ders={open}
                notlar={notlar.filter((n) => n.lessonId === open.id)}
                kapi={notKapisi}
                onDegisti={notlariOku}
                onNotDefteri={() => void gec(() => props.onNavigate("notes"))}
              />
            )
          }
          onOpenCpp={session && IN_TAURI ? cppAc : undefined}
          onOpenCppDosya={
            session && !props.preview && props.onOpenCppLab
              ? () => void gec(() => props.onOpenCppLab?.())
              : undefined
          }
          onOpenAsm={
            props.preview
              ? undefined
              : (ornek) => {
                  ornekIste("lab", ornek);
                  void gec(() => props.onNavigate("lab"));
                }
          }
          onOpenGorsel={
            props.preview || !props.onOpenSql
              ? undefined
              : (vt, ornek) => {
                  writeSession("praxbyte.sqlgorsel", { vt, ornek });
                  void gec(() => props.onOpenSql?.());
                }
          }
          onSorular={
            props.preview
              ? undefined
              : () =>
                  void gec(() => {
                    setSoruKonusu(open.module.code);
                    gecisYap(null, {
                      egitim: open.course.id,
                      bolum: "sorular",
                    });
                  })
          }
          onCalisma={
            props.preview
              ? undefined
              : (id) =>
                  void gec(() => {
                    gecisYap(
                      null,
                      { egitim: open.course.id, bolum: "dersler" },
                      "uygulamalar",
                    );
                    setCalisma(id);
                  })
          }
          onKarsilastir={
            props.preview
              ? undefined
              : (id) =>
                  void gec(() => {
                    setKarsilastirma({ ...karsilastirma, id });
                    gecisYap(null, {
                      egitim: open.course.id,
                      bolum: "karsilastirma",
                    });
                  })
          }
          onAttempt={(exerciseId, generator, y) =>
            ogrenme.deneme({
              lessonId: open.id,
              exerciseId,
              generator,
              ...y,
            })
          }
        />
      ) : (
        <div className="pb-lessons" ref={kaydirma}>
          {uyarilar}
          {!open && !yer.egitim && !props.preview && (
            <nav
              className="pb-egitim-bolumleri"
              aria-label={cev("Eğitim bölümleri")}
            >
              {BOLUMLER.map(([id, ad]) => (
                <button
                  key={id}
                  type="button"
                  aria-current={bolum === id ? "page" : undefined}
                  onClick={() => bolumAc(id)}
                >
                  {ad}
                </button>
              ))}
            </nav>
          )}
          {open ? (
            <p className="pb-bos pb-bekle" role="status">
              {cev("Ders yükleniyor…")}
            </p>
          ) : bolum !== "dersler" ? (
            dizin && ogrenme.durum ? (
              <Suspense
                fallback={
                  <p className="pb-lesson-page pb-bekle" role="status">
                    {cev("Bölüm yükleniyor…")}
                  </p>
                }
              >
                {bolum === "pratik" && (
                  <Pratik
                    session={session}
                    dizin={dizin}
                    ogrenme={ogrenme}
                    dil={yer.egitim ?? sonDil(ogrenme.durum)}
                    onDers={dersAc}
                    onYanlislar={() => bolumAc("yanlislar")}
                  />
                )}
                {bolum === "ilerleme" && (
                  <Ilerleme
                    profil={session?.profileId ?? "onizleme"}
                    dizin={dizin}
                    durum={ogrenme.durum}
                    ozetler={ozetler}
                    projeler={projects}
                    dil={yer.egitim ?? sonDil(ogrenme.durum)}
                    onDers={dersAc}
                  />
                )}
                {bolum === "sozluk" && (
                  <Sozluk
                    profil={session?.profileId ?? "onizleme"}
                    dizin={dizin}
                    durum={sozlukDurumu}
                    setDurum={setSozlukDurumu}
                    kap={kaydirma}
                    onDers={dersAc}
                  />
                )}
                {bolum === "karsilastirma" && (
                  <Karsilastirma
                    durum={karsilastirma}
                    setDurum={setKarsilastirma}
                    onDers={dersAc}
                  />
                )}
                {bolum === "sorular" && (
                  <SoruBankasi
                    key={yer.egitim}
                    dil={yer.egitim ?? sonDil(ogrenme.durum)}
                    konu={soruKonusu}
                    bitenler={(ogrenme.durum?.progress ?? [])
                      .filter((p) => p.completed)
                      .map((p) => p.lessonId)}
                    onDers={dersAc}
                    onSinav={() => bolumAc("sinav")}
                  />
                )}
                {bolum === "hatalar" && (
                  <HataRehberi
                    profil={session?.profileId ?? "onizleme"}
                    key={yer.egitim}
                    dil={yer.egitim ?? sonDil(ogrenme.durum)}
                    onDers={dersAc}
                  />
                )}
                {bolum === "sayilar" && <SayiDonusturucu />}
                {bolum === "algoritmalar" && <AlgoritmaKarsilastirma />}
                {bolum === "sekiller" && <KonsolSekilleri />}
                {bolum === "adresler" && <BellekAdresi />}
                {bolum === "web-araclari" && <WebAraclari onLab={lablar.web} />}
                {bolum === "elektronik" && <Elektronik onLab={lablar.asm} />}
                {bolum === "meslekler" && (
                  <Meslekler
                    onCalisma={(egitim, id) => {
                      gecisYap(
                        null,
                        { egitim, bolum: "dersler" },
                        "uygulamalar",
                      );
                      setCalisma(id);
                    }}
                    onWeb={props.onOpenWeb}
                  />
                )}
                {bolum === "sinav" && (
                  <Sinav
                    key={yer.egitim}
                    dizin={dizin}
                    ogrenme={ogrenme}
                    dil={yer.egitim ?? sonDil(ogrenme.durum)}
                    onDers={dersAc}
                    onCalisma={(id) => {
                      gecisYap(
                        null,
                        {
                          egitim:
                            yer.egitim ??
                            (ogrenme.durum ? sonDil(ogrenme.durum) : undefined),
                          bolum: "dersler",
                        },
                        "uygulamalar",
                      );
                      setCalisma(id);
                    }}
                    onKarsilastir={(id) => {
                      setKarsilastirma({ ...karsilastirma, id });
                      gecisYap(null, { ...yer, bolum: "karsilastirma" });
                    }}
                  />
                )}
                {bolum === "yanlislar" && (
                  <Yanlislar
                    dizin={dizin}
                    ogrenme={ogrenme}
                    dil={yer.egitim ?? ""}
                    onDers={dersAc}
                    onPratik={() => bolumAc("pratik")}
                  />
                )}
              </Suspense>
            ) : (
              <p className="pb-lesson-page pb-bekle" role="status">
                {cev("Bölüm yükleniyor…")}
              </p>
            )
          ) : egitim && yer.egitim ? (
            <Merkez
              key={egitim.id}
              egitim={egitim}
              sekme={sekme}
              onSekme={(t) => gecisYap(null, yer, t)}
              durum={ogrenme.durum}
              dizin={dizin}
              ozetler={ozetler}
              notlu={notlu}
              projeler={projects}
              kayitli={!!session}
              arama={aramaAlani(egitim)}
              listeyiGizle={aramaVar(arama)}
              onDers={dersAc}
              onProje={openProject}
              onBolum={bolumAc}
              onLab={egitim.lab && lablar[egitim.lab.tur]}
              calisma={calisma || undefined}
              onCalisma={(id) => {
                gecisYap(null, yer, "uygulamalar");
                setCalisma(id);
              }}
            />
          ) : (
            <EgitimAna
              durum={ogrenme.durum}
              sorgu={arama.sorgu}
              arama={aramaAlani(null)}
              onEgitim={(e) => {
                setArama(BOS_ARAMA);
                merkezAc(e);
              }}
              onDers={dersAc}
            />
          )}
        </div>
      )}
      {notSorunu && (
        <DraftDialog
          noun="not"
          file={cev("Ders notu: {0}", open?.title ?? "")}
          lostFiles={[cev("Ders notu: {0}", open?.title ?? "")]}
          code={() => notKapisi.current?.metin() ?? ""}
          restore={false}
          leave={notSorunu.leave}
          profile
          onCancel={() => setNotSorunu(null)}
          onRetry={() => {
            const s = notSorunu;
            setNotSorunu(null);
            void gec(s.run, s.leave);
          }}
          onDiscard={(kind) => void ayril(kind)}
        />
      )}
    </Shell>
  );
}
