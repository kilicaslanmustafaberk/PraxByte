import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { modalOpen } from "../app/escape";
import { navigate, viewFor } from "../app/navigation";
import { exitApp } from "../app/platform";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { flushSettings, getSettings, useSettings } from "../app/settingsStore";
import { loadEditorModule } from "../editor/loadEditor";
import {
  type CodeEditor,
  type CursorPosition,
  EDITOR_LABELS,
  type EditorEvents,
  type EditorKind,
  type EditorModule,
  type EditorOptions,
} from "../editor/types";
import { CATALOG } from "../lessons/catalog";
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
  derlemeDurumu,
  eskiYanitMi,
  hataBasligi,
  hataya,
  ORNEK_BILGI,
  ORNEK_GRUPLARI,
  ornekAdi,
  sureMetni,
} from "./bicim.ts";
import {
  type DerstenGelis,
  dersKaydirmasiKaydet,
  derstenGelisiAl,
  projedenMi,
} from "./dersBagi.ts";
import { useCppDosyalari } from "./dosyalar";
import { type Damga, dosyayiDerle, KaynakTakibi } from "./kaynakTakibi.ts";
import { aciklama } from "./tani.ts";
import type {
  CalismaSonucu,
  CppHata,
  DerlemeSonucu,
  PaketDurumu,
  SabitOrnek,
} from "./types.ts";
import "../prototype/prototype.css";
import "../lab/lab.css";
import "./cpplab.css";

/**
 * C++ laboratuvarı ekranı (0.7.3B). Yalnız Rust'taki üç sabit örnek gerçek LLVM-MinGW ile
 * derlenip yalıtılmış süreçte çalıştırılır. Derlemeye gönderilen metin editörden değil,
 * `cpp_ornekler` listesinden gelir; Rust da her kaynağı ayrıca birebir karşılaştırır. Editör
 * hazır örneklerde salt okunur. Ayrı profil dosyaları yalnız düzenleme içindir. Sağ panel (değişkenler, bellek, çağrı yığını)
 * hata ayıklayıcı aşamasında eklenecek; şimdilik boş panel gösterilmez.
 */

type Sekme = "konsol" | "sorunlar" | "derleme";
type Islem = "derle" | "calistir" | "durdur";

const SEKMELER: { id: Sekme; ad: string }[] = [
  { id: "konsol", ad: "Konsol" },
  { id: "sorunlar", ad: "Sorunlar" },
  { id: "derleme", ad: "Derleme çıktısı" },
];

const DUGMELER: {
  islem: Islem;
  ad: string;
  kisayol: string;
  simge: IconName;
}[] = [
  { islem: "derle", ad: "Derle", kisayol: "F7", simge: "build" },
  { islem: "calistir", ad: "Çalıştır", kisayol: "F5", simge: "play" },
  { islem: "durdur", ad: "Durdur", kisayol: "Shift+F5", simge: "stop" },
];

