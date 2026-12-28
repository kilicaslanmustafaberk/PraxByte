import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { uygulamadanCik } from "../app/cikis";
import { CikisSirasi } from "../app/cikisSirasi.ts";
import { modalOpen } from "../app/escape";
import { sonrakiGecis, useEkranKaydi, useGecmisState } from "../app/gecmis";
import { hataMetni } from "../app/hataMetni";
import { istenenOrnek, ornekIstegiSil } from "../app/labOrnek";
import { navigate, viewFor } from "../app/navigation";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { getSettings, useSettings } from "../app/settingsStore";
import { CIzPaneli, type CIzSonucu, izlenemezMetni } from "../bellek/CIzPaneli";
import { IzlenemezC, type IzNedeni } from "../bellek/cIzle";
import { cppIzCoz } from "../bellek/cppIzCoz";
import { izliCpp } from "../bellek/cppIzle";
import { GorevKarti, GorevListesi } from "../bellek/GorevKarti";
import { BilesenDugmesi } from "../bilesen/BilesenDugmesi";
import { usePaketSurumu } from "../bilesen/olay";
import { cev } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import {
  type CodeEditor,
  type CursorPosition,
  type Diagnostic,
  EDITOR_LABELS,
  type EditorEvents,
  type EditorKind,
  type EditorModule,
  type EditorOptions,
} from "../editor/types";
import { LabGorunum } from "../lab/LabGorunum";
import { CATALOG } from "../lessons/catalog";
import { diziAnlatimi, diziGozlemi } from "../lessons/diziGozlemi.ts";
import { hataSay } from "../lessons/hataSayaci.ts";
import { useYardimBaglami } from "../ogretmen/baglam";
import { leaveProfile, useProfileState } from "../profile/store";
import { projectMeta } from "../projects/catalog";
import { EditorHost } from "../prototype/EditorHost";
import { Splitter } from "../prototype/Splitter";
import { Guide } from "../Tour";
import { Icon, type IconName } from "../ui/icons";
import { type CppAkis, CppServisi } from "./api.ts";
import {
  type Asama,
  calismaDurumu,
  cikisKodu,
  derlemeDurumu,
  eksikKuyruk,
  eskiYanitMi,
  hataBasligi,
  hataya,
  ornekAdi,
  ortamBilgisi,
  sureMetni,
} from "./bicim.ts";
import { Dosyalarim, HazirOrnekler } from "./CppSol";
import { calismaYardimi, TUZAK_DERSI } from "./calismaYardimi.ts";
import { cppBicimle } from "./cppBicimle.ts";
import {
  type DerstenGelis,
  dersKaydirmasiKaydet,
  derstenGelisiOku,
  derstenGelisiSil,
  projedenMi,
} from "./dersBagi.ts";
import { useCppDosyalari } from "./dosyalar";
import { GirdiDefteri } from "./girdiler.ts";
import { aciklama, HATIRLA, hataMaddesi } from "./hataRehberi.ts";
import { type Damga, dosyayiDerle, KaynakTakibi } from "./kaynakTakibi.ts";
import { kopyaAdi, TEMEL_PROGRAM } from "./liste.ts";
import { tuzakAciklamasi, tuzakBasligi } from "./tuzak.ts";
import type {
  CalismaSonucu,
  CppHata,
  DerlemeSonucu,
  PaketDurumu,
  SabitOrnek,
} from "./types.ts";
import { desteklenmeyenler, type Uyari } from "./yapi.ts";
import "../prototype/prototype.css";
import "../lab/lab.css";
import "../kodlab/kodlab.css";
import "./cpplab.css";

/**
 * C++ laboratuvarı ekranı (0.7.3B). Hazır örnekler gerçek LLVM-MinGW ile derlenip yalıtılmış
 * süreçte çalıştırılır; gönderilen metin editörden değil, `cpp_ornekler` listesinden gelir ve
 * Rust her kaynağı birebir karşılaştırır. Editör hazır örneklerde salt okunur. Öğrenci dosyası
 * yalnız Rust izin verirse, kaydından okunarak WebAssembly ortamında çalışır (0.7.10B). Sağ panel (değişkenler, bellek, çağrı yığını)
 * hata ayıklayıcı aşamasında eklenecek; şimdilik boş panel gösterilmez.
 */

type Sekme = "konsol" | "sorunlar" | "derleme" | "adim";
type Islem = "derle" | "calistir" | "durdur";

const SEKMELER: { id: Sekme; ad: string }[] = [
  { id: "konsol", ad: cev("Konsol") },
  { id: "sorunlar", ad: cev("Sorunlar") },
  { id: "derleme", ad: cev("Derleme çıktısı") },
  { id: "adim", ad: cev("Adımlar") },
];

const DUGMELER: {
  islem: Islem;
  ad: string;
  kisayol: string;
  simge: IconName;
}[] = [
  { islem: "derle", ad: cev("Derle"), kisayol: "F7", simge: "build" },
  { islem: "calistir", ad: cev("Çalıştır"), kisayol: "F5", simge: "play" },
  { islem: "durdur", ad: cev("Durdur"), kisayol: "Shift+F5", simge: "stop" },
];

const adimlar = [
  [
    "#cpp-ornek-listesi",
    cev("Örnek seç"),
    cev(
      "Soldaki listeden bir örnek seç. Üstteki arama kutusu hem örneklerde hem dosyalarında arar.",
    ),
  ],
  [
    ".cpp-ekran .pb-editor-tabs",
    cev("Kodu incele"),
    cev(
      "Hazır örnekler salt okunur. Değiştirmek için “Kopyala ve düzenle” ile kendi dosyanı oluştur. Yalnız hazır örnekler derlenir.",
    ),
  ],
  [
    "#cpp-konsol",
    cev("Konsol"),
    cev(
      "Program burada çalışır. Senden bir değer isterse sorunun yanına yazıp Enter'a basarsın.",
    ),
  ],
  [
    "[data-islem=derle]",
    cev("Derle"),
    cev(
      "F7 ile seçtiğin hazır örneği derle. Derleyici hatalarını Sorunlar sekmesinde bulabilirsin.",
    ),
  ],
  [
    "[data-islem=calistir]",
    cev("Çalıştır"),
    cev(
      "F5 gerekirse önce derler, sonra programı çalıştırır. Çıktı konsolda görünür.",
    ),
  ],
  [
    "[data-islem=durdur]",
    cev("Durdur"),
    cev(
      "Devam eden derlemeyi veya çalışan programı Shift+F5 ile durdurabilirsin.",
    ),
  ],
  [
    "#cpp-alt .lab-sekmeler",
    cev("Sonuçları incele"),
    cev(
      "Konsolda çıktıyı oku. Sorunlar sekmesinde bir iletiye basarak satıra git. Derleme çıktısı özgün metni gösterir.",
    ),
  ],
] as const;
const GIRDI_EN_COK = 16 * 1024;
const ALT_EN_AZ = 120;
const SOL_EN_AZ = 220;
const SOL_EN_COK = 460;
/** Panel boyutları bu bilgisayarda saklanır; profil verisi değildir. */
const BOYUT_ANAHTARI = "cpp-panel";
function boyutOku(): { sol: number; alt: number } {
  try {
    const b = JSON.parse(localStorage.getItem(BOYUT_ANAHTARI) ?? "{}");
    return { sol: Number(b.sol) || 280, alt: Number(b.alt) || 260 };
  } catch {
    return { sol: 280, alt: 260 };
  }
}