const adimlar = [
  [
    ".cpp-ornekler",
    "Örnek seç",
    "Merhaba ile başla. Soldaki diğer iki örnek derleme hatasını ve bitmeyen döngüyü gösterir.",
  ],
  [
    ".cpp-ekran .pb-editor-tabs",
    "Kodu incele",
    "Hazır örnekler salt okunur. Çalışma dosyalarında kendi kodunu kaydedebilirsin. Yalnız hazır örnekler derlenir.",
  ],
  [
    "#cpp-girdi",
    "Program girdisi",
    "Merhaba örneği için adını buraya yaz. Program bu metni çalışmaya başladığında alır.",
  ],
  [
    "[data-islem=derle]",
    "Derle",
    "F7 ile seçtiğin hazır örneği derle. Derleyici hatalarını Sorunlar sekmesinde bulabilirsin.",
  ],
  [
    "[data-islem=calistir]",
    "Çalıştır",
    "F5 gerekirse önce derler, sonra programı çalıştırır. Çıktı konsolda görünür.",
  ],
  [
    "[data-islem=durdur]",
    "Durdur",
    "Devam eden derlemeyi veya çalışan programı Shift+F5 ile durdurabilirsin.",
  ],
  [
    "#cpp-alt .lab-sekmeler",
    "Sonuçları incele",
    "Konsolda çıktıyı oku. Sorunlar sekmesinde bir iletiye basarak satıra git. Derleme çıktısı özgün metni gösterir.",
  ],
] as const;
const GIRDI_EN_COK = 16 * 1024;
const ALT_EN_AZ = 120;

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

  const [paket, setPaket] = useState<PaketDurumu | null>(null);
  const [ornekler, setOrnekler] = useState<SabitOrnek[] | CppHata | null>(null);
  const [secili, setSecili] = useState<string | null>(null);
  const [oturum, setOturum] = useState<"aciliyor" | "acik" | CppHata>(
    "aciliyor",
  );
  const [asama, setAsama] = useState<Asama>("bos");
  const [durum, setDurum] = useState("Hazır");
  const [derleme, setDerleme] = useState<DerlemeSonucu | null>(null);
  const [calisma, setCalisma] = useState<CalismaSonucu | null>(null);
  // 0.7.3F etkileşimli konsol: çalışırken girdi gönderme ve canlı çıktı dökümü.
  const [etkilesimli, setEtkilesimli] = useState(false);
  const [canli, setCanli] = useState<CanliParca[] | null>(null);
  const [bekliyor, setBekliyor] = useState(false);
  const cozucu = useRef<{ cikti: TextDecoder; hata: TextDecoder } | null>(null);
  const [hata, setHata] = useState<CppHata | null>(null);
  const [durdurulabilir, setDurdurulabilir] = useState(false);
  const [sekme, setSekme] = useState<Sekme>("konsol");
  const [girdi, setGirdi] = useState("Dünya");
  const [solAcik, setSolAcik] = useState(true);
  const [altAcik, setAltAcik] = useState(true);
  const [altBoy, setAltBoy] = useState(260);
  const [alanBoyu, setAlanBoyu] = useState(800);
  const [imlec, setImlec] = useState<CursorPosition>({ line: 1, column: 1 });
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const [editorHazir, setEditorHazir] = useState(false);

  const editorRef = useRef<CodeEditor | null>(null);
  const belgeler = useCppDosyalari(session, editorRef, active?.id ?? null);
  const [kaliciOnay, setKaliciOnay] = useState<string | null>(null);
  const sonaDondu = useRef(false);
  /** 0.7.4A: dersten açıldıysa kaynak ders ve dönüş konumu. */
  const [dersten] = useState<DerstenGelis | null>(() => derstenGelisiAl());
  const derstenAcildi = useRef(false);
  const { dosya } = belgeler;
  const alan = useRef<HTMLDivElement>(null);
  /** Her kullanıcı işlemi yeni numara alır; daha eski işlemin yanıtı ekrana yazılmaz. */
  const isNo = useRef(0);
  /** Rust'ta süren isteğin numarası (olaylardan); Durdur bunu iptal eder. */
  const etkinIstek = useRef<number | null>(null);
  /** 0.7.7B: sonuçların ait olduğu metin sürümü. */
  const takip = useRef(new KaynakTakibi());
  /** Son başarılı derlemenin kaynak damgası; metin değişmediyse yeniden derlenmez. */
  const derlenen = useRef<Damga | null>(null);
  /** Derlemeden sonra kod değişti: sonuçlar eski metne aittir. */
  const [eskidi, setEskidi] = useState(false);
  const gecis = useRef(false);

  const liste = Array.isArray(ornekler) ? ornekler : [];
  const ornek = dosya ? null : (liste.find((o) => o.ad === secili) ?? null);
  /** Öğrenci dosyası yalnız Rust izin verirse derlenir (güvenlik kabulüne kadar kapalı). */
  const dosyaDerlenir = !!dosya && paket?.kullaniciKodu === true;
  const derlenebilir = !!ornek || dosyaDerlenir;
  const mesgul = asama === "derleniyor" || asama === "calisiyor";

  // ------------------------------------------------------------ Oturum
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
        mesaj: "C++ laboratuvarı için bir profille giriş yapın.",
      });
      return () => {
        canli = false;
      };
    }
    setOturum("aciliyor");
    servis
      .ac(session, (o) => {
        if (o.tur === "derleniyor" || o.tur === "calisiyor") {
          etkinIstek.current = o.istek;
          setDurdurulabilir(true);
          setAsama(o.tur);
          setDurum(o.tur === "derleniyor" ? "Derleniyor…" : "Çalışıyor…");
        } else if (o.tur === "bitti") {
          etkinIstek.current = null;
          setDurdurulabilir(false);
        }
      })
      .then(
        () => canli && setOturum("acik"),
        (e) => canli && setOturum(hataya(e)),
      );
    return () => {
      canli = false;
      isNo.current += 1;
      // Laboratuvardan çıkınca oturum kapanır; süren iş Rust'ta iptal edilir.
      void servis.kapat().catch(() => {});
    };
  }, [servis, session]);

  // ------------------------------------------------------------ Editör
  useEffect(() => {
    let canli = true;
    loadEditorModule(kind).then(
      (m) => canli && setModule(m),
      (e: unknown) =>
        canli && setEditorHatasi(`Editör yüklenemedi: ${String(e)}`),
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
      ariaLabel: "C++ laboratuvarı kod editörü",
    }),
    [],
  );

  const events: EditorEvents = {
    onChange: () => {
      if (belgeler.dosya) {
        takip.current.degisti();
        if (derleme) {
          // Konumlar kayar; eski işaretler yeni satırlarda yanlış yeri gösterirdi.
          setEskidi(true);
          editorRef.current?.setDiagnostics([]);
        }
      }
      belgeler.degisti();
    },
    onCursorChange: setImlec,
  };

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
    editorRef.current?.setDiagnostics(
      (derleme?.tanilar ?? [])
        .filter((t) => t.satir !== null)
        .map((t) => ({
          line: t.satir ?? 1,
          ...(t.sutun !== null
            ? { startColumn: t.sutun, endColumn: t.sutun + 1 }
            : {}),
          severity:
            t.tur === "hata" ? "error" : t.tur === "uyari" ? "warning" : "info",
          message: [aciklama(t.ileti), t.ileti].filter(Boolean).join("\n"),
        })),
    );
  }, [editorHazir, derleme]);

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
  const temizle = useCallback(() => {
    setDerleme(null);
    setCalisma(null);
    setHata(null);
    setEskidi(false);
    setCanli(null);
    setBekliyor(false);
  }, []);

  /** Canlı dökümün sonuna metin ekler; aynı türden ardışık parçalar birleşir. */
  const canliEkle = useCallback((tur: CanliParca["tur"], metin: string) => {
    if (!metin) return;
    setCanli((l) => {
      const liste = l ?? [];
      const son = liste[liste.length - 1];
      if (son && son.tur === tur && tur !== "girdi")
        return [...liste.slice(0, -1), { tur, metin: son.metin + metin }];
      // Döküm, çıktı sınırının (2 × 64 KiB) ötesinde büyümesin.
      return [...liste, { tur, metin }].slice(-400);
    });
  }, []);

  const akisIsle = useCallback(
    (a: CppAkis) => {
      const c = cozucu.current;
      if (!c) return;
      if (a.tur === "cikti" || a.tur === "hata")
        // Çok baytlı bir karakter iki parçaya bölünebilir; akış kipinde çözülür.
        canliEkle(
          a.tur,
          c[a.tur].decode(Uint8Array.from(a.veri), { stream: true }),
        );
      else if (a.tur === "bekliyor") setBekliyor(true);
      else if (a.tur === "suruyor") setBekliyor(false);
      else
        canliEkle("hata", "\nGirdi sınırı (16 KiB) aşıldı; girdi kapatıldı.\n");
    },
    [canliEkle],
  );

  const girdiGonder = useCallback(
    (metin: string | null) => {
      const istek = etkinIstek.current;
      if (istek === null) return;
      if (metin !== null) canliEkle("girdi", metin);
      else canliEkle("girdi", "[girdi bitti]\n");
      servis.girdiGonder(istek, metin).catch((e) => {
        canliEkle("hata", `\n${hataya(e).mesaj}\n`);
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
      setDurum("Derleniyor…");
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
        setSekme(d.tanilar.length > 0 ? "sorunlar" : "derleme");
        return false;
      }
      derlenen.current = damga;
      return true;
    },
    [servis, belgeler.surum],
  );

  const derle = useCallback(async () => {
    if (oturum !== "acik" || !derlenebilir || mesgul) return;
    const no = ++isNo.current;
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
    temizle();
    setAltAcik(true);
    setSekme("konsol");
    try {
      if (
        !takip.current.guncel(derlenen.current) &&
        !(await derleAdim(no, ornek))
      )
        return;
      if (no !== isNo.current) return;
      setAsama("calisiyor");
      setDurum("Çalışıyor…");
      let c: CalismaSonucu;
      if (etkilesimli) {
        cozucu.current = { cikti: new TextDecoder(), hata: new TextDecoder() };
        // İlk girdi tamamlanmış satır sayılır; yoksa çalışırken yazılan satırla birleşirdi.
        const ilk = girdi && !girdi.endsWith("\n") ? `${girdi}\n` : girdi;
        setCanli(ilk ? [{ tur: "girdi", metin: ilk }] : []);
        c = await servis.calistir(ilk, (a) => {
          if (no === isNo.current) akisIsle(a);
        });
        const k = cozucu.current;
        if (k && no === isNo.current) {
          canliEkle("cikti", k.cikti.decode());
          canliEkle("hata", k.hata.decode());
        }
        cozucu.current = null;
        setBekliyor(false);
      } else {
        c = await servis.calistir(girdi);
      }
      if (no !== isNo.current) return;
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
    etkilesimli,
    akisIsle,
    canliEkle,
  ]);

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
    setDurum(
      ad || paket?.kullaniciKodu ? "Hazır" : "Düzenleme · çalıştırma kapalı",
    );
    setDurdurulabilir(false);
    etkinIstek.current = null;
    setSekme("konsol");
  }
  function ornekSec(ad: string) {
    // Öğrencinin kendi seçimi, son dosyaya otomatik dönüşten önce gelir.
    sonaDondu.current = true;
    if (ad === secili) return;
    const g = liste.find((o) => o.ad === ad)?.girdi;
    void belgeler.sec(null, () => {
      secim(ad);
      // Kütüphane örneği kendi örnek girdisiyle gelir; öğrenci değiştirebilir.
      if (g) setGirdi(g);
    });
  }
  function yeni(kod: string) {
    sonaDondu.current = true;
    const id = `cpp-${belgeler.ad.trim()}`;
    void belgeler.sec(id, () => secim(null, id), kod);
  }
  function dosyaAc(id: string) {
    sonaDondu.current = true;
    void belgeler.sec(id, () => secim(null, id));
  }
  // Son kullanılan çalışma dosyasına bir kez dönülür (profil başına, yalnız dosya hâlâ varsa).
  useEffect(() => {
    if (sonaDondu.current || !belgeler.hazir || !editorHazir) return;
    sonaDondu.current = true;
    // Dersten gelindiyse dersin örneği açılır; son dosyaya dönülmez.
    if (dersten) return;
    const son = belgeler.sonDosya;
    if (son && belgeler.isimler.includes(son))
      void belgeler.sec(son, () => secim(null, son));
  });

  const etkin: Record<Islem, boolean> = {
    derle: oturum === "acik" && derlenebilir && !mesgul,
    calistir: oturum === "acik" && derlenebilir && !mesgul,
    durdur: mesgul && durdurulabilir,
  };
  const islemYap = (i: Islem) => {
    if (!etkin[i] || gecis.current) return;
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
  const ayril = (is: () => Promise<void>) =>
    belgeler.gec(async () => {
      if (gecis.current) return false;
      gecis.current = true;
      isNo.current += 1;
      await servis.kapat().catch(() => {});
      await is();
      return true;
    });
  // Dersten gelinen örnek, örnek listesi ve editör hazır olunca bir kez seçilir.
  useEffect(() => {
    if (!dersten || derstenAcildi.current || !editorHazir) return;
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
    void ayril(() => navigate({ screen: "lessons", lesson: dersten.ders }));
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
  const serit = oturumHatasi ?? ornekHatasi;
  const altEnCok = Math.max(ALT_EN_AZ, Math.round(alanBoyu * 0.7));
  const altGercek = Math.min(Math.max(altBoy, ALT_EN_AZ), altEnCok);
  const derleyici = paket?.hazir
    ? `LLVM-MinGW ${paket.surum ?? ""} · Clang ${paket.llvm ?? ""}`.trim()
    : "LLVM-MinGW";

  return (
    <Shell
      screen="cpplab"
      trail={["C++ laboratuvarı", ad]}
      unsavedFiles={() => []}
      onLeave={(k) =>
        void ayril(async () => {
          if (k !== "exit") return leaveProfile();
          await flushSettings();
          await exitApp();
        })
      }
      onBack={() => git("home")}
      onNavigate={git}
      onEditorSwitch={(yeni) => {
        if (yeni !== kind)
          void ayril(() => navigate({ screen: "cpplab", editor: yeni }));
      }}
      actions={
        <span
          className="lab-kimlik"
          title="Gerçek derleme: kod LLVM-MinGW ile derlenir ve yalıtılmış bir süreçte çalışır. Bu aşamada yalnız hazır örnekler çalıştırılabilir."
        >
          Gerçek derleyici · C++20
        </span>
      }
      status={
        <>
          <span className={`lab-durum cpp-durum-${asama}`} role="status">
            {durum}
          </span>
          <span>C++20</span>
          <span>{derleyici}</span>
          {derleme && <span>Derleme {sureMetni(derleme.sureMs)}</span>}
          {calisma && <span>Çalışma {sureMetni(calisma.sureMs)}</span>}
          <span className="pb-status-push" />
          <span>
            Satır {imlec.line}, Sütun {imlec.column}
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
          label={adim === adimlar.length - 1 ? "Bitir" : "İleri"}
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
        <div
          className="lab-arac"
          role="toolbar"
          aria-label="C++ laboratuvarı komutları"
        >
          {DUGMELER.map((d) => (
            <button
              key={d.islem}
              type="button"
              className="lab-dugme"
              aria-disabled={!etkin[d.islem]}
              aria-keyshortcuts={d.kisayol}
              title={`${d.ad} (${d.kisayol})`}
              data-islem={d.islem}
              onClick={() => islemYap(d.islem)}
            >
              <Icon name={d.simge} size={16} />
              <span className="lab-dugme-ad">{d.ad}</span>
            </button>
          ))}
          {dosya && (
            <>
              <button
                type="button"
                className="lab-dugme"
                onClick={() => void belgeler.kaydet()}
                aria-keyshortcuts="Control+s"
              >
                Kaydet
              </button>
              <output>{belgeler.durum}</output>
            </>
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
              setAdim(0);
            }}
          >
            Öğretici
          </button>
          <button
            type="button"
            className="pb-icon-button"
            aria-pressed={solAcik}
            aria-label={`Örnekler paneli ${solAcik ? "gizle" : "göster"}`}
            title={`Örnekler paneli ${solAcik ? "gizle" : "göster"}`}
            onClick={() => setSolAcik((v) => !v)}
          >
            <Icon name="panelLeft" size={17} />
          </button>
          <button
            type="button"
            className="pb-icon-button"
            aria-pressed={altAcik}
            aria-label={`Alt panel ${altAcik ? "gizle" : "göster"}`}
            title={`Alt panel ${altAcik ? "gizle" : "göster"}`}
            onClick={() => setAltAcik((v) => !v)}
          >
            <Icon name="panelBottom" size={17} />
          </button>
        </div>
        {dersten && (
          <output className="cpp-bilgi-serit cpp-dersten">
            {projedenMi(dersten.ders)
              ? `Projeden açıldı: ${projectMeta(dersten.ders)?.title ?? dersten.ders}. Örnek çözüm salt okunurdur; kendi çözümünü ayrı bir dosyaya yaz. `
              : `Dersten açıldı: ${CATALOG.find((l) => l.id === dersten.ders)?.title ?? dersten.ders}. Hazır örnek salt okunurdur; kendi dosyan ayrı kaydedilir. `}
            <button
              type="button"
              className="pb-button"
              disabled={mesgul}
              onClick={derseDon}
            >
              {projedenMi(dersten.ders) ? "Projeye dön" : "Derse dön"}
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
                {hataBasligi(serit)} Derleme ve çalıştırma şu an yapılamaz;
                diğer bölümler etkilenmez.
              </span>
              <details className="cpp-ayrinti">
                <summary>Teknik ayrıntı</summary>
                <pre>{serit.mesaj}</pre>
              </details>
            </div>
          </div>
        )}
        {oturum === "aciliyor" && (
          <output className="cpp-bilgi-serit">Dil paketi doğrulanıyor…</output>
        )}
        <div
          ref={alan}
          className="pb-workspace lab-alan"
          style={{
            gridTemplateColumns: solAcik
              ? "240px 6px minmax(0, 1fr)"
              : "minmax(0, 1fr)",
          }}
        >
          {solAcik && (
            <>
              <aside
                id="cpp-sol"
                className="pb-panel cpp-sol"
                aria-label="C++ örnekleri ve dosyaları"
              >
                <h2>Hazır örnekler</h2>
                {ORNEK_GRUPLARI.map((grup) => {
                  const ogeler = liste.filter(
                    (o) =>
                      (ORNEK_BILGI[o.ad]?.grup ?? "Laboratuvar denemeleri") ===
                        grup &&
                      // Proje çözümü kendiliğinden gösterilmez; yalnız açıksa listelenir.
                      (grup !== "Proje çözümleri" || o.ad === secili),
                  );
                  if (!ogeler.length) return null;
                  const icinde = ogeler.some((o) => o.ad === secili);
                  return (
                    <details
                      key={grup}
                      className="cpp-grup"
                      open={icinde || undefined}
                    >
                      <summary>
                        {grup}{" "}
                        <span className="cpp-sayi">({ogeler.length})</span>
                      </summary>
                      <ul className="cpp-ornekler">
                        {ogeler.map((o) => (
                          <li key={o.ad}>
                            <button
                              type="button"
                              className="cpp-ornek"
                              data-ornek={o.ad}
                              aria-current={
                                o.ad === secili ? "true" : undefined
                              }
                              disabled={!editorHazir}
                              onClick={() => ornekSec(o.ad)}
                            >
                              <Icon name="book" size={15} />
                              <span>{ornekAdi(o.ad)}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </details>
                  );
                })}
                {ornek && ORNEK_BILGI[ornek.ad] && (
                  <div className="cpp-aciklama">
                    <p>{ORNEK_BILGI[ornek.ad]?.aciklama}</p>
                    {ORNEK_BILGI[ornek.ad]?.hedef && (
                      <p>
                        <strong>Öğrenme hedefi:</strong>{" "}
                        {ORNEK_BILGI[ornek.ad]?.hedef}
                      </p>
                    )}
                    {ornek.girdi && (
                      <p>
                        <strong>Örnek girdi:</strong>{" "}
                        <code>{ornek.girdi.replaceAll("\n", " ⏎ ")}</code>
                      </p>
                    )}
                  </div>
                )}
                <h2>Dosyalarım</h2>
                <form
                  className="cpp-yeni"
                  onSubmit={(e) => {
                    e.preventDefault();
                    yeni("");
                  }}
                >
                  <label htmlFor="cpp-ad">Dosya adı (.cpp)</label>
                  <input
                    id="cpp-ad"
                    className="pb-input"
                    value={belgeler.ad}
                    maxLength={40}
                    placeholder="Örneğin toplam"
                    disabled={!belgeler.hazir || !editorHazir || mesgul}
                    onChange={(e) => belgeler.setAd(e.target.value)}
                  />
                  <button
                    className="pb-button"
                    disabled={!belgeler.ad.trim() || mesgul}
                    type="submit"
                  >
                    Yeni dosya
                  </button>
                  {ornek && (
                    <button
                      className="pb-button"
                      disabled={!belgeler.ad.trim() || mesgul}
                      type="button"
                      onClick={() => yeni(ornek.kaynak)}
                    >
                      Örneği kopyala
                    </button>
                  )}
                </form>
                <p className="cpp-not">
                  Dosyalar profiline otomatik kaydedilir. Yalnız hazır örnekler
                  çalışır.
                </p>
                {dosya && (
                  <div className="cpp-dosya-islem">
                    <button
                      type="button"
                      className="pb-button"
                      disabled={!belgeler.ad.trim() || mesgul}
                      title="Açık dosyaya Dosya adı alanındaki adı verir"
                      onClick={() => void belgeler.yenidenAdlandir(belgeler.ad)}
                    >
                      Yeniden adlandır
                    </button>
                    <button
                      type="button"
                      className="pb-button"
                      disabled={mesgul}
                      title="Açık dosyayı çöp kutusuna taşır; geri alınabilir"
                      onClick={() =>
                        void belgeler.sil(() => secim(liste[0]?.ad ?? null))
                      }
                    >
                      Sil
                    </button>
                  </div>
                )}
                {belgeler.sonSilinen && (
                  <output className="cpp-not cpp-geri-al">
                    {belgeler.sonSilinen.slice(4)}.cpp çöp kutusuna taşındı.{" "}
                    <button
                      type="button"
                      className="pb-link-button"
                      disabled={mesgul}
                      onClick={() => {
                        const id = belgeler.sonSilinen;
                        if (id)
                          void belgeler
                            .geriYukle(id)
                            .then((ok) => ok && dosyaAc(id));
                      }}
                    >
                      Geri al
                    </button>
                  </output>
                )}
                <ul className="cpp-ornekler">
                  {belgeler.isimler.map((id) => (
                    <li key={id}>
                      <button
                        type="button"
                        className="cpp-ornek cpp-dosya"
                        disabled={!editorHazir || mesgul}
                        aria-current={dosya === id ? "true" : undefined}
                        onClick={() => {
                          if (dosya !== id) dosyaAc(id);
                        }}
                      >
                        {id.slice(4)}.cpp
                      </button>
                    </li>
                  ))}
                </ul>
                {belgeler.cop.length > 0 && (
                  <details className="cpp-cop">
                    <summary>Çöp kutusu ({belgeler.cop.length})</summary>
                    <ul>
                      {belgeler.cop.map((c) => (
                        <li key={c.id}>
                          <span title={c.id.slice(4)}>{c.id.slice(4)}.cpp</span>
                          <button
                            type="button"
                            className="pb-link-button"
                            disabled={mesgul}
                            onClick={() => void belgeler.geriYukle(c.id)}
                          >
                            Geri yükle
                          </button>
                          <button
                            type="button"
                            className="pb-link-button cpp-tehlike"
                            disabled={mesgul}
                            onClick={() => {
                              if (kaliciOnay !== c.id) setKaliciOnay(c.id);
                              else {
                                setKaliciOnay(null);
                                void belgeler.kaliciSil(c.id);
                              }
                            }}
                          >
                            {kaliciOnay === c.id
                              ? "Eminim, kalıcı sil"
                              : "Kalıcı sil"}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </aside>
              <div className="pb-splitter-yer" aria-hidden="true" />
            </>
          )}
          <div
            className="pb-center"
            style={{
              gridTemplateRows: altAcik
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
                  <Icon name="book" size={15} />
                  <span className="lab-sekme-ad">
                    {ad}
                    {!dosya && " · ornek.cpp"}
                  </span>
                </div>
                <div className="lab-editor-bilgi">
                  <span className="lab-not">
                    {dosya ? "Ctrl+S · Kaydet" : "Salt okunur örnek"}
                  </span>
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
                  onError={(m) => setEditorHatasi(`Editör açılamadı: ${m}`)}
                />
              ) : (
                <div className="pb-editor-loading" role="status">
                  {editorHatasi ?? `${EDITOR_LABELS[kind]} yükleniyor…`}
                </div>
              )}
            </section>
            {altAcik && (
              <>
                <Splitter
                  orientation="horizontal"
                  label="Alt panel yüksekliği"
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
                  aria-label="Alt panel"
                >
                  <div className="lab-alt">
                    <div
                      className="pb-tabs lab-sekmeler"
                      role="tablist"
                      aria-label="Alt panel"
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
                    </div>
                    <div
                      id="cpp-sekme-icerik"
                      role="tabpanel"
                      aria-labelledby={`cpp-sekme-${sekme}`}
                      className="lab-sekme-icerik cpp-icerik"
                    >
                      {dosya && !dosyaDerlenir && (
                        <p className="cpp-bos">
                          Çalışma dosyaları yalnız düzenlenebilir. Derlemek için
                          bir hazır örnek seç.
                        </p>
                      )}
                      {derlenebilir && eskidi && (
                        <output className="cpp-not">
                          Kod değişti. Aşağıdaki sonuç önceki metne ait; yeniden
                          derle.
                        </output>
                      )}
                      {derlenebilir && sekme === "konsol" && (
                        <Konsol
                          girdi={girdi}
                          setGirdi={setGirdi}
                          kilitli={mesgul}
                          calisma={calisma}
                          hata={hata}
                          asama={asama}
                          durum={durum}
                          etkilesimli={etkilesimli}
                          setEtkilesimli={setEtkilesimli}
                          canli={canli}
                          bekliyor={bekliyor}
                          gonder={girdiGonder}
                        />
                      )}
                      {derlenebilir && sekme === "sorunlar" && (
                        <Sorunlar derleme={derleme} satiraGit={satiraGit} />
                      )}
                      {derlenebilir && sekme === "derleme" && (
                        <DerlemeCiktisi d={derleme} />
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
  tur: "cikti" | "hata" | "girdi";
  metin: string;
}

/** Tek seferde gönderilebilecek satır uzunluğu (arka uç parça sınırı 4096 bayt). */
const CANLI_SATIR_EN_COK = 1000;

function Konsol(p: {
  girdi: string;
  setGirdi: (s: string) => void;
  kilitli: boolean;
  calisma: CalismaSonucu | null;
  hata: CppHata | null;
  asama: Asama;
  durum: string;
  etkilesimli: boolean;
  setEtkilesimli: (b: boolean) => void;
  canli: CanliParca[] | null;
  bekliyor: boolean;
  gonder: (metin: string | null) => void;
}) {
  const c = p.calisma;
  const [satir, setSatir] = useState("");
  const calisiyor = p.asama === "calisiyor" && p.canli !== null;
  return (
    <div className="cpp-konsol">
      <div className="cpp-girdi">
        <label htmlFor="cpp-girdi">Program girdisi</label>
        <textarea
          id="cpp-girdi"
          className="pb-input"
          rows={2}
          spellCheck={false}
          maxLength={GIRDI_EN_COK}
          value={p.girdi}
          readOnly={p.kilitli}
          aria-describedby="cpp-girdi-not"
          onChange={(e) => p.setGirdi(e.target.value)}
        />
        <p id="cpp-girdi-not" className="cpp-not">
          {p.etkilesimli
            ? "Program başlarken gönderilir; sonrasını çalışırken yazabilirsin."
            : "Program çalışmadan önce verilir; çalışırken yazılamaz."}
        </p>
        <label className="cpp-etkilesim-secim">
          <input
            type="checkbox"
            checked={p.etkilesimli}
            disabled={p.kilitli}
            onChange={(e) => p.setEtkilesimli(e.target.checked)}
          />
          Çalışırken girdi gönder (en çok 120 sn)
        </label>
      </div>
      <div className="cpp-cikti" aria-live="polite">
        {p.hata && (
          <div className="cpp-hata">
            <strong>{hataBasligi(p.hata)}</strong>
            <details className="cpp-ayrinti">
              <summary>Teknik ayrıntı</summary>
              <pre>{p.hata.mesaj}</pre>
            </details>
          </div>
        )}
        {!c && !p.hata && (
          <p className="cpp-bos">
            {p.asama === "bos"
              ? "Programın çıktısı burada görünecek. Çalıştır'a bas (F5)."
              : p.durum}
          </p>
        )}
        {p.canli && p.canli.length > 0 && (
          <pre className="cpp-canli">
            {p.canli.map((x, i) => (
              // Döküm yalnız sona eklenir; sıra numarası kimliktir.
              // biome-ignore lint/suspicious/noArrayIndexKey: sıra değişmez
              <span key={i} className={`cpp-canli-${x.tur}`}>
                {x.metin}
              </span>
            ))}
          </pre>
        )}
        {calisiyor && (
          <form
            className="cpp-canli-giris"
            onSubmit={(e) => {
              e.preventDefault();
              p.gonder(`${satir}\n`);
              setSatir("");
            }}
          >
            <label htmlFor="cpp-canli-girdi">
              {p.bekliyor
                ? "Program girdi bekliyor olabilir"
                : "Programa gönder"}
            </label>
            <input
              id="cpp-canli-girdi"
              className="pb-input"
              autoComplete="off"
              spellCheck={false}
              maxLength={CANLI_SATIR_EN_COK}
              value={satir}
              placeholder="Satırı yaz, Enter ile gönder"
              onChange={(e) => setSatir(e.target.value)}
            />
            <button
              type="button"
              className="pb-link-button"
              onClick={() => p.gonder(null)}
            >
              Girdiyi bitir
            </button>
          </form>
        )}
        {c && (
          <>
            {!p.canli && c.stdout && (
              <pre className="cpp-stdout">{c.stdout}</pre>
            )}
            {!p.canli && c.stderr && (
              <pre className="cpp-stderr">{c.stderr}</pre>
            )}
            {!c.stdout && !c.stderr && (
              <p className="cpp-bos">Program çıktı üretmedi.</p>
            )}
            <p className={`cpp-son cpp-durum-${calismaDurumu(c).asama}`}>
              {calismaDurumu(c).metin} Çıkış kodu {c.cikis} ·{" "}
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
}) {
  const t = p.derleme?.tanilar ?? [];
  if (!p.derleme) return <p className="cpp-bos">Henüz derleme yapılmadı.</p>;
  if (t.length === 0)
    return <p className="cpp-bos">Derleyici sorun bildirmedi.</p>;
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
              {s.tur === "hata" ? "Hata" : s.tur === "uyari" ? "Uyarı" : "Not"}
            </span>
            {s.satir !== null && (
              <span className="cpp-sorun-yer">
                Satır {s.satir}
                {s.sutun !== null ? `, Sütun ${s.sutun}` : ""}
              </span>
            )}
            <span className="cpp-sorun-ileti">
              {aciklama(s.ileti) && <strong>{aciklama(s.ileti)}</strong>}
              <code>{s.ileti}</code>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function DerlemeCiktisi({ d }: { d: DerlemeSonucu | null }) {
  if (!d) return <p className="cpp-bos">Henüz derleme yapılmadı.</p>;
  const dm = derlemeDurumu(d);
  return (
    <div className="cpp-derleme">
      <p className={`cpp-son cpp-durum-${dm.asama}`}>
        {dm.metin} Süre {sureMetni(d.sureMs)}.
      </p>
      {d.hamTani ? (
        <pre className="cpp-ham">{d.hamTani}</pre>
      ) : (
        <p className="cpp-bos">Derleyici ileti yazmadı.</p>
      )}
    </div>
  );
}