export default function CppEkrani({ editor: kind }: { editor: EditorKind }) {
  const { session, active } = useProfileState();
  const anahtar = active ? `cpp-guide-${active.id}` : null;
  const [adim, setAdim] = useState(() =>
    anahtar && !localStorage.getItem(anahtar) ? 0 : -1,
  );
  function bitir(sonuc: string) {
    setAdim(-1);
    if (anahtar) localStorage.setItem(anahtar, sonuc);
  }
  const { settings } = useSettings();
  const servis = useMemo(() => new CppServisi(), []);

  const [yerelHata, setYerelHata] = useState<CppHata | null>(null);
  const [paket, setPaket] = useState<PaketDurumu | null>(null);
  const paketSurumu = usePaketSurumu();
  const [ornekler, setOrnekler] = useState<SabitOrnek[] | CppHata | null>(null);
  const [secili, setSecili] = useState<string | null>(null);
  const [oturum, setOturum] = useState<"aciliyor" | "acik" | CppHata>(
    "aciliyor",
  );
  const [asama, setAsama] = useState<Asama>("bos");
  const [durum, setDurum] = useState(cev("Hazır"));
  const [derleme, setDerleme] = useState<DerlemeSonucu | null>(null);
  const [calisma, setCalisma] = useState<CalismaSonucu | null>(null);
  // 0.7.3F etkileşimli konsol: çalışırken girdi gönderme ve canlı çıktı dökümü.
  const [etkilesimli, setEtkilesimli] = useGecmisState("cpp-kip", true);
  const [canli, setCanli] = useState<CanliParca[] | null>(null);
  const [bekliyor, setBekliyor] = useState(false);
  const cozucu = useRef<{ cikti: TextDecoder; hata: TextDecoder } | null>(null);
  const [hata, setHata] = useState<CppHata | null>(null);
  /** Adım adım izlemenin sonucu ya da neden izlenemediği (0.9.9). */
  const [iz, setIz] = useState<
    | { no: number; kaynak: string; sonuc: CIzSonucu }
    | { neden: IzNedeni | "derleme"; satir: number | null }
    | null
  >(null);
  const [durdurulabilir, setDurdurulabilir] = useState(false);
  /** Etkin iş çalıştırmadır ve kimliği bellidir; canlı girdi ancak o zaman gönderilebilir. */
  const [calisanIs, setCalisanIs] = useState(false);
  const [arama, setArama] = useState("");
  const [sekme, setSekme] = useState<Sekme>("konsol");
  const [defter] = useState(() => new GirdiDefteri(active?.id ?? null));
  const [girdi, setGirdi] = useState("");
  const [onceki, setOnceki] = useState<string[]>([]);
  const [solAcik, setSolAcik] = useState(true);
  const [altAcik, setAltAcik] = useState(true);
  const [altBoy, setAltBoy] = useState(() => boyutOku().alt);
  const [solBoy, setSolBoy] = useState(() => boyutOku().sol);
  const [alanBoyu, setAlanBoyu] = useState(800);
  const [imlec, setImlec] = useState<CursorPosition>({ line: 1, column: 1 });
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const [editorHazir, setEditorHazir] = useState(false);

  const editorRef = useRef<CodeEditor | null>(null);
  const belgeler = useCppDosyalari(session, editorRef, active?.id ?? null);
  const sonaDondu = useRef(false);
  /** 0.7.4A: dersten açıldıysa kaynak ders ve dönüş konumu. */
  const [dersten] = useGecmisState<DerstenGelis | null>("cpp-dersten", () =>
    derstenGelisiOku(),
  );
  useEffect(() => derstenGelisiSil(), []);
  // "Örnekle başla" ile gelindiyse o örnek, son dosyadan önce gelir (0.9.1).
  const [istenen] = useState(() => istenenOrnek("cpplab"));
  useEffect(() => ornekIstegiSil(), []);
  const derstenAcildi = useRef(false);
  const { dosya } = belgeler;
  // Geri ya da ileri gelindiyse son açık dosya veya örnek yeniden açılır.
  const donulen = useEkranKaydi("cpp-acik", { dosya, ornek: secili });
  const alan = useRef<HTMLDivElement>(null);
  /** Her kullanıcı işlemi yeni numara alır; daha eski işlemin yanıtı ekrana yazılmaz. */
  const isNo = useRef(0);
  /** Arka uca gönderilmiş son işlemin numarası; `isNo` ilerlediyse o iş bırakılmıştır. */
  const gonderilen = useRef(0);
  /** Rust'ta süren isteğin numarası (olaylardan); Durdur bunu iptal eder. */
  const etkinIstek = useRef<number | null>(null);
  /** Canlı kipte şimdiye kadar ekrana yazılan program çıktısı. */
  const alinan = useRef({ cikti: "", hata: "" });
  /** 0.7.7B: sonuçların ait olduğu metin sürümü. */
  const takip = useRef(new KaynakTakibi());
  /** Son başarılı derlemenin kaynak damgası; metin değişmediyse yeniden derlenmez. */
  const derlenen = useRef<Damga | null>(null);
  /** Derlemeden sonra kod değişti: sonuçlar eski metne aittir. */
  const [eskidi, setEskidi] = useState(false);
  /** Son çalışan programın metni; çalışma yardımı olası nedeni burada arar. */
  const [calisanKaynak, setCalisanKaynak] = useState("");
  const cikis = useRef(new CikisSirasi<() => Promise<void>>());

  const liste = Array.isArray(ornekler) ? ornekler : [];
  const ornek = dosya ? null : (liste.find((o) => o.ad === secili) ?? null);
  /** Öğrenci dosyası yalnız Rust izin verirse derlenir (güvenlik kabulüne kadar kapalı). */
  const dosyaDerlenir = !!dosya && paket?.kullaniciKodu === true;
  const derlenebilir =
    (!!ornek && !yerelHata) || (dosyaDerlenir && !paket?.ogrenciHata);
  const ortam = ortamBilgisi(!!dosya, paket?.hazir !== false);
  /** Girdi okumadığı kesin olan hazır örnek; dosyalarda bilinmez. */
  const okumaz = !!ornek && !/\b(cin|getline)\b/.test(ornek.kaynak);
  const mesgul = asama === "derleniyor" || asama === "calisiyor";

  // ------------------------------------------------------------ Girdi (belge başına ayrı)
  const belgeAnahtari = dosya ?? ornek?.ad ?? null;
  const ornekGirdisi = ornek ? varsayilanGirdi(ornek) : null;
  // Belge değişince o belgenin kendi girdisi gelir; önceki belgenin girdisi taşınmaz.
  useEffect(() => {
    if (!belgeAnahtari) return;
    setGirdi(defter.oku(belgeAnahtari, ornekGirdisi ?? ""));
    setOnceki(defter.oncekiler(belgeAnahtari));
  }, [defter, belgeAnahtari, ornekGirdisi]);
  const girdiDegistir = (metin: string) => {
    setGirdi(metin);
    if (belgeAnahtari) defter.yaz(belgeAnahtari, metin);
  };
  /** Kutudaki metnin yerine başka bir girdi koyar; eski metin geçmişe alınır. */
  const girdiKoy = (metin: string) => {
    if (!belgeAnahtari) return;
    defter.gecmiseEkle(belgeAnahtari, girdi);
    girdiDegistir(metin);
    setOnceki(defter.oncekiler(belgeAnahtari));
  };
  /** Örnek anlatımındaki "Girdiye koy": önceden yazma kipine geçer, programı çalıştırmaz. */
  const denemeyiKoy = (metin: string) => {
    setEtkilesimli(false);
    setSekme("konsol");
    girdiKoy(metin);
  };

  useEffect(() => {
    localStorage.setItem(
      BOYUT_ANAHTARI,
      JSON.stringify({ sol: solBoy, alt: altBoy }),
    );
  }, [solBoy, altBoy]);

  // ------------------------------------------------------------ Oturum
  // biome-ignore lint/correctness/useExhaustiveDependencies(paketSurumu): Paket kurulunca yeniden bağlanılır.
  useEffect(() => {
    let canli = true;
    servis.durum().then(
      (d) => canli && setPaket(d),
      () => {},
    );
    servis.ornekler().then(
      (o) => {
        if (!canli) return;
        setOrnekler(o);
        setSecili((s) => s ?? o[0]?.ad ?? null);
      },
      (e) => canli && setOrnekler(hataya(e)),
    );
    if (!session) {
      setOturum({
        tur: "profil",
        mesaj: cev("C++ laboratuvarı için bir profille giriş yap."),
      });
      return () => {
        canli = false;
      };
    }
    setOturum("aciliyor");
    servis
      .ac(session, (o) => {
        if (o.tur === "derleniyor" || o.tur === "calisiyor") {
          // Başlama olayı gelmeden başka belge seçildiyse iş şimdi durdurulur; ekranı
          // "Derleniyor…" durumunda kilitli bırakmaz.
          if (gonderilen.current !== isNo.current) {
            void servis.iptal(o.istek).catch(() => {});
            return;
          }
          etkinIstek.current = o.istek;
          setDurdurulabilir(true);
          setCalisanIs(o.tur === "calisiyor");
        } else if (o.tur === "bitti" && o.istek === etkinIstek.current) {
          etkinIstek.current = null;
          setDurdurulabilir(false);
        }
      })
      .then(
        (hata) => {
          if (canli) {
            setYerelHata(hata);
            setOturum("acik");
          }
        },
        (e) => canli && setOturum(hataya(e)),
      );
    return () => {
      canli = false;
      isNo.current += 1;
      // Laboratuvardan çıkınca oturum kapanır; süren iş Rust'ta iptal edilir.
      void servis.kapat().catch(() => {});
    };
  }, [servis, session, paketSurumu]);

  // ------------------------------------------------------------ Editör
  useEffect(() => {
    let canli = true;
    loadEditorModule(kind).then(
      (m) => canli && setModule(m),
      (e: unknown) =>
        canli && setEditorHatasi(cev("Editör yüklenemedi. {0}", hataMetni(e))),
    );
    return () => {
      canli = false;
    };
  }, [kind]);

  const initialOptions = useCallback(
    (): EditorOptions => ({
      value: "",
      language: "cpp",
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: true,
      ariaLabel: cev("C++ laboratuvarı kod editörü"),
    }),
    [],
  );

  const events: EditorEvents = {
    onChange: () => {
      if (!belgeler.degisti()) return;
      takip.current.degisti();
      if (derleme) setEskidi(true);
    },
    onCursorChange: setImlec,
  };

  const satirNo = useRef(1);
  satirNo.current = imlec?.line ?? 1;
  const ilkHata = derleme?.tanilar.find((t) => t.tur === "hata");
  const tuzakHata = eskidi ? null : (calisma?.tuzak ?? null);
  const hataIletisi =
    ilkHata?.ileti ??
    (tuzakHata ? tuzakBasligi(tuzakHata, calisma?.stderr) : null);
  useYardimBaglami(
    () => ({
      yer: "cpplab",
      dil: "cpp",
      kod: () => editorRef.current?.getValue() ?? "",
      satir: () => satirNo.current,
      secim: () => editorRef.current?.getSelectedText() ?? "",
      hata: () => hataIletisi,
      hataSatiri: () => ilkHata?.satir ?? tuzakHata?.satir,
      olgu: () => {
        if (ilkHata || !tuzakHata) return null;
        const g =
          tuzakHata.neden === "diziSiniri" &&
          diziGozlemi(
            editorRef.current?.getValue() ?? "",
            tuzakHata.satir,
            "cpp",
          );
        if (g) return { ...diziAnlatimi(g, "cpp"), ders: "cpp.c06-diziler" };
        const a = tuzakAciklamasi(tuzakHata, calisma?.stderr);
        return { neden: `${a.ad}. ${a.oneri}` };
      },
      cikti: () => (eskidi ? null : (calisma?.stdout ?? null)),
    }),
    [hataIletisi, calisma, eskidi],
  );

  // Laboratuvarda bulunmayan özellik, derlemeden önce söylenir. İmleç her yazışta ve dosya açılışında oynar.
  const [yok, setYok] = useState<Uyari | null>(null);
  const kendiDosyasi = belgeler.dosya;
  // biome-ignore lint/correctness/useExhaustiveDependencies: imleç, metnin değişmiş olabileceğini bildirir
  useEffect(() => {
    const y = kendiDosyasi
      ? desteklenmeyenler(editorRef.current?.getValue() ?? "")[0]
      : undefined;
    setYok((e) =>
      e?.satir === y?.satir && e?.baslik === y?.baslik ? e : (y ?? null),
    );
  }, [imlec, kendiDosyasi, editorHazir]);

  // Seçili örnek editöre yüklenir; önceki tanılar ve işaretler kalkar.
  useEffect(() => {
    const ed = editorRef.current;
    if (!editorHazir || !ed || !ornek) return;
    ed.setReadOnly(true);
    ed.setValue(ornek.kaynak);
    ed.setDiagnostics([]);
    ed.setCursor({ line: 1, column: 1 });
  }, [editorHazir, ornek]);

  const editorAyari = settings.editor;
  useEffect(() => {
    if (editorHazir && editorAyari)
      editorRef.current?.configure(editorViewOptions(getSettings()));
  }, [editorHazir, editorAyari]);

  // Derleyici tanıları editörde satır ve sütunuyla işaretlenir.
  useEffect(() => {
    if (!editorHazir) return;
    // Kod değişince konumlar kayar; eski işaretler yanlış satırı gösterirdi.
    const tuzak = eskidi ? null : (calisma?.tuzak ?? null);
    editorRef.current?.setDiagnostics([
      ...(tuzak?.satir
        ? [
            {
              line: tuzak.satir,
              severity: "error" as const,
              message: `${tuzakBasligi(tuzak, calisma?.stderr)}\n${tuzakAciklamasi(tuzak, calisma?.stderr).oneri}`,
            },
          ]
        : []),
      ...(eskidi ? [] : (derleme?.tanilar ?? []))
        .filter((t) => t.satir !== null)
        .map(
          (t): Diagnostic => ({
            line: t.satir ?? 1,
            ...(t.sutun !== null
              ? { startColumn: t.sutun, endColumn: t.sutun + 1 }
              : {}),
            severity:
              t.tur === "hata"
                ? "error"
                : t.tur === "uyari"
                  ? "warning"
                  : "info",
            message: [aciklama(t.ileti), t.ileti].filter(Boolean).join("\n"),
          }),
        ),
    ]);
  }, [editorHazir, derleme, calisma, eskidi]);

  useEffect(() => {
    const el = alan.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setAlanBoyu(e.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ------------------------------------------------------------ İşlemler
  /** `derlemeKalsin`: aynı metin yeniden çalıştırılırken derleyici uyarıları silinmez. */
  const temizle = useCallback((derlemeKalsin = false) => {
    if (!derlemeKalsin) setDerleme(null);
    setCalisma(null);
    setHata(null);
    setEskidi(false);
    setCanli(null);
    setBekliyor(false);
    setIz(null);
  }, []);

  /** Canlı dökümün sonuna metin ekler; aynı türden ardışık parçalar birleşir. */
  const canliEkle = useCallback((tur: CanliParca["tur"], metin: string) => {
    if (!metin) return;
    setCanli((l) => {
      const liste = l ?? [];
      const son = liste[liste.length - 1];
      if (son && son.tur === tur && (tur === "cikti" || tur === "hata"))
        return [...liste.slice(0, -1), { tur, metin: son.metin + metin }];
      // Döküm, çıktı sınırının (2 × 64 KiB) ötesinde büyümesin.
      return [...liste, { tur, metin }].slice(-400);
    });
  }, []);

  /** Programın yazdığı parçayı ekler ve ne kadarının geldiğini tutar. */
  const parcaEkle = useCallback(
    (tur: "cikti" | "hata", metin: string) => {
      alinan.current[tur] += metin;
      canliEkle(tur, metin);
    },
    [canliEkle],
  );

  const akisIsle = useCallback(
    (a: CppAkis) => {
      const c = cozucu.current;
      if (!c) return;
      if (a.tur === "cikti" || a.tur === "hata")
        // Çok baytlı bir karakter iki parçaya bölünebilir; akış kipinde çözülür.
        parcaEkle(
          a.tur,
          c[a.tur].decode(Uint8Array.from(a.veri), { stream: true }),
        );
      else if (a.tur === "bekliyor") setBekliyor(true);
      else if (a.tur === "suruyor") setBekliyor(false);
      else
        canliEkle(
          "durum",
          cev("Girdi sınırı (16 KiB) aşıldı; program artık yeni girdi alamaz."),
        );
    },
    [canliEkle, parcaEkle],
  );

  const girdiGonder = useCallback(
    (metin: string | null) => {
      const istek = etkinIstek.current;
      if (istek === null) return;
      if (metin !== null) canliEkle("girdi", metin);
      else canliEkle("durum", "Girdiyi bitirdin.");
      servis.girdiGonder(istek, metin).catch((e) => {
        canliEkle("durum", cev("Girdi gönderilemedi. {0}", hataya(e).mesaj));
      });
    },
    [servis, canliEkle],
  );

  const hataGoster = useCallback((no: number, e: unknown) => {
    if (no !== isNo.current) return;
    const h = hataya(e);
    if (eskiYanitMi(h)) return;
    setHata(h);
    setAsama("hata");
    setDurum(hataBasligi(h));
  }, []);

  /** Derler; başarılıysa true. Eski işlemin sonucu yazılmaz. */
  const derleAdim = useCallback(
    async (no: number, o: SabitOrnek | null): Promise<boolean> => {
      setAltAcik(true);
      setAsama("derleniyor");
      setDurum(cev("Derleniyor…"));
      derlenen.current = null;
      let d: DerlemeSonucu;
      let damga = takip.current.damga();
      if (o) d = await servis.derle(o.kaynak);
      else {
        const s = await dosyayiDerle({
          takip: takip.current,
          kaydet: () => kayitRef.current(),
          surum: belgeler.surum,
          derle: (belge, revizyon) => servis.dosyaDerle(belge, revizyon),
        });
        d = s.sonuc;
        damga = s.damga;
      }
      if (no !== isNo.current) return false;
      setDerleme(d);
      setEskidi(!takip.current.guncel(damga));
      const dm = derlemeDurumu(d);
      setAsama(dm.asama);
      setDurum(dm.metin);
      if (!d.basarili) {
        hataSay(
          session?.profileId,
          "cpp",
          d.tanilar.map((t) => hataMaddesi(t.ileti)?.id),
        );
        setSekme(d.tanilar.length > 0 ? "sorunlar" : "derleme");
        return false;
      }
      derlenen.current = damga;
      return true;
    },
    [servis, belgeler.surum, session?.profileId],
  );

  const derle = useCallback(async () => {
    if (oturum !== "acik" || !derlenebilir || mesgul) return;
    const no = ++isNo.current;
    gonderilen.current = no;
    temizle();
    try {
      await derleAdim(no, ornek);
    } catch (e) {
      hataGoster(no, e);
    }
  }, [oturum, ornek, derlenebilir, mesgul, temizle, derleAdim, hataGoster]);

  const calistir = useCallback(async () => {
    if (oturum !== "acik" || !derlenebilir || mesgul) return;
    const no = ++isNo.current;
    gonderilen.current = no;
    const derli = takip.current.guncel(derlenen.current);
    temizle(derli);
    setAltAcik(true);
    setSekme("konsol");
    try {
      if (!derli && !(await derleAdim(no, ornek))) return;
      if (no !== isNo.current) return;
      setAsama("calisiyor");
      setDurum(cev("Çalışıyor…"));
      let c: CalismaSonucu;
      if (etkilesimli && !okumaz) {
        alinan.current = { cikti: "", hata: "" };
        cozucu.current = { cikti: new TextDecoder(), hata: new TextDecoder() };
        // Bu kipte önceden yazılmış girdi gönderilmez; her satır çalışırken yazılır.
        setCanli([]);
        c = await servis.calistir("", (a) => {
          if (no === isNo.current) akisIsle(a);
        });
        const k = cozucu.current;
        if (k && no === isNo.current) {
          parcaEkle("cikti", k.cikti.decode());
          parcaEkle("hata", k.hata.decode());
          // Olay ile komut yanıtının sırası garanti değildir; geç kalan son parça sonuçtan alınır.
          canliEkle("cikti", eksikKuyruk(alinan.current.cikti, c.stdout));
          canliEkle("hata", eksikKuyruk(alinan.current.hata, c.stderr));
        }
        cozucu.current = null;
        setBekliyor(false);
      } else {
        if (belgeAnahtari && !okumaz) {
          defter.gecmiseEkle(belgeAnahtari, girdi);
          setOnceki(defter.oncekiler(belgeAnahtari));
        }
        c = await servis.calistir(okumaz ? "" : girdi);
      }
      if (no !== isNo.current) return;
      setCalisanKaynak(editorRef.current?.getValue() ?? "");
      setCalisma(c);
      const cm = calismaDurumu(c);
      setAsama(cm.asama);
      setDurum(cm.metin);
    } catch (e) {
      hataGoster(no, e);
    }
  }, [
    oturum,
    ornek,
    derlenebilir,
    mesgul,
    temizle,
    derleAdim,
    hataGoster,
    servis,
    girdi,
    defter,
    belgeAnahtari,
    etkilesimli,
    okumaz,
    akisIsle,
    parcaEkle,
    canliEkle,
  ]);

  const izle = useCallback(async () => {
    if (oturum !== "acik" || !derlenebilir || mesgul) return;
    const no = ++isNo.current;
    gonderilen.current = no;
    const kaynak = editorRef.current?.getValue() ?? "";
    temizle();
    try {
      // Önce öğrencinin kendi metni derlenir; hata varsa Sorunlar sekmesi açılır.
      if (!(await derleAdim(no, ornek)) || no !== isNo.current) return;
      // Son derlenen artık kayıtlı kaynaktır; "Çalıştır" asıl metni yeniden derler.
      derlenen.current = null;
      let y: DerlemeSonucu;
      try {
        y = await servis.izlemeDerle(izliCpp(kaynak));
      } catch (e) {
        if (!(e instanceof IzlenemezC)) throw e;
        setIz({ neden: e.message as IzNedeni, satir: e.satir });
        return setAsama("basarili");
      }
      if (no !== isNo.current) return;
      if (!y.basarili) {
        setIz({ neden: "derleme", satir: null });
        return setAsama("basarili");
      }
      setAsama("calisiyor");
      setDurum(cev("Çalışıyor…"));
      const c = await servis.calistir(okumaz ? "" : girdi);
      if (no !== isNo.current) return;
      const r = cppIzCoz(c.stdout.replaceAll("\r\n", "\n"), true);
      setCalisanKaynak(kaynak);
      setCalisma({ ...c, stdout: r.cikti });
      setIz({
        no,
        kaynak,
        sonuc: {
          ...r,
          dil: "cpp",
          durus: c.tuzak && {
            ad: tuzakBasligi(c.tuzak, c.stderr),
            satir: c.tuzak.satir,
          },
        },
      });
      const cm = calismaDurumu(c);
      setAsama(cm.asama);
      setDurum(cm.metin);
    } catch (e) {
      hataGoster(no, e);
      setSekme("konsol");
    }
  }, [
    oturum,
    derlenebilir,
    mesgul,
    temizle,
    derleAdim,
    ornek,
    servis,
    girdi,
    okumaz,
    hataGoster,
  ]);
  const satirVurgula = useCallback(
    (n: number | null) => editorRef.current?.highlightLine(n),
    [],
  );

  const durdur = useCallback(() => {
    const istek = etkinIstek.current;
    if (istek === null) return;
    servis.iptal(istek).catch(() => {});
  }, [servis]);

  function secim(ad: string | null, belge: string | null = null) {
    derlenen.current = null;
    takip.current.ac(belge);
    // Süren iş iptal edilir; gecikmiş yanıtı işlem numarası sayesinde ekrana yazılmaz.
    isNo.current += 1;
    durdur();
    setSecili(ad);
    temizle();
    setAsama("bos");
    setDurdurulabilir(false);
    etkinIstek.current = null;
    setSekme("konsol");
  }
  function ornekSec(ad: string) {
    // Öğrencinin kendi seçimi, son dosyaya otomatik dönüşten önce gelir.
    sonaDondu.current = true;
    if (ad === secili) return;
    void belgeler.sec(null, () => secim(ad));
  }
  function yeni(kod: string, ad: string) {
    sonaDondu.current = true;
    const id = `cpp-${ad.trim()}`;
    void belgeler.sec(id, () => secim(null, id), kod);
  }
  /** Bellek görevi yeni dosya olarak açılır; aynı adlı dosya varsa üzerine yazılmaz. */
  const bellekGoreviAc = (kod: string, istenen: string) => {
    sonaDondu.current = true;
    const id = `cpp-${kopyaAdi(istenen, belgeler.isimler)}`;
    void belgeler.sec(
      id,
      () => {
        secim(null, id);
        // Görev izlenerek yapılır; dosya açılınca aynı sekmede kalınır.
        setSekme("adim");
      },
      kod,
    );
  };
  /** Hazır örneğin düzenlenebilir kopyasını açar; adını sonradan değiştirmek serbesttir. */
  function ornegiKopyala(o: SabitOrnek) {
    const ad = kopyaAdi(o.ad, belgeler.isimler);
    // Örnekte yazılmış girdi kopyayla birlikte gelir.
    defter.yaz(`cpp-${ad}`, girdi);
    yeni(o.kaynak, ad);
  }
  function dosyaAc(id: string) {
    sonaDondu.current = true;
    void belgeler.sec(id, () => secim(null, id));
  }
  // Son kullanılan çalışma dosyasına bir kez dönülür (profil başına, yalnız dosya hâlâ varsa).
  useEffect(() => {
    if (sonaDondu.current || !belgeler.hazir || !editorHazir) return;
    // İstenen örnek, örnek listesi gelince açılır.
    if (istenen && !donulen && !dersten && ornekler === null) return;
    sonaDondu.current = true;
    if (donulen?.dosya && belgeler.isimler.includes(donulen.dosya)) {
      const id = donulen.dosya;
      void belgeler.sec(id, () => secim(null, id));
      return;
    }
    if (donulen?.ornek) {
      ornekSec(donulen.ornek);
      return;
    }
    // Dersten gelindiyse dersin örneği açılır; son dosyaya dönülmez.
    if (dersten) return;
    if (istenen && liste.some((o) => o.ad === istenen)) {
      ornekSec(istenen);
      return;
    }
    const son = belgeler.sonDosya;
    if (son && belgeler.isimler.includes(son))
      void belgeler.sec(son, () => secim(null, son));
  });

  /** F8: imleçten sonraki soruna, sonda ilk soruna gider. Kod değiştiyse konumlar geçersizdir. */
  const sonrakiSorun = () => {
    if (eskidi) return;
    const yerler = [
      ...(calisma?.tuzak?.satir
        ? [{ satir: calisma.tuzak.satir, sutun: 1 }]
        : []),
      ...(derleme?.tanilar ?? []).flatMap((t) =>
        t.satir === null || t.tur === "not"
          ? []
          : [{ satir: t.satir, sutun: t.sutun ?? 1 }],
      ),
    ].sort((a, b) => a.satir - b.satir || a.sutun - b.sutun);
    const imlecte = editorRef.current?.getCursor();
    const hedef =
      yerler.find(
        (y) =>
          imlecte &&
          (y.satir > imlecte.line ||
            (y.satir === imlecte.line && y.sutun > imlecte.column)),
      ) ?? yerler[0];
    if (hedef) satiraGit(hedef.satir, hedef.sutun);
  };
  const sorunRef = useRef(sonrakiSorun);
  sorunRef.current = sonrakiSorun;

  const etkin: Record<Islem, boolean> = {
    derle: oturum === "acik" && derlenebilir && !mesgul,
    calistir: oturum === "acik" && derlenebilir && !mesgul,
    durdur: mesgul && durdurulabilir,
  };
  const islemYap = (i: Islem) => {
    if (!etkin[i] || cikis.current.mesgul) return;
    if (i === "derle") void derle();
    else if (i === "calistir") void calistir();
    else durdur();
  };
  const kayitRef = useRef(belgeler.kaydet);
  kayitRef.current = belgeler.kaydet;
  const islemRef = useRef(islemYap);
  islemRef.current = islemYap;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.ctrlKey &&
        e.key.toLowerCase() === "s" &&
        !e.altKey &&
        !modalOpen()
      ) {
        e.preventDefault();
        if (!e.repeat) void kayitRef.current();
        return;
      }
      if (e.repeat || modalOpen() || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "F8" && !e.shiftKey) {
        e.preventDefault();
        sorunRef.current();
        return;
      }
      const i: Islem | null =
        e.key === "F7" && !e.shiftKey
          ? "derle"
          : e.key === "F5"
            ? e.shiftKey
              ? "durdur"
              : "calistir"
            : null;
      if (!i) return;
      e.preventDefault();
      islemRef.current(i);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  // ------------------------------------------------------------ Gezinme
  const ayril = (is: () => Promise<void>, kesin = false) =>
    cikis.current
      .iste(is, kesin ? "kesin" : "ayrilis", {
        hazirla: async () => {
          await belgeler.ayrilmayaHazirla();
          isNo.current += 1;
          await servis.kapat().catch(() => {});
        },
        calistir: (x) => x(),
        // Nedenini belge kaydı kendi iletisinde yazar.
        kaydedilemedi: () => {},
      })
      .catch(() => belgeler.ayrilmadi());
  const derseGit = (lesson: string) =>
    void ayril(() => navigate({ screen: "lessons", lesson }));
  // Dersten gelinen örnek, örnek listesi ve editör hazır olunca bir kez seçilir.
  useEffect(() => {
    if (!dersten || donulen || derstenAcildi.current || !editorHazir) return;
    if (!liste.some((o) => o.ad === dersten.ornek)) return;
    derstenAcildi.current = true;
    ornekSec(dersten.ornek);
  });
  const derseDon = () => {
    if (!dersten) return;
    if (projedenMi(dersten.ders)) {
      const projectId = dersten.ders;
      void ayril(() =>
        navigate({ screen: "project", projectId, editor: kind }),
      );
      return;
    }
    dersKaydirmasiKaydet(dersten.ders, dersten.kaydirma);
    void ayril(() => {
      sonrakiGecis("yukari");
      return navigate({ screen: "lessons", lesson: dersten.ders });
    });
  };
  const git = (s: Screen) => {
    if (s === "profile") return;
    void ayril(() => navigate(viewFor(s)));
  };

  const satiraGit = (satir: number, sutun: number | null) => {
    const ed = editorRef.current;
    if (!ed) return;
    ed.setCursor({ line: satir, column: sutun ?? 1 });
    ed.revealLine(satir);
    ed.focus();
  };

  // ------------------------------------------------------------ Görünüm
  const ad = dosya
    ? `${dosya.slice(4)}.cpp`
    : ornek
      ? ornekAdi(ornek.ad)
      : "C++";
  const sorunSayisi = derleme?.tanilar.length ?? 0;
  const oturumHatasi = typeof oturum === "object" ? oturum : null;
  const ornekHatasi =
    ornekler && !Array.isArray(ornekler) ? (ornekler as CppHata) : null;
  const serit = oturumHatasi ?? ornekHatasi ?? (dosya ? null : yerelHata);
  const altEnCok = Math.max(ALT_EN_AZ, Math.round(alanBoyu * 0.7));
  // Çalıştırılamayan dosyada boş bir konsol yer kaplamaz; alan editöre kalır.
  const altVar = derlenebilir || !dosya;
  const altGorunur = altAcik && altVar;
  // Paket ve örnek bilgisi dosyadan sonra gelebilir; bu yüzden boştaki yazı saklanmaz, hesaplanır.
  const bosDurum = dosya
    ? paket && !derlenebilir
      ? cev("Düzenleme · çalıştırma kapalı")
      : cev("Hazır")
    : yerelHata
      ? cev("Örnek · derleme kapalı")
      : cev("Hazır");
  const durumMetni =
    asama === "calisiyor" && bekliyor
      ? cev("Çalışıyor · girdi bekliyor olabilir")
      : asama === "bos"
        ? bosDurum
        : durum;
  const altGercek = Math.min(Math.max(altBoy, ALT_EN_AZ), altEnCok);
  const derleyici =
    !dosya && paket?.hazir
      ? `LLVM-MinGW ${paket.surum ?? ""} · Clang ${paket.llvm ?? ""}`.trim()
      : ortam.ad;

  return (
    <Shell
      screen="cpplab"
      trail={[cev("C++ laboratuvarı"), ad]}
      unsavedFiles={() => []}
      onLeave={(k) =>
        void ayril(async () => {
          if (k !== "exit") return leaveProfile();
          await uygulamadanCik();
        }, true)
      }
      onGecis={(run) => void ayril(run)}
      onBack={() => git("home")}
      onNavigate={git}
      onEditorSwitch={(yeni) => {
        if (yeni !== kind)
          void ayril(() => navigate({ screen: "cpplab", editor: yeni }));
      }}
      actions={
        <span
          className="lab-kimlik"
          title={
            dosya && !dosyaDerlenir
              ? cev(
                  "Kendi dosyaların şimdilik yalnız düzenlenir ve saklanır; çalıştırma güvenlik incelemesinden sonra açılacak.",
                )
              : `${derleyici}. ${ortam.not}`
          }
        >
          {dosya && !dosyaDerlenir
            ? cev("Düzenleme · C++20")
            : `${ortam.ad} · C++20`}
        </span>
      }
      status={
        <>
          <span className={`lab-durum cpp-durum-${asama}`} role="status">
            {durumMetni}
          </span>
          {derleme && (
            <span>
              {cev("Derleme")} {sureMetni(derleme.sureMs)}
            </span>
          )}
          {calisma && (
            <span>
              {cev("Çalışma")} {sureMetni(calisma.sureMs)}
            </span>
          )}
          <span className="pb-status-push" />
          <span>
            {cev("Satır")} {imlec.line}
            {cev(", Sütun")} {imlec.column}
          </span>
          <span>{EDITOR_LABELS[kind]}</span>
        </>
      }
    >
      {adim >= 0 && editorHazir && ornek && (
        <Guide
          key={adim}
          index={adim}
          count={adimlar.length}
          step={adimlar[adim] ?? adimlar[0]}
          close={() => bitir("atlandi")}
          back={adim ? () => setAdim(adim - 1) : undefined}
          next={() =>
            adim === adimlar.length - 1 ? bitir("tamam") : setAdim(adim + 1)
          }
          label={adim === adimlar.length - 1 ? cev("Bitir") : cev("İleri")}
        />
      )}
      <div
        className="lab-ekran cpp-ekran"
        style={
          {
            "--lab-olcek": settings.lab.uiScale / 100,
            "--cpp-font": `${settings.editor.fontSize}px`,
          } as CSSProperties
        }
      >
        <h1 className="pb-sr">{cev("C++ laboratuvarı")}</h1>
        <div
          className="lab-arac"
          role="toolbar"
          aria-label={cev("C++ laboratuvarı komutları")}
        >
          {DUGMELER.map((d) => (
            <button
              key={d.islem}
              type="button"
              className="lab-dugme"
              aria-disabled={!etkin[d.islem]}
              aria-keyshortcuts={d.kisayol}
              title={
                dosya && !dosyaDerlenir
                  ? cev("Şimdilik yalnız hazır örnekler çalıştırılabilir")
                  : `${d.ad} (${d.kisayol})`
              }
              data-islem={d.islem}
              onClick={() => islemYap(d.islem)}
            >
              <Icon name={d.simge} size={16} />
              <span className="lab-dugme-ad">{d.ad}</span>
            </button>
          ))}
          {dosya && (
            <button
              type="button"
              className="lab-dugme"
              onClick={() => void belgeler.kaydet()}
              aria-keyshortcuts="Control+s"
              title={cev("Kaydet (Ctrl+S)")}
            >
              <Icon name="save" size={16} />
              <span className="lab-dugme-ad">{cev("Kaydet")}</span>
            </button>
          )}
          {dosya && (
            <>
              <button
                type="button"
                className="pb-icon-button"
                disabled={!editorHazir}
                aria-label={cev("Geri al")}
                title={cev("Geri al (Ctrl+Z)")}
                onClick={() => {
                  editorRef.current?.undo();
                  editorRef.current?.focus();
                }}
              >
                <Icon name="undo" size={17} />
              </button>
              <button
                type="button"
                className="pb-icon-button"
                disabled={!editorHazir}
                aria-label={cev("Yinele")}
                title={cev("Yinele (Ctrl+Y)")}
                onClick={() => {
                  editorRef.current?.redo();
                  editorRef.current?.focus();
                }}
              >
                <Icon name="redo" size={17} />
              </button>
            </>
          )}
          <button
            type="button"
            className="pb-icon-button"
            disabled={!editorHazir}
            aria-label={dosya ? cev("Bul ve değiştir") : cev("Kodda bul")}
            title={cev(
              "{0} (Ctrl+F)",
              dosya ? cev("Bul ve değiştir") : cev("Kodda bul"),
            )}
            onClick={() => editorRef.current?.openSearch()}
          >
            <Icon name="search" size={17} />
          </button>
          {dosya && (
            <button
              type="button"
              className="pb-icon-button"
              disabled={!editorHazir}
              aria-label={cev("Biçimlendir")}
              title={cev(
                "Girintileri düzeltir. Kodun ne yaptığı değişmez; geri alabilirsin.",
              )}
              onClick={() => {
                const e = editorRef.current;
                const eski = e?.getValue() ?? "";
                const yeni = cppBicimle(eski);
                if (yeni !== eski) e?.replaceText(yeni);
                e?.focus();
              }}
            >
              <Icon name="indent" size={17} />
            </button>
          )}
          <span className="lab-arac-bosluk" />
          <button
            type="button"
            className="lab-dugme"
            disabled={!ornek || !editorHazir || mesgul}
            onClick={() => {
              setSolAcik(true);
              setAltAcik(true);
              setSekme("konsol");
              setEtkilesimli(false);
              setAdim(0);
            }}
          >
            {cev("Öğretici")}
          </button>
          <LabGorunum />
          <button
            type="button"
            className="pb-icon-button"
            aria-pressed={solAcik}
            aria-label={cev(
              "Dosyalar ve örnekler paneli {0}",
              solAcik ? cev("gizle") : cev("göster"),
            )}
            title={cev(
              "Dosyalar ve örnekler paneli {0}",
              solAcik ? cev("gizle") : cev("göster"),
            )}
            onClick={() => setSolAcik((v) => !v)}
          >
            <Icon name="panelLeft" size={17} />
          </button>
          <button
            type="button"
            className="pb-icon-button"
            aria-pressed={altGorunur}
            disabled={!altVar}
            aria-label={cev(
              "Alt panel {0}",
              altAcik ? cev("gizle") : cev("göster"),
            )}
            title={cev("Alt panel {0}", altAcik ? cev("gizle") : cev("göster"))}
            onClick={() => setAltAcik((v) => !v)}
          >
            <Icon name="panelBottom" size={17} />
          </button>
        </div>
        {dersten && (
          <output className="cpp-bilgi-serit cpp-dersten">
            {projedenMi(dersten.ders)
              ? cev(
                  "Projeden açıldı: {0}. Hazır örnek salt okunurdur; kendi çözümünü ayrı bir dosyaya yaz. ",
                  projectMeta(dersten.ders)?.title ?? dersten.ders,
                )
              : cev(
                  "Dersten açıldı: {0}. Hazır örnek salt okunurdur; kendi dosyan ayrı kaydedilir. ",
                  CATALOG.find((l) => l.id === dersten.ders)?.title ??
                    dersten.ders,
                )}
            <button
              type="button"
              className="pb-button"
              disabled={mesgul}
              onClick={derseDon}
            >
              {projedenMi(dersten.ders) ? cev("Projeye dön") : cev("Derse dön")}
            </button>
          </output>
        )}
        {belgeler.uyari && (
          <div className="lab-uyari-serit cpp-serit" role="alert">
            {belgeler.uyari}
          </div>
        )}
        {serit && (
          <div className="lab-uyari-serit cpp-serit" role="alert">
            <Icon name="warning" size={16} />
            <div>
              <span>
                {hataBasligi(serit)}{" "}
                {cev(
                  "Derleme ve çalıştırma şu an yapılamaz; diğer bölümler etkilenmez.",
                )}
              </span>
              <details className="cpp-ayrinti">
                <summary>{cev("Teknik ayrıntı")}</summary>
                <pre>{serit.mesaj}</pre>
              </details>
              {/^(paket|wasi)/.test(serit.tur) && <BilesenDugmesi />}
            </div>
          </div>
        )}
        {dosyaDerlenir && paket?.ogrenciHata && !serit && (
          <div className="lab-uyari-serit cpp-serit" role="alert">
            <Icon name="warning" size={16} />
            <div>
              <span>
                {hataBasligi(paket.ogrenciHata)}{" "}
                {cev(
                  "Kendi dosyan düzenlenir ve kaydedilir ama çalıştırılamaz; hazır örnekler etkilenmez.",
                )}
              </span>
              <details className="cpp-ayrinti">
                <summary>{cev("Teknik ayrıntı")}</summary>
                <pre>{paket.ogrenciHata.mesaj}</pre>
              </details>
              <BilesenDugmesi />
            </div>
          </div>
        )}
        {yok && (
          <output className="cpp-bilgi-serit cpp-yok">
            <strong>
              {yok.satir}
              {cev(". satır:")} {yok.baslik}.
            </strong>{" "}
            {yok.metin}
          </output>
        )}
        {oturum === "aciliyor" && (
          <output className="cpp-bilgi-serit">
            {cev("Dil paketi doğrulanıyor…")}
          </output>
        )}
        <div
          ref={alan}
          className="pb-workspace lab-alan"
          style={{
            gridTemplateColumns: solAcik
              ? `${solBoy}px 6px minmax(0, 1fr)`
              : "minmax(0, 1fr)",
          }}
        >
          {solAcik && (
            <>
              <aside
                id="cpp-sol"
                className="pb-panel cpp-sol"
                aria-label={cev("C++ örnekleri ve dosyaları")}
              >
                <div className="cpp-ara">
                  <Icon name="search" size={15} />
                  <input
                    id="cpp-ara"
                    type="search"
                    className="pb-input"
                    aria-label={cev("Dosyalarda ve örneklerde ara")}
                    placeholder={cev("Dosya veya örnek ara")}
                    autoComplete="off"
                    spellCheck={false}
                    value={arama}
                    onChange={(e) => setArama(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key !== "Escape" || !arama) return;
                      e.preventDefault();
                      setArama("");
                    }}
                  />
                </div>
                <Dosyalarim
                  belgeler={belgeler}
                  arama={arama}
                  acilabilir={editorHazir && !mesgul}
                  ac={dosyaAc}
                  yeni={(ad, temel) => yeni(temel ? TEMEL_PROGRAM : "", ad)}
                  adlandirildi={(eski, id) => {
                    defter.tasi(eski, id);
                    takip.current.adlandir(eski, id);
                  }}
                  kopyala={(ad) => {
                    // Kopya, girdisini de yanında götürür.
                    defter.yaz(`cpp-${ad.trim()}`, girdi);
                    yeni(editorRef.current?.getValue() ?? "", ad);
                  }}
                  sil={() =>
                    void belgeler.sil(() => secim(liste[0]?.ad ?? null))
                  }
                  kaliciSilindi={(id) => defter.sil(id)}
                />
                <HazirOrnekler
                  liste={liste}
                  secili={secili}
                  arama={arama}
                  hazir={editorHazir}
                  sec={ornekSec}
                  kilitli={mesgul}
                  dene={denemeyiKoy}
                />
              </aside>
              <Splitter
                orientation="vertical"
                label={cev("Sol panel genişliği")}
                controls="cpp-sol"
                value={solBoy}
                min={SOL_EN_AZ}
                max={SOL_EN_COK}
                panelSide="before"
                onChange={(v) =>
                  setSolBoy(Math.min(Math.max(v, SOL_EN_AZ), SOL_EN_COK))
                }
              />
            </>
          )}
          <div
            className="pb-center"
            style={{
              gridTemplateRows: altGorunur
                ? `minmax(0, 1fr) 6px ${altGercek}px`
                : "minmax(0, 1fr)",
            }}
          >
            <section
              className="pb-editor"
              aria-label={`${ad} · ${EDITOR_LABELS[kind]}`}
            >
              <div className="pb-editor-tabs">
                <div className="pb-editor-tab" title={ad}>
                  <Icon name={dosya ? "file" : "book"} size={15} />
                  <span className="lab-sekme-ad">{ad}</span>
                  {dosya && (
                    <output
                      className="cpp-kayit"
                      data-durum={belgeler.durum}
                      aria-label={cev("Kayıt durumu")}
                    >
                      {belgeler.durum}
                    </output>
                  )}
                </div>
                <div className="lab-editor-bilgi">
                  <span className="lab-not">
                    {!dosya
                      ? cev("Hazır örnek · salt okunur")
                      : dosyaDerlenir
                        ? cev("Otomatik kaydedilir")
                        : cev(
                            "Otomatik kaydedilir · şimdilik yalnız hazır örnekler çalışır",
                          )}
                  </span>
                  {ornek && (
                    <button
                      type="button"
                      className="lab-dugme cpp-kopyala"
                      disabled={!belgeler.hazir || !editorHazir || mesgul}
                      title={cev(
                        "Bu örneğin düzenlenebilir bir kopyasını Dosyalarım bölümüne ekler",
                      )}
                      onClick={() => ornegiKopyala(ornek)}
                    >
                      <Icon name="copy" size={15} />
                      {cev("Kopyala ve düzenle")}
                    </button>
                  )}
                </div>
              </div>
              {module ? (
                <EditorHost
                  module={module}
                  generation={0}
                  initialOptions={initialOptions}
                  events={events}
                  onReady={(ed) => {
                    editorRef.current = ed;
                    setEditorHazir(true);
                  }}
                  onDisposed={() => {
                    editorRef.current = null;
                    setEditorHazir(false);
                  }}
                  onError={(m) =>
                    setEditorHatasi(cev("Editör açılamadı: {0}", m))
                  }
                />
              ) : (
                <div className="pb-editor-loading" role="status">
                  {editorHatasi ?? cev("{0} yükleniyor…", EDITOR_LABELS[kind])}
                </div>
              )}
            </section>
            {altGorunur && (
              <>
                <Splitter
                  orientation="horizontal"
                  label={cev("Alt panel yüksekliği")}
                  controls="cpp-alt"
                  value={altGercek}
                  min={ALT_EN_AZ}
                  max={altEnCok}
                  panelSide="after"
                  onChange={(v) =>
                    setAltBoy(Math.min(Math.max(v, ALT_EN_AZ), altEnCok))
                  }
                />
                <section
                  id="cpp-alt"
                  className="pb-panel"
                  aria-label={cev("Alt panel")}
                >
                  <div className="lab-alt">
                    <div
                      className="pb-tabs lab-sekmeler"
                      role="tablist"
                      aria-label={cev("Alt panel")}
                    >
                      {SEKMELER.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          role="tab"
                          id={`cpp-sekme-${s.id}`}
                          aria-selected={sekme === s.id}
                          aria-controls="cpp-sekme-icerik"
                          className="pb-tab"
                          onClick={() => setSekme(s.id)}
                        >
                          {s.ad}
                          {s.id === "sorunlar" && sorunSayisi > 0 && (
                            <span className="lab-sayac">{sorunSayisi}</span>
                          )}
                        </button>
                      ))}
                      {sekme === "konsol" && (
                        <KonsolAraclari
                          metin={
                            canli
                              ? canli
                                  .filter((x) => x.tur === "cikti")
                                  .map((x) => x.metin)
                                  .join("")
                              : (calisma?.stdout ?? "")
                          }
                          temizlenebilir={
                            !mesgul && !!(calisma || hata || canli)
                          }
                          temizle={() => {
                            setCalisma(null);
                            setHata(null);
                            setCanli(null);
                            setAsama("bos");
                          }}
                        />
                      )}
                    </div>
                    <div
                      id="cpp-sekme-icerik"
                      role="tabpanel"
                      aria-labelledby={`cpp-sekme-${sekme}`}
                      className="lab-sekme-icerik cpp-icerik"
                    >
                      {derlenebilir && eskidi && (
                        <output className="cpp-not">
                          {cev(
                            "Kod değişti. Aşağıdaki sonuç önceki metne ait; yeniden derle.",
                          )}
                        </output>
                      )}
                      {derlenebilir && sekme === "konsol" && (
                        <Konsol
                          girdi={girdi}
                          setGirdi={girdiDegistir}
                          ornekGirdisi={ornekGirdisi}
                          okumaz={okumaz}
                          onceki={onceki}
                          girdiKoy={girdiKoy}
                          kilitli={mesgul}
                          calisma={calisma}
                          hata={hata}
                          asama={asama}
                          durum={durumMetni}
                          etkilesimli={etkilesimli}
                          setEtkilesimli={setEtkilesimli}
                          canli={canli}
                          girdiAcik={durdurulabilir && calisanIs}
                          bekliyor={bekliyor}
                          gonder={girdiGonder}
                          satiraGit={satiraGit}
                          kaynak={eskidi ? "" : calisanKaynak}
                          derseGit={derseGit}
                        />
                      )}
                      {derlenebilir &&
                        sekme === "sorunlar" &&
                        !eskidi &&
                        sorunSayisi > 0 && (
                          <p className="cpp-not">
                            {cev(
                              "Bir iletiye basınca ilgili satıra gidersin. F8 sonraki soruna geçer.",
                            )}
                          </p>
                        )}
                      {derlenebilir && sekme === "sorunlar" && (
                        <Sorunlar
                          derleme={derleme}
                          satiraGit={satiraGit}
                          derseGit={derseGit}
                        />
                      )}
                      {derlenebilir && sekme === "derleme" && (
                        <DerlemeCiktisi d={derleme} />
                      )}
                      {sekme === "adim" && (
                        <GorevListesi dil="cpp" onAc={bellekGoreviAc} />
                      )}
                      {derlenebilir && sekme === "adim" && (
                        <>
                          <GorevKarti
                            oku={() => editorRef.current?.getValue() ?? ""}
                            izlendi={!!iz && "sonuc" in iz}
                            onDers={(lesson) =>
                              navigate({ screen: "lessons", lesson })
                            }
                          />
                          {!okumaz && (
                            <details className="cpp-iz-girdi">
                              <summary>
                                {cev("Programın okuyacağı girdi")}
                              </summary>
                              <textarea
                                aria-label={cev("Programın okuyacağı girdi")}
                                rows={2}
                                spellCheck={false}
                                value={girdi}
                                onChange={(e) => girdiDegistir(e.target.value)}
                              />
                            </details>
                          )}
                          <button
                            type="button"
                            className="pb-button cpp-iz-dugme"
                            disabled={mesgul || oturum !== "acik"}
                            onClick={() => void izle()}
                          >
                            {cev("Adım adım izle")}
                          </button>
                          {iz && "sonuc" in iz && iz.sonuc.adimlar.length ? (
                            <CIzPaneli
                              key={iz.no}
                              iz={iz.sonuc}
                              kaynak={iz.kaynak}
                              onSatir={satirVurgula}
                            />
                          ) : iz && "neden" in iz ? (
                            <p className="pb-notice" role="status">
                              {izlenemezMetni(iz.neden, iz.satir)}
                            </p>
                          ) : (
                            <p role="status">
                              {mesgul
                                ? durumMetni
                                : cev(
                                    "Programın gerçekten çalışır; her satırdan önce değişkenlerin, nesnelerin ve işaretçilerin durumu kaydedilir ve burada ileri geri gezilir.",
                                  )}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}

interface CanliParca {
  /** durum: uygulamanın iletisi; programın çıktısı değildir ve kopyalanmaz. */
  tur: "cikti" | "hata" | "girdi" | "durum";
  metin: string;
}

/** Örneğin kendi girdisi. "merhaba" listede girdisizdir; boş ad yerine bir örnek ad konur. */
function varsayilanGirdi(o: SabitOrnek): string {
  return o.girdi || (o.ad === "merhaba" ? cev("Dünya") : "");
}

function KonsolAraclari(p: {
  metin: string;
  temizlenebilir: boolean;
  temizle: () => void;
}) {
  const [bildirim, setBildirim] = useState("");
  return (
    <div className="cpp-konsol-arac">
      <output className="cpp-not">{bildirim}</output>
      <button
        type="button"
        className="lab-dugme"
        disabled={!p.metin}
        title={cev(
          "Yalnız programın yazdığı çıktıyı kopyalar; senin yazdıkların ve durum iletileri alınmaz",
        )}
        onClick={() => {
          navigator.clipboard.writeText(p.metin).then(
            () => setBildirim(cev("Kopyalandı")),
            () => setBildirim(cev("Kopyalanamadı")),
          );
          window.setTimeout(() => setBildirim(""), 2500);
        }}
      >
        <Icon name="copy" size={14} />
        <span className="cpp-arac-ad">{cev("Çıktıyı kopyala")}</span>
      </button>
      <button
        type="button"
        className="lab-dugme"
        disabled={!p.temizlenebilir}
        title={cev("Çıktıyı temizler; yazdığın girdi silinmez")}
        onClick={p.temizle}
      >
        <Icon name="close" size={14} />
        <span className="cpp-arac-ad">{cev("Temizle")}</span>
      </button>
    </div>
  );
}

/** Tek seferde gönderilebilecek satır uzunluğu (arka uç parça sınırı 4096 bayt). */
const CANLI_SATIR_EN_COK = 1000;

function Konsol(p: {
  girdi: string;
  setGirdi: (s: string) => void;
  /** Hazır örneğin kendi girdisi; dosyalarda null. */
  ornekGirdisi: string | null;
  okumaz: boolean;
  onceki: string[];
  girdiKoy: (s: string) => void;
  kilitli: boolean;
  calisma: CalismaSonucu | null;
  hata: CppHata | null;
  asama: Asama;
  durum: string;
  etkilesimli: boolean;
  setEtkilesimli: (b: boolean) => void;
  canli: CanliParca[] | null;
  girdiAcik: boolean;
  bekliyor: boolean;
  gonder: (metin: string | null) => void;
  satiraGit: (satir: number, sutun: number | null) => void;
  /** Çalışan programın metni; yalnız olası nedeni aramak için okunur. */
  kaynak: string;
  derseGit: (ders: string) => void;
}) {
  const c = p.calisma;
  const dizi =
    c?.tuzak?.neden === "diziSiniri" && p.kaynak
      ? diziGozlemi(p.kaynak, c.tuzak.satir, "cpp")
      : null;
  const gozlem = dizi && diziAnlatimi(dizi, "cpp");
  const yardim =
    c &&
    calismaYardimi(
      c,
      p.kaynak,
      p.canli
        ? p.canli
            .filter((x) => x.tur === "girdi")
            .map((x) => x.metin)
            .join("")
        : p.girdi,
    );
  const [satir, setSatir] = useState("");
  const [giden, setGiden] = useState(0);
  const calisiyor = p.asama === "calisiyor" && p.canli !== null && p.girdiAcik;
  // Program çalışmaya başlayınca doğrudan yazılabilir; önceki çalıştırmanın yarım satırı kalmaz.
  const kutu = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setSatir("");
    setGiden(0);
    if (calisiyor) kutu.current?.focus();
  }, [calisiyor]);
  const gecmis = p.onceki.filter((g) => g !== p.girdi);
  const ornekSatirlari = (p.ornekGirdisi ?? "").split("\n").filter(Boolean);
  const siradakiOrnek = ornekSatirlari[giden];
  const gonder = (satirlar: string[]) => {
    for (const x of satirlar) p.gonder(`${x}\n`);
    setGiden(giden + satirlar.length);
    setSatir("");
  };
  const canliParcalar = p.canli?.filter((x) => x.metin) ?? [];
  return (
    <div
      id="cpp-konsol"
      className="cpp-konsol"
      data-kip={p.okumaz ? "yok" : p.etkilesimli ? "calisirken" : "onceden"}
    >
      {p.okumaz ? (
        <p className="cpp-not">
          {cev("Bu örnek girdi istemez; doğrudan çalıştırabilirsin.")}
        </p>
      ) : (
        <div className="cpp-konsol-kip">
          <fieldset className="cpp-etkilesim-secim" disabled={p.kilitli}>
            <legend className="pb-sr">
              {cev("Programa nasıl girdi vereceksin?")}
            </legend>
            <label>
              <input
                type="radio"
                name="cpp-girdi-kipi"
                value="calisirken"
                checked={p.etkilesimli}
                onChange={() => p.setEtkilesimli(true)}
              />
              {cev("Çalışırken yaz")}
            </label>
            <label>
              <input
                type="radio"
                name="cpp-girdi-kipi"
                value="onceden"
                checked={!p.etkilesimli}
                onChange={() => p.setEtkilesimli(false)}
              />
              {cev("Önceden girdi hazırla")}
            </label>
          </fieldset>
          {p.etkilesimli && ornekSatirlari.length > 0 && (
            <p className="cpp-not cpp-ornek-girdi">
              {cev("Örnek girdi: ")}
              <code>{ornekSatirlari.join(" ⏎ ")}</code>
              {calisiyor && siradakiOrnek !== undefined && (
                <button
                  type="button"
                  className="pb-link"
                  onClick={() => {
                    setSatir(siradakiOrnek);
                    kutu.current?.focus();
                  }}
                >
                  {cev("Örnek girdiyi kullan")}
                </button>
              )}
            </p>
          )}
        </div>
      )}
      {!p.okumaz && !p.etkilesimli && (
        <div className="cpp-girdi">
          <textarea
            id="cpp-girdi"
            className="pb-input"
            rows={3}
            aria-label={cev("Hazırlanan girdi")}
            spellCheck={false}
            maxLength={GIRDI_EN_COK}
            value={p.girdi}
            readOnly={p.kilitli}
            placeholder={cev("Programın okuyacağı değerler")}
            aria-describedby="cpp-girdi-not"
            onChange={(e) => p.setGirdi(e.target.value)}
          />
          <p id="cpp-girdi-not" className="cpp-not">
            {cev("Program bunu başlarken okur. Yazdıkların çıktıda görünmez.")}
          </p>
          <div className="cpp-girdi-islem">
            {ornekSatirlari.length > 0 && p.girdi !== p.ornekGirdisi && (
              <button
                type="button"
                className="pb-link"
                disabled={p.kilitli}
                onClick={() => p.girdiKoy(p.ornekGirdisi ?? "")}
              >
                {cev("Örnek girdiyi kullan")}
              </button>
            )}
            {gecmis.length > 0 && (
              <select
                className="pb-input"
                aria-label={cev("Önceki girdiler")}
                disabled={p.kilitli}
                value=""
                onChange={(e) =>
                  p.girdiKoy(gecmis[Number(e.target.value)] ?? p.girdi)
                }
              >
                <option value="" disabled>
                  {cev("Önceki girdiler (")}
                  {gecmis.length})
                </option>
                {gecmis.map((g, i) => (
                  <option key={g} value={i}>
                    {g.replaceAll("\n", " ⏎ ").slice(0, 60)}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      )}
      <div className="cpp-cikti">
        {p.hata && (
          <div className="cpp-hata" role="alert">
            <strong>{hataBasligi(p.hata)}</strong>
            <details className="cpp-ayrinti">
              <summary>{cev("Teknik ayrıntılar")}</summary>
              <pre>{p.hata.mesaj}</pre>
            </details>
          </div>
        )}
        {!c && !p.hata && !calisiyor && (
          <p className="cpp-bos">
            {p.asama === "bos"
              ? cev("Programın çıktısı burada görünecek. Çalıştır'a bas (F5).")
              : p.durum}
          </p>
        )}
        {(canliParcalar.length > 0 || calisiyor) && (
          <form
            className="cpp-canli"
            onSubmit={(e) => {
              e.preventDefault();
              if (calisiyor) gonder([satir]);
            }}
          >
            <span role="log" aria-label={cev("Program çıktısı")}>
              {canliParcalar.map((x, i) => (
                // Döküm yalnız sona eklenir; sıra numarası kimliktir.
                // biome-ignore lint/suspicious/noArrayIndexKey: sıra değişmez
                <span key={i} className={`cpp-canli-${x.tur}`}>
                  {x.tur === "girdi" && (
                    <span className="pb-sr">{cev("Senin yazdığın:")} </span>
                  )}
                  {x.metin}
                </span>
              ))}
            </span>
            {calisiyor && (
              <input
                id="cpp-canli-girdi"
                className="cpp-canli-kutu"
                ref={kutu}
                aria-label={cev("Programa yaz, Enter ile gönder")}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                maxLength={CANLI_SATIR_EN_COK}
                value={satir}
                onChange={(e) => setSatir(e.target.value)}
                onPaste={(e) => {
                  const m = e.clipboardData.getData("text");
                  if (!m.includes("\n")) return;
                  // Çok satırlı metin satır satır gönderilir; sonuncusu kutuda kalır.
                  e.preventDefault();
                  const l = m.replaceAll("\r", "").split("\n");
                  const son = l.pop() ?? "";
                  gonder(
                    [satir + (l[0] ?? ""), ...l.slice(1)].map((x) =>
                      x.slice(0, CANLI_SATIR_EN_COK),
                    ),
                  );
                  setSatir(son);
                }}
              />
            )}
          </form>
        )}
        {calisiyor && (
          <div className="cpp-canli-alt">
            <span className="cpp-not">
              {p.bekliyor
                ? cev("Program girdi bekliyor olabilir. Yazıp Enter'a bas.")
                : cev(
                    "Program çalışıyor. Bir değer isterse yazıp Enter'a bas.",
                  )}
            </span>
            <button
              type="button"
              className="pb-link"
              title={cev(
                "Programa başka girdi olmadığını bildirir (EOF). Girdi bitene kadar okuyan programlarda gerekir.",
              )}
              onClick={() => p.gonder(null)}
            >
              {cev("Girdiyi bitir")}
            </button>
          </div>
        )}
        {c && (
          <>
            {!p.canli && c.stdout && (
              <pre className="cpp-stdout">{c.stdout}</pre>
            )}
            {!p.canli && c.stderr && (
              <pre className="cpp-stderr" title={cev("Hata akışı (std::cerr)")}>
                {c.stderr}
              </pre>
            )}
            {!c.stdout && !c.stderr && (
              <p className="cpp-bos">
                {cev("Program ekrana bir şey yazmadı.")}
              </p>
            )}
            {c.tuzak && (
              <div className="cpp-tuzak" role="alert">
                <strong>{tuzakAciklamasi(c.tuzak, c.stderr).ad}</strong>
                {gozlem ? (
                  <>
                    <span>{gozlem.neden}</span>
                    <pre className="pb-kod-ornek">{gozlem.duzeltme}</pre>
                  </>
                ) : (
                  <span>{tuzakAciklamasi(c.tuzak, c.stderr).oneri}</span>
                )}
                {c.tuzak.satir !== null && (
                  <button
                    type="button"
                    className="pb-link"
                    onClick={() => p.satiraGit(c.tuzak?.satir ?? 1, null)}
                  >
                    {c.tuzak.satir}
                    {cev(". satıra git")}
                  </button>
                )}
                <DersBagi
                  ders={TUZAK_DERSI[c.tuzak.neden]}
                  derseGit={p.derseGit}
                />
              </div>
            )}
            {yardim && (
              <div className="cpp-tuzak cpp-yardim" role="status">
                <strong>{yardim.baslik}</strong>
                <span>{yardim.oneri}</span>
                <span>
                  <b>{cev("Hatırla:")}</b> {yardim.hatirla}
                </span>
                {yardim.satir !== null && (
                  <button
                    type="button"
                    className="pb-link"
                    onClick={() => p.satiraGit(yardim.satir ?? 1, null)}
                  >
                    {yardim.satir}
                    {cev(". satıra git")}
                  </button>
                )}
                <DersBagi ders={yardim.ders} derseGit={p.derseGit} />
              </div>
            )}
            <p className={`cpp-son cpp-durum-${calismaDurumu(c).asama}`}>
              {calismaDurumu(c).metin}
              {c.tuzak ? "" : cev(" Çıkış kodu {0}", cikisKodu(c.cikis))} ·{" "}
              {sureMetni(c.sureMs)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Sorunlar(p: {
  derleme: DerlemeSonucu | null;
  satiraGit: (satir: number, sutun: number | null) => void;
  derseGit: (ders: string) => void;
}) {
  const t = p.derleme?.tanilar ?? [];
  if (!p.derleme)
    return <p className="cpp-bos">{cev("Henüz derleme yapılmadı.")}</p>;
  if (t.length === 0)
    return <p className="cpp-bos">{cev("Derleyici sorun bildirmedi.")}</p>;
  return (
    <ul className="cpp-sorunlar">
      {t.map((s, i) => (
        // Liste bir derlemenin değişmeyen anlık kopyasıdır; aynı satırda aynı ileti yinelenebilir.
        // biome-ignore lint/suspicious/noArrayIndexKey: sıra değişmez, sıra numarası kimliktir
        <li key={`${i}-${s.satir}-${s.sutun}`}>
          <button
            type="button"
            className={`cpp-sorun cpp-sorun-${s.tur}`}
            disabled={s.satir === null}
            onClick={() => s.satir !== null && p.satiraGit(s.satir, s.sutun)}
          >
            <span className="cpp-sorun-tur">
              {s.tur === "hata"
                ? cev("Hata")
                : s.tur === "uyari"
                  ? cev("Uyarı")
                  : cev("Not")}
            </span>
            {s.satir !== null && (
              <span className="cpp-sorun-yer">
                {cev("Satır")} {s.satir}
                {s.sutun !== null ? cev(", Sütun {0}", s.sutun) : ""}
              </span>
            )}
            <span className="cpp-sorun-ileti">
              {aciklama(s.ileti) && <strong>{aciklama(s.ileti)}</strong>}
              <code>{s.ileti}</code>
            </span>
          </button>
          <HataAyrintisi ileti={s.ileti} derseGit={p.derseGit} />
        </li>
      ))}
    </ul>
  );
}

/** Rehberde bulunan ileti için neden, küçük örnek ve ders bağlantısı. */
function HataAyrintisi(p: { ileti: string; derseGit: (ders: string) => void }) {
  const m = hataMaddesi(p.ileti);
  if (!m) return null;
  return (
    <details className="cpp-hata-ayrinti">
      <summary>{cev("Nasıl düzeltirim?")}</summary>
      {HATIRLA[m.id] && (
        <p>
          <b>{cev("Hatırla:")}</b> {HATIRLA[m.id]}
        </p>
      )}
      <p>
        <b>{cev("Olası neden:")}</b> {m.neden}
      </p>
      <div className="cpp-hata-ornek">
        <div>
          <span>{cev("Hatalı örnek")}</span>
          <pre>{m.yanlis}</pre>
        </div>
        <div>
          <span>{cev("Düzeltilmiş örnek")}</span>
          <pre>{m.dogru}</pre>
        </div>
      </div>
      <DersBagi ders={m.ders} derseGit={p.derseGit} />
    </details>
  );
}

function DersBagi(p: {
  ders: string | undefined;
  derseGit: (ders: string) => void;
}) {
  const ders = CATALOG.find((d) => d.id === p.ders);
  return (
    ders && (
      <button
        type="button"
        className="pb-link"
        onClick={() => p.derseGit(ders.id)}
      >
        {cev("Derse git:")} {ders.title}
      </button>
    )
  );
}

function DerlemeCiktisi({ d }: { d: DerlemeSonucu | null }) {
  if (!d) return <p className="cpp-bos">{cev("Henüz derleme yapılmadı.")}</p>;
  const dm = derlemeDurumu(d);
  return (
    <div className="cpp-derleme">
      <p className={`cpp-son cpp-durum-${dm.asama}`}>
        {dm.metin} {cev("Süre")} {sureMetni(d.sureMs)}.
      </p>
      {d.hamTani ? (
        <pre className="cpp-ham">{d.hamTani}</pre>
      ) : (
        <p className="cpp-bos">{cev("Derleyici ileti yazmadı.")}</p>
      )}
    </div>
  );
}
