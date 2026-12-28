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
import { useEkranKaydi } from "../app/gecmis";
import { hataMetni } from "../app/hataMetni";
import { istenenOrnek, ornekIstegiSil } from "../app/labOrnek";
import { navigate, viewFor } from "../app/navigation";
import { type Screen, Shell } from "../app/Shell";
import {
  DEFAULT_LAB_LAYOUT,
  editorViewOptions,
  type LabBottomTab,
} from "../app/settings";
import { getSettings, updateSettings, useSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import {
  type CodeEditor,
  EDITOR_LABELS,
  type EditorEvents,
  type EditorKind,
  type EditorModule,
  type EditorOptions,
} from "../editor/types";
import { hataSay } from "../lessons/hataSayaci.ts";
import { useYardimBaglami } from "../ogretmen/baglam";
import { deleteDraft, loadWorkspace, saveDraft } from "../profile/api";
import { leaveProfile, useProfileState } from "../profile/store";
import { createAutosave, type SaveStatus } from "../prototype/autosave";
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
import { Icon, type IconName } from "../ui/icons";
import { LabServisi, veri } from "./api";
import {
  type Aciklama,
  dugmeler,
  durumMetni,
  hex,
  type Islem,
  komutAyir,
  sonIslem,
} from "./bicim";
import {
  adDenetle,
  bosAd,
  LAB_DOSYA_EN_COK,
  LAB_KOD_EN_COK,
  labAdi,
  labDosyasiMi,
  labKimligi,
} from "./dosyalar";
import { asmHatasi } from "./hataRehberi.ts";
import { LabAlt, type YurutmeTuru } from "./LabAlt";
import { LabDosyalar } from "./LabDosyalar";
import { LabGorunum } from "./LabGorunum";
import { LabIslemci } from "./LabIslemci";
import { BOS_DOSYA, ORNEKLER } from "./ornekler";
import type {
  GecmisAdimi,
  Gorunum,
  LabAsama,
  LabHata,
  LabNeden,
  LabYanit,
  NasmTanisi,
  SatirEslesmesi,
} from "./types";
import "../prototype/prototype.css";
import "./lab.css";

/**
 * Hibrit Assembly 8086 laboratuvarı (0.6C.14H): editör (CodeMirror 6 ya da Monaco) ile gerçek
 * işlemci incelemesi bir arada. Bütün işlemci verisi LabServisi üzerinden Rust laboratuvarından
 * (NASM 3.02 + MartyPC) gelir; sahte ya da tahmini değer gösterilmez. BIOS, DOS veya gerçek
 * donanım yoktur. Eğitim ekranlarındaki sim8086 benzetimi ayrıdır ve değişmez.
 */

type Mesaj = { tur: "bilgi" | "hata"; metin: string };
type Pencere = null | { tur: "yeni" } | { tur: "adlandir" } | { tur: "sil" };
type Kayit = SaveStatus | "salt" | "bellekte";

import { Guide } from "../Tour";
import { LabGuide, tutorial } from "./LabGuide";

const ILK_ORNEK = ORNEKLER[0]?.id ?? "ornek:mov";

interface Dugme {
  islem: Islem;
  ad: string;
  kisayol: string;
  simge: IconName;
}

const DUGMELER: Dugme[] = [
  { islem: "derle", ad: cev("Derle"), kisayol: "F7", simge: "build" },
  { islem: "calistir", ad: cev("Çalıştır"), kisayol: "F5", simge: "play" },
  { islem: "duraklat", ad: cev("Duraklat"), kisayol: "F6", simge: "pause" },
  { islem: "devam", ad: cev("Devam et"), kisayol: "F5", simge: "play" },
  { islem: "durdur", ad: cev("Durdur"), kisayol: "Shift+F5", simge: "stop" },
  { islem: "adim", ad: cev("Tek adım"), kisayol: "F8", simge: "stepInto" },
  {
    islem: "uzerinden",
    ad: cev("Üzerinden geç"),
    kisayol: "F10",
    simge: "stepOver",
  },
  {
    islem: "geri",
    ad: cev("Geri adım"),
    kisayol: "Shift+F8",
    simge: "stepBack",
  },
  {
    islem: "imlec",
    ad: cev("İmlece kadar çalıştır"),
    kisayol: "Ctrl+F10",
    simge: "runToCursor",
  },
  {
    islem: "sifirla",
    ad: cev("Sıfırla"),
    kisayol: "Ctrl+Shift+F5",
    simge: "reset",
  },
];

export default function LabEkrani({ editor: kind }: { editor: EditorKind }) {
  const { session, active } = useProfileState();
  const key = "lab-guide-" + active?.id;
  const [guide, setGuide] = useState(() =>
    sessionStorage.getItem("teachLab")
      ? "run"
      : active && !localStorage.getItem(key)
        ? "ask"
        : "off",
  );
  useEffect(() => {
    sessionStorage.removeItem("teachLab");
  }, []);
  function choose(run: boolean) {
    localStorage.setItem(key, "seen");
    setGuide(run ? "run" : "off");
  }
  const { settings } = useSettings();
  const lab = settings.lab;
  const servis = useMemo(() => new LabServisi(), []);

  // ------------------------------------------------------------ Editör ve dosyalar
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const editorRef = useRef<CodeEditor | null>(null);
  const [editorHazir, setEditorHazir] = useState(false);
  const [dosyalar, setDosyalar] = useState<string[]>([]);
  const kodlar = useRef(new Map<string, string>());
  const revizyon = useRef(0);
  const [acik, setAcik] = useState<string>(ILK_ORNEK);
  const acikRef = useRef<string>(ILK_ORNEK);
  const [kayit, setKayit] = useState<Kayit>("salt");
  const [yuklendi, setYuklendi] = useState(false);
  const yukleniyor = useRef(false);
  const [imlec, setImlec] = useState(1);
  const [pencere, setPencere] = useState<Pencere>(null);
  const cikis = useRef(new CikisSirasi<() => Promise<void>>());

  // ------------------------------------------------------------ Laboratuvar durumu
  const [oturum, setOturum] = useState<"aciliyor" | "acik" | Mesaj>("aciliyor");
  const [asama, setAsama] = useState<LabAsama | null>(null);
  const asamaRef = useRef<LabAsama | null>(null);
  const [neden, setNeden] = useState<LabNeden | null>(null);
  const [gorunum, setGorunum] = useState<Gorunum | null>(null);
  const gorunumRef = useRef<Gorunum | null>(null);
  const [onceki, setOnceki] = useState<Gorunum | null>(null);
  const [aciklama, setAciklama] = useState<Aciklama | null>(null);
  const [sonSatir, setSonSatir] = useState<number | null>(null);
  const [tazele, setTazele] = useState(0);
  const [canliAdim, setCanliAdim] = useState<number | null>(null);
  const [satirlar, setSatirlar] = useState<SatirEslesmesi[]>([]);
  const satirlarRef = useRef<SatirEslesmesi[]>([]);
  const derlenenRef = useRef<{ belge: string; metin: string } | null>(null);
  const [derlenen, setDerlenen] = useState<string | null>(null);
  const [eskimis, setEskimis] = useState(false);
  const [tanilar, setTanilar] = useState<NasmTanisi[]>([]);
  const [derlemeHatasi, setDerlemeHatasi] = useState(false);
  const [derlemeOzeti, setDerlemeOzeti] = useState<string | null>(null);
  const [kesme, setKesme] = useState<number[]>([]);
  const kesmeRef = useRef<number[]>([]);
  kesmeRef.current = kesme;
  const [bekliyor, setBekliyor] = useState(false);
  const bekliyorRef = useRef(false);
  const [mesaj, setMesaj] = useState<Mesaj | null>(null);
  const olaySayaci = useRef(0);
  const anahtarRef = useRef("");
  /** Geri adımdan önce okunan, geri alınacak adımın geçmiş kaydı. */
  const geriKaydi = useRef<GecmisAdimi | null>(null);
  const komutRef = useRef<{
    taban: Gorunum | null;
    tur: YurutmeTuru;
  } | null>(null);

  // ------------------------------------------------------------ Düzen
  const alan = useRef<HTMLDivElement>(null);
  const [boyut, setBoyut] = useState({ width: 1200, height: 700 });
  const layout: Layout = { ...lab.layout, editorExpanded: false };
  const fitted = fitLayout(layout, boyut.width, boyut.height);
  const setLayout = useCallback((f: (l: Layout) => Layout) => {
    updateSettings((s) => {
      const { editorExpanded: _e, ...next } = f({
        ...s.lab.layout,
        editorExpanded: false,
      });
      return { ...s, lab: { ...s.lab, layout: next } };
    });
  }, []);
  const setLab = useCallback(
    (f: (l: typeof lab) => Partial<typeof lab>) =>
      updateSettings((s) => ({ ...s, lab: { ...s.lab, ...f(s.lab) } })),
    [],
  );

  useEffect(() => {
    const el = alan.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e)
        setBoyut({ width: e.contentRect.width, height: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  // ------------------------------------------------------------ Kaynak eskime denetimi
  const eskimeDenetle = useCallback(() => {
    const ed = editorRef.current;
    const d = derlenenRef.current;
    const metin = ed?.getValue() ?? "";
    setEskimis(
      !!ed && d !== null && (d.belge !== acikRef.current || d.metin !== metin),
    );
    // Belgenin dışında kalan kesme noktaları (satırlar silindiyse) listeden çıkarılır.
    const satirSayisi = metin.split("\n").length;
    if (kesmeRef.current.some((s) => s > satirSayisi))
      setKesme((k) => k.filter((s) => s <= satirSayisi));
  }, []);
  const eskimeZamanlayici = useRef<number | undefined>(undefined);

  // ------------------------------------------------------------ Otomatik kayıt
  const autosave = useMemo(
    () =>
      createAutosave(
        async () => {
          const id = acikRef.current;
          const ed = editorRef.current;
          if (!ed || !labDosyasiMi(id)) return;
          const code = ed.getValue();
          if (code.length > LAB_KOD_EN_COK)
            throw new Error(
              `Dosya en çok ${LAB_KOD_EN_COK} karakter olabilir; kod editörde duruyor.`,
            );
          if (session)
            revizyon.current = await saveDraft(session, revizyon.current, {
              id,
              code,
              context: {
                language: "asm8086",
                view: ed.getViewState(),
                step: 0,
              },
            });
          kodlar.current.set(id, code);
        },
        (s) => setKayit(session ? s : s === "Kaydedildi" ? "bellekte" : s),
        () =>
          setMesaj({
            tur: "hata",
            metin: cev(
              "Dosya kaydedilemedi. Kodun editörde duruyor; Ctrl+S ile yeniden dene.",
            ),
          }),
      ),
    [session],
  );
  useEffect(() => () => autosave.dispose(), [autosave]);

  // ------------------------------------------------------------ Belge açma
  const sonaEkle = useCallback(
    (id: string) =>
      setLab((l) => ({
        recent: [id, ...l.recent.filter((r) => r !== id)].slice(0, 5),
      })),
    [setLab],
  );

  const belgeYukle = useCallback(
    (id: string) => {
      const ornek =
        id === tutorial.id ? tutorial : ORNEKLER.find((o) => o.id === id);
      const metin = ornek ? ornek.kaynak : (kodlar.current.get(id) ?? "");
      acikRef.current = id;
      setAcik(id);
      const ed = editorRef.current;
      if (ed) {
        yukleniyor.current = true;
        ed.setValue(metin);
        ed.setReadOnly(!!ornek);
        ed.setDiagnostics([]);
        yukleniyor.current = false;
      }
      setKesme([]);
      setTanilar([]);
      setDerlemeOzeti(null);
      setDerlemeHatasi(false);
      setKayit(ornek ? "salt" : session ? "Kaydedildi" : "bellekte");
      eskimeDenetle();
      if (!ornek) sonaEkle(id);
    },
    [session, eskimeDenetle, sonaEkle],
  );

  const secildi = useRef(false);
  const belgeAc = useCallback(
    async (id: string) => {
      secildi.current = true;
      if (id === acikRef.current) return;
      try {
        await autosave.flush();
      } catch {
        setMesaj({
          tur: "hata",
          metin: cev(
            "Açık dosya kaydedilemedi; geçiş yapılmadı. Kodun editörde duruyor.",
          ),
        });
        return;
      }
      belgeYukle(id);
    },
    [autosave, belgeYukle],
  );

  // Profil çalışma alanından laboratuvar dosyaları okunur (örnek taslakları dokunulmaz).
  useEffect(() => {
    let canli = true;
    if (!session) {
      setYuklendi(true);
      return;
    }
    loadWorkspace(session).then(
      (w) => {
        if (!canli) return;
        revizyon.current = w.revision;
        const lablar = w.drafts.filter((d) => labDosyasiMi(d.id));
        for (const d of lablar) kodlar.current.set(d.id, d.code ?? "");
        setDosyalar(
          lablar.map((d) => d.id).sort((a, b) => a.localeCompare(b, "tr")),
        );
        setYuklendi(true);
      },
      () => {
        if (!canli) return;
        setMesaj({
          tur: "hata",
          metin: cev("Çalışma dosyaları okunamadı. Örnekler kullanılabilir."),
        });
        setYuklendi(true);
      },
    );
    return () => {
      canli = false;
    };
  }, [session]);

  // Editör ve dosyalar hazır olunca ilk belge: son açılan dosya, yoksa ilk dosya, yoksa ilk örnek.
  const oncekiBelge = useEkranKaydi("lab-acik", acik);
  const ilkAcildi = useRef(false);
  // "Örnekle başla" ile gelindiyse o örnek, son dosyadan önce gelir (0.9.1).
  const satirNo = useRef(1);
  satirNo.current = imlec;
  const ilkHata = tanilar.find((t) => !t.uyari);
  const hataIletisi = ilkHata?.ozgun ?? null;
  useYardimBaglami(
    () => ({
      yer: "lab",
      dil: "asm8086",
      kod: () => editorRef.current?.getValue() ?? "",
      satir: () => satirNo.current,
      secim: () => editorRef.current?.getSelectedText() ?? "",
      hata: () => hataIletisi,
      hataSatiri: () => ilkHata?.satir,
    }),
    [hataIletisi],
  );
  const [istenen] = useState(() => istenenOrnek("lab"));
  useEffect(() => ornekIstegiSil(), []);
  useEffect(() => {
    if (guide === "ask" || !yuklendi || !editorHazir || ilkAcildi.current)
      return;
    ilkAcildi.current = true;
    // Hazırlık sürerken öğrenci bir belge seçtiyse o belge açılır; ilk örnek onun yerine geçmez.
    if (secildi.current && guide !== "run") {
      belgeYukle(acikRef.current);
      return;
    }
    const son =
      ORNEKLER.find((o) => !oncekiBelge && o.id === istenen)?.id ??
      // Uygulamalı çalışmadan gelen dosya (0.9.4).
      (!oncekiBelge && istenen && kodlar.current.has(istenen)
        ? istenen
        : null) ??
      (oncekiBelge &&
      (kodlar.current.has(oncekiBelge) ||
        ORNEKLER.some((o) => o.id === oncekiBelge))
        ? oncekiBelge
        : getSettings().lab.recent.find((r) => kodlar.current.has(r)));
    belgeYukle(
      guide === "run" ? tutorial.id : (son ?? dosyalar[0] ?? ILK_ORNEK),
    );
  }, [
    guide,
    yuklendi,
    editorHazir,
    dosyalar,
    belgeYukle,
    oncekiBelge,
    istenen,
  ]);

  // ------------------------------------------------------------ Laboratuvar oturumu
  /**
   * Gerçek görünümü uygular. Aynı durum hem komut yanıtından hem olaydan sonra okunabilir;
   * oturum nesli + adım + IP anahtarıyla yinelenen görünüm açıklama ve geçmiş üretmez.
   * Açıklama her zaman kullanıcının son komutundan önceki görünüme göre hesaplanır.
   */
  const uygula = useCallback(
    (y: LabYanit, asamaAtla = false) => {
      if (!asamaAtla) {
        asamaRef.current = y.asama;
        setAsama(y.asama);
        setNeden(y.neden);
      }
      if (y.veri.tur !== "gorunum") return;
      const g = y.veri;
      const anahtar = `${y.nesil}:${g.adim}:${g.yazmaclar.ip}`;
      const yeniDurum = anahtar !== anahtarRef.current;
      anahtarRef.current = anahtar;
      gorunumRef.current = g;
      setGorunum(g);
      setCanliAdim(null);
      setTazele((t) => t + 1);
      if (!yeniDurum) return;
      const k = komutRef.current;
      const once = k?.taban ?? null;
      setOnceki(once);
      if (!k || !once) {
        setSonSatir(null);
        return;
      }
      const tur = k.tur;
      const metin = derlenenRef.current?.metin.split(/\r?\n/) ?? [];
      const tekAdim =
        (tur === "adim" || tur === "uzerinden") && g.adim === once.adim + 1;
      // Arka uç geçmişinden bir adımın kendi açıklaması (yalnız gerçek önce/sonra verisi).
      const kayitAcikla = (r: GecmisAdimi) =>
        sonIslem(
          r.satir ? (metin[r.satir - 1] ?? "") : "",
          r.once,
          r.sonra,
          r.bellek,
          satirlarRef.current.find((s) => s.ofset === r.once.ip)?.uzunluk ??
            null,
          r.portlar,
        );
      const kayitOku = (f: (r: GecmisAdimi) => void) => {
        servis.gecmis(g.adim, 1).then(
          (y2) => {
            const r = veri(y2, "gecmis").kayitlar[0];
            // Bu arada başka bir durum gösterildiyse sonuç atılır.
            if (r && r.adim === g.adim && anahtarRef.current === anahtar) f(r);
          },
          () => {},
        );
      };
      if (tekAdim && once.satir) {
        const kaynak = metin[once.satir - 1] ?? "";
        const uzunluk =
          satirlarRef.current.find((s) => s.ofset === once.yazmaclar.ip)
            ?.uzunluk ?? null;
        setAciklama(
          sonIslem(
            kaynak,
            once.yazmaclar,
            g.yazmaclar,
            g.bellekDegisen,
            uzunluk,
          ),
        );
        setSonSatir(once.satir);
        // IN/OUT açıklaması port işlemini (genişlik dahil) gerektirir: geçmişten okunur.
        const kmt = komutAyir(kaynak)?.komut;
        if (kmt === "IN" || kmt === "OUT")
          kayitOku((r) => setAciklama(kayitAcikla(r)));
      } else if (tur === "geri") {
        const ham = sonIslem("", once.yazmaclar, g.yazmaclar, [], null);
        ham.tur = "geri";
        const gk = geriKaydi.current;
        const kayit = gk && gk.adim === once.adim ? gk : null;
        const kaynak = kayit?.satir
          ? (metin[kayit.satir - 1] ?? "").replace(/;.*$/, "").trim()
          : "";
        ham.komut = kaynak
          ? cev("Geri alındı: {0} ({1}. adım)", kaynak, once.adim)
          : cev("Geri adım: {0}. adım geri alındı", once.adim);
        // Geri yüklenen bellek: o adımın yazdığı baytlar eski değerlerine döner.
        ham.bellek = (kayit?.bellek ?? []).map((d) => ({
          adres: d.adres,
          eski: d.yeni,
          yeni: d.eski,
        }));
        setAciklama(ham);
        setSonSatir(null);
      } else {
        const ham = sonIslem(
          "",
          once.yazmaclar,
          g.yazmaclar,
          g.bellekDegisen,
          null,
        );
        const fark = g.adim - once.adim;
        ham.tur = tur === "sifir" ? "sifir" : "toplam";
        ham.bellek = [];
        ham.komut =
          tur === "sifir"
            ? cev("Program başa yüklendi")
            : cev("{0} komut yürütüldü", Math.abs(fark));
        setAciklama(ham);
        setSonSatir(null);
        // Toplam değişim ile son komutun etkisi ayrı gösterilir.
        if (tur !== "sifir" && fark > 0)
          kayitOku((r) =>
            setAciklama((a) =>
              a === ham ? { ...ham, sonKomut: kayitAcikla(r) } : a,
            ),
          );
      }
    },
    [servis],
  );

  const gorunumOku = useCallback(
    () =>
      servis.yazmaclar().then(
        (y) => uygula(y),
        () => {},
      ),
    [servis, uygula],
  );

  useEffect(() => {
    if (!session) {
      setOturum({
        tur: "hata",
        metin: cev("Laboratuvar için bir profille giriş yap."),
      });
      return;
    }
    let canli = true;
    servis
      .ac(session, {
        olay: (o) => {
          olaySayaci.current += 1;
          asamaRef.current = o.asama;
          setAsama(o.asama);
          setNeden(o.neden);
          if (o.asama === "calisiyor") setCanliAdim(o.adim);
          // Durum değişiminde görünüm yeniden okunur; yinelenen okuma zararsızdır (anahtar).
          else if (
            o.asama === "duraklatildi" ||
            o.asama === "bitti" ||
            o.asama === "hazir"
          )
            void gorunumOku();
        },
        yenidenOkundu: (y) => uygula(y),
        oturumKapandi: (h) => {
          setOturum({ tur: "hata", metin: h.mesaj });
          asamaRef.current = "hata";
          setAsama("hata");
        },
      })
      .then(
        () => {
          if (!canli) return;
          setOturum("acik");
          asamaRef.current = "bos";
          setAsama("bos");
        },
        (e) => canli && setOturum({ tur: "hata", metin: hataMetni(e) }),
      );
    return () => {
      canli = false;
      // Laboratuvardan çıkınca oturum ve abonelik kapatılır.
      void servis.kapat().catch(() => {});
    };
  }, [servis, session, uygula, gorunumOku]);

  const hataGoster = useCallback((e: unknown) => {
    const h = e as LabHata;
    if (h?.tur === "eskiSonuc") return;
    setMesaj({ tur: "hata", metin: hataMetni(e) });
  }, []);

  const yap = useCallback(
    async (f: () => Promise<LabYanit>, tur: YurutmeTuru) => {
      if (bekliyorRef.current) return;
      bekliyorRef.current = true;
      setBekliyor(true);
      setMesaj(null);
      komutRef.current = { taban: gorunumRef.current, tur };
      const sayac = olaySayaci.current;
      try {
        const y = await f();
        // Program yanıt gelmeden durduysa (olay önce geldiyse) yanıttaki "çalışıyor" eskidir.
        uygula(
          y,
          y.asama === "calisiyor" &&
            olaySayaci.current !== sayac &&
            asamaRef.current !== "calisiyor",
        );
      } catch (e) {
        hataGoster(e);
      } finally {
        bekliyorRef.current = false;
        setBekliyor(false);
      }
    },
    [uygula, hataGoster],
  );

  /** Arka uçtaki kesme noktalarını arayüzdeki kümeyle eşitler (yalnız komut satırları). */
  const kesmeEsitle = useCallback(
    async (istenen: number[], esleme: SatirEslesmesi[]) => {
      const gecerli = new Set(esleme.map((s) => s.satir));
      const hedef = istenen.filter((s) => gecerli.has(s));
      const ilk = hedef[0] ?? esleme[0]?.satir;
      if (ilk === undefined) return hedef;
      const y = await servis.kesmeNoktasi(ilk, hedef.length > 0);
      const mevcut = new Set(veri(y, "kesmeNoktalari").satirlar);
      for (const s of mevcut)
        if (!hedef.includes(s)) await servis.kesmeNoktasi(s, false);
      for (const s of hedef)
        if (!mevcut.has(s)) await servis.kesmeNoktasi(s, true);
      return hedef;
    },
    [servis],
  );

  const derle = useCallback(async () => {
    const ed = editorRef.current;
    if (!ed || bekliyorRef.current) return;
    const metin = ed.getValue();
    const belge = acikRef.current;
    bekliyorRef.current = true;
    setBekliyor(true);
    setMesaj(null);
    asamaRef.current = "derleniyor";
    setAsama("derleniyor");
    try {
      const y = await servis.derle(metin);
      const d = veri(y, "derlendi");
      derlenenRef.current = { belge, metin };
      setDerlenen(metin);
      setTanilar(d.uyarilar);
      setDerlemeHatasi(false);
      setDerlemeOzeti(
        cev(
          "Derleme başarılı: {0} bayt, {1} komut satırı{2}.",
          d.bayt,
          d.satir,
          d.uyari ? cev(", {0} uyarı", d.uyari) : cev(", uyarı yok"),
        ),
      );
      asamaRef.current = y.asama;
      setAsama(y.asama);
      setNeden(y.neden);
      const esleme = veri(await servis.satirEslesmesi(), "satirlar").satirlar;
      satirlarRef.current = esleme;
      setSatirlar(esleme);
      const once = kesmeRef.current;
      const kalan = await kesmeEsitle(once, esleme);
      setKesme(kalan);
      if (kalan.length < once.length)
        setMesaj({
          tur: "bilgi",
          metin: cev("Komut olmayan satırlardaki kesme noktaları kaldırıldı."),
        });
      gorunumRef.current = null;
      komutRef.current = null;
      anahtarRef.current = "";
      setOnceki(null);
      setAciklama(null);
      setSonSatir(null);
      await gorunumOku();
      eskimeDenetle();
    } catch (e) {
      const h = e as LabHata;
      if (h?.tur === "eskiSonuc") return;
      if (h?.tur === "derleme") {
        setTanilar(h.tanilar ?? []);
        hataSay(
          session?.profileId,
          "asm8086",
          (h.tanilar ?? []).map((t) => asmHatasi(t.ozgun)?.id),
        );
        setDerlemeHatasi(true);
        setDerlemeOzeti(null);
        setLab(() => ({ bottomTab: "sorunlar" }));
      } else hataGoster(e);
      derlenenRef.current = null;
      setDerlenen(null);
      satirlarRef.current = [];
      setSatirlar([]);
      gorunumRef.current = null;
      setGorunum(null);
      setOnceki(null);
      setAciklama(null);
      // Başarısız derlemede program kaldırılır (arka uç "bos" aşamasına döner).
      asamaRef.current = "bos";
      setAsama("bos");
      eskimeDenetle();
    } finally {
      bekliyorRef.current = false;
      setBekliyor(false);
    }
  }, [
    servis,
    kesmeEsitle,
    gorunumOku,
    eskimeDenetle,
    hataGoster,
    setLab,
    session?.profileId,
  ]);

  // ------------------------------------------------------------ Kesme noktaları
  const programGuncel =
    !eskimis &&
    (asama === "hazir" ||
      asama === "duraklatildi" ||
      asama === "bitti" ||
      asama === "calisiyor");
  const komutSatirlari = useMemo(
    () => new Set(satirlar.map((s) => s.satir)),
    [satirlar],
  );

  const kesmeDegistir = useCallback(
    async (satir: number, acikMi?: boolean) => {
      const var_ = kesmeRef.current.includes(satir);
      const yeni = acikMi ?? !var_;
      if (yeni === var_) return;
      if (programGuncel) {
        if (yeni && !komutSatirlari.has(satir)) {
          setMesaj({
            tur: "bilgi",
            metin: cev("{0}. satırda komut yok; kesme noktası konamaz.", satir),
          });
          return;
        }
        try {
          await servis.kesmeNoktasi(satir, yeni);
        } catch (e) {
          hataGoster(e);
          return;
        }
      }
      setKesme((k) =>
        yeni
          ? [...k, satir].sort((a, b) => a - b)
          : k.filter((s) => s !== satir),
      );
    },
    [programGuncel, komutSatirlari, servis, hataGoster],
  );

  const kesmeleriTemizle = useCallback(async () => {
    for (const s of [...kesmeRef.current]) await kesmeDegistir(s, false);
  }, [kesmeDegistir]);

  // ------------------------------------------------------------ Düğmeler
  const durum = dugmeler({
    asama: oturum === "acik" ? asama : null,
    kullanilamaz:
      oturum === "aciliyor"
        ? cev("Laboratuvar açılıyor.")
        : typeof oturum === "object"
          ? oturum.metin
          : null,
    bekliyor,
    eskimis: eskimis || derlenen === null,
    geriVar: (gorunum?.adim ?? 0) > 0,
    imlecKomutta: komutSatirlari.has(imlec),
  });
  // Derlenmemiş kaynakta derle dışındaki yürütme düğmeleri "önce derle" nedenini gösterir.
  if (derlenen === null && oturum === "acik") {
    for (const k of Object.keys(durum) as Islem[])
      if (k !== "derle" && k !== "duraklat" && k !== "durdur" && durum[k].etkin)
        durum[k] = { etkin: false, neden: cev("Önce programı derle (F7).") };
  }

  const calistir = useCallback(
    (islem: Islem) => {
      if (!durum[islem].etkin) {
        if (durum[islem].neden)
          setMesaj({ tur: "bilgi", metin: durum[islem].neden ?? "" });
        return;
      }
      switch (islem) {
        case "derle":
          return void derle();
        case "calistir":
          return void yap(servis.calistir, "durdu");
        case "duraklat":
          return void yap(servis.duraklat, "durdu");
        case "devam":
          return void yap(servis.devam, "durdu");
        case "durdur":
          return void yap(servis.durdur, "sifir");
        case "adim":
          return void yap(servis.stepInto, "adim");
        case "uzerinden":
          return void yap(servis.stepOver, "uzerinden");
        case "geri": {
          // Geri alınacak adımın kaydı önce okunur: hangi değerlerin geri yükleneceği.
          const g0 = gorunumRef.current;
          geriKaydi.current = null;
          const devam = () => void yap(servis.stepBack, "geri");
          if (!g0 || g0.adim === 0) return devam();
          return void servis.gecmis(g0.adim, 1).then((y) => {
            geriKaydi.current = veri(y, "gecmis").kayitlar[0] ?? null;
            devam();
          }, devam);
        }
        case "imlec":
          return void yap(() => servis.imleceKadar(imlec), "durdu");
        case "sifirla":
          return void yap(servis.sifirla, "sifir");
      }
    },
    [durum, derle, yap, servis, imlec],
  );
  const calistirRef = useRef(calistir);
  calistirRef.current = calistir;
  const kesmeRefFn = useRef(kesmeDegistir);
  kesmeRefFn.current = kesmeDegistir;

  // Kısayollar: F11 ve Esc'ye dokunulmaz; yakalama aşamasında editör kısayollarından önce işlenir.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F11" || e.key === "Escape") return;
      if (
        e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === "s"
      ) {
        e.preventDefault();
        void autosave.flush().catch(() => {});
        return;
      }
      // F5 ve Ctrl+R sayfayı yenilemesin (yenileme laboratuvar oturumunu keserdi).
      if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === "r") {
        e.preventDefault();
        return;
      }
      if (modalOpen() || cikis.current.mesgul) {
        if (e.key === "F5") e.preventDefault();
        return;
      }
      let islem: Islem | "kesme" | null = null;
      const a = asamaRef.current;
      if (e.key === "F7" && !e.ctrlKey && !e.shiftKey) islem = "derle";
      else if (e.key === "F5" && e.ctrlKey && e.shiftKey) islem = "sifirla";
      else if (e.key === "F5" && e.shiftKey && !e.ctrlKey) islem = "durdur";
      else if (e.key === "F5" && !e.ctrlKey && !e.shiftKey)
        islem = a === "duraklatildi" ? "devam" : "calistir";
      else if (e.key === "F6" && !e.ctrlKey && !e.shiftKey) islem = "duraklat";
      else if (e.key === "F8" && e.shiftKey && !e.ctrlKey) islem = "geri";
      else if (e.key === "F8" && !e.ctrlKey && !e.shiftKey) islem = "adim";
      else if (e.key === "F10" && e.ctrlKey && !e.shiftKey) islem = "imlec";
      else if (e.key === "F10" && !e.ctrlKey && !e.shiftKey)
        islem = "uzerinden";
      else if (e.key === "F9" && !e.ctrlKey && !e.shiftKey) islem = "kesme";
      if (!islem) {
        if (e.key === "F5") e.preventDefault();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat && islem !== "adim" && islem !== "geri") return;
      if (islem === "kesme") {
        const ed = editorRef.current;
        if (ed) void kesmeRefFn.current(ed.getCursor().line);
      } else calistirRef.current(islem);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [autosave]);

  // ------------------------------------------------------------ Editör bağlantısı
  const siradaki =
    !eskimis &&
    gorunum &&
    (asama === "hazir" || asama === "duraklatildi" || asama === "bitti")
      ? gorunum.satir
      : null;

  useEffect(() => {
    editorRef.current?.setDebugMarkers({
      breakpoints: kesme,
      current: siradaki,
      previous: siradaki !== null && !eskimis ? sonSatir : null,
    });
  }, [kesme, siradaki, sonSatir, eskimis]);

  // Etkin satıra otomatik kaydırma.
  useEffect(() => {
    if (siradaki !== null) editorRef.current?.revealLine(siradaki);
  }, [siradaki]);

  useEffect(() => {
    editorRef.current?.setDiagnostics(
      tanilar
        .filter((t) => t.satir > 0)
        .map((t) => ({
          line: t.satir,
          severity: t.uyari ? "warning" : "error",
          message: `${t.mesaj}\nNASM: ${t.ozgun}`,
        })),
    );
  }, [tanilar]);

  const events = useMemo<EditorEvents>(
    () => ({
      onChange: () => {
        if (yukleniyor.current) return;
        autosave.change();
        window.clearTimeout(eskimeZamanlayici.current);
        eskimeZamanlayici.current = window.setTimeout(eskimeDenetle, 120);
      },
      onCursorChange: (p) => setImlec(p.line),
      onGutterClick: (line) => void kesmeRefFn.current(line),
    }),
    [autosave, eskimeDenetle],
  );

  const initialOptions = useCallback(
    (): EditorOptions => ({
      value: ORNEKLER[0]?.kaynak ?? "",
      language: "asm8086",
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: true,
      ariaLabel: cev("8086 laboratuvarı kod editörü"),
      debugGutter: true,
    }),
    [],
  );

  // Editör yazı boyutu gibi görünüm ayarları değişince açık editöre uygulanır (belge korunur).
  const editorAyari = settings.editor;
  useEffect(() => {
    if (editorHazir && editorAyari)
      editorRef.current?.configure(editorViewOptions(getSettings()));
  }, [editorHazir, editorAyari]);

  const satiraGit = useCallback((satir: number) => {
    const ed = editorRef.current;
    if (!ed) return;
    ed.setCursor({ line: satir, column: 1 });
    ed.revealLine(satir);
    ed.focus();
  }, []);

  const satirMetni = useCallback(
    (satir: number) => {
      void acik;
      return (editorRef.current?.getLineText(satir) ?? "")
        .replace(/;.*$/, "")
        .trim();
    },
    [acik],
  );

  // ------------------------------------------------------------ Dosya işlemleri
  const dosyaOlustur = useCallback(
    async (ad: string, metin: string) => {
      const id = labKimligi(ad);
      if (dosyalar.length >= LAB_DOSYA_EN_COK) {
        setMesaj({
          tur: "hata",
          metin: cev(
            "Laboratuvarda en çok {0} dosya tutulabilir.",
            LAB_DOSYA_EN_COK,
          ),
        });
        return false;
      }
      try {
        await autosave.flush();
        if (session)
          revizyon.current = await saveDraft(session, revizyon.current, {
            id,
            code: metin,
            context: {
              language: "asm8086",
              view: {
                anchor: { line: 1, column: 1 },
                head: { line: 1, column: 1 },
                scrollTop: 0,
              },
              step: 0,
            },
          });
      } catch (e) {
        setMesaj({
          tur: "hata",
          metin: cev("Dosya oluşturulamadı: {0}", hataMetni(e)),
        });
        return false;
      }
      kodlar.current.set(id, metin);
      setDosyalar((d) => [...d, id].sort((a, b) => a.localeCompare(b, "tr")));
      belgeYukle(id);
      return true;
    },
    [dosyalar.length, autosave, session, belgeYukle],
  );

  const ornegiKopyala = useCallback(() => {
    const o = ORNEKLER.find((x) => x.id === acikRef.current);
    if (o) void dosyaOlustur(bosAd(o.dosya, dosyalar), o.kaynak);
  }, [dosyaOlustur, dosyalar]);

  const yenidenAdlandir = useCallback(
    async (ad: string) => {
      const eski = acikRef.current;
      const ed = editorRef.current;
      if (!labDosyasiMi(eski) || !ed) return false;
      const yeni = labKimligi(ad);
      const metin = ed.getValue();
      try {
        await autosave.flush();
        if (session) {
          revizyon.current = await saveDraft(session, revizyon.current, {
            id: yeni,
            code: metin,
            context: { language: "asm8086", view: ed.getViewState(), step: 0 },
          });
          revizyon.current = await deleteDraft(session, revizyon.current, eski);
        }
      } catch (e) {
        setMesaj({
          tur: "hata",
          metin: cev("Yeniden adlandırılamadı: {0}", hataMetni(e)),
        });
        return false;
      }
      kodlar.current.delete(eski);
      kodlar.current.set(yeni, metin);
      setDosyalar((d) =>
        [...d.filter((x) => x !== eski), yeni].sort((a, b) =>
          a.localeCompare(b, "tr"),
        ),
      );
      acikRef.current = yeni;
      setAcik(yeni);
      if (derlenenRef.current?.belge === eski) derlenenRef.current.belge = yeni;
      setLab((l) => ({
        recent: [
          yeni,
          ...l.recent.filter((r) => r !== eski && r !== yeni),
        ].slice(0, 5),
      }));
      return true;
    },
    [autosave, session, setLab],
  );

  const sil = useCallback(async () => {
    const id = acikRef.current;
    if (!labDosyasiMi(id)) return;
    // Bekleyen kayıt önce yazılır; silmeden sonra aynı dosyayı yeniden oluşturmasın.
    await autosave.flush().catch(() => {});
    try {
      if (session)
        revizyon.current = await deleteDraft(session, revizyon.current, id);
    } catch (e) {
      setMesaj({
        tur: "hata",
        metin: cev("Dosya silinemedi: {0}", hataMetni(e)),
      });
      return;
    }
    kodlar.current.delete(id);
    const kalan = dosyalar.filter((d) => d !== id);
    setDosyalar(kalan);
    setLab((l) => ({ recent: l.recent.filter((r) => r !== id) }));
    belgeYukle(kalan[0] ?? ILK_ORNEK);
  }, [autosave, session, dosyalar, setLab, belgeYukle]);

  // ------------------------------------------------------------ Çıkış ve gezinme
  const ayril = useCallback(
    (is: () => Promise<void>, kesin = false) =>
      cikis.current
        .iste(is, kesin ? "kesin" : "ayrilis", {
          hazirla: async () => {
            await autosave.flush();
            await servis.kapat().catch(() => {});
            // Motor kapanırken yazılan son harfler de kaydedilir.
            await autosave.flush();
          },
          calistir: (x) => x(),
          kaydedilemedi: () =>
            setMesaj({
              tur: "hata",
              metin: cev(
                "Dosya kaydedilemedi; laboratuvardan çıkılmadı. Kodun editörde duruyor.",
              ),
            }),
        })
        .catch(() =>
          setMesaj({
            tur: "hata",
            metin: cev("İşlem tamamlanamadı. Yeniden dene."),
          }),
        ),
    [autosave, servis],
  );
  const git = useCallback(
    (s: Screen) => {
      if (s === "lab" || s === "profile") return;
      void ayril(() => navigate(viewFor(s)));
    },
    [ayril],
  );

  const derseGit = useCallback(
    (lesson: string) =>
      void ayril(() => navigate({ screen: "lessons", lesson })),
    [ayril],
  );

  const editorDegistir = useCallback(
    (yeni: EditorKind) => {
      if (yeni === kind) return;
      void ayril(() => navigate({ screen: "lab", editor: yeni }));
    },
    [ayril, kind],
  );

  // ------------------------------------------------------------ Görünüm
  const ornek =
    acik === tutorial.id ? tutorial : ORNEKLER.find((o) => o.id === acik);
  const dosyaAdi = ornek ? cev("{0} (örnek)", ornek.ad) : `${labAdi(acik)}.asm`;
  const dm = durumMetni(oturum === "acik" ? asama : null, neden, derlemeHatasi);
  const gorunurAsama = oturum === "acik" ? asama : null;

  const columns = [
    fitted.showLeft ? `${fitted.left}px 6px` : "",
    "minmax(0, 1fr)",
    fitted.showRight ? `6px ${fitted.right}px` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const rows = fitted.showBottom
    ? `minmax(0, 1fr) 6px ${fitted.bottom}px`
    : "minmax(0, 1fr)";
  const panelBoyut = (p: PanelId, v: number) =>
    setLayout((l) => resizePanel(l, p, v, boyut.width, boyut.height));

  const kayitMetni: Record<Kayit, string> = {
    salt: cev("Örnek: salt okunur"),
    bellekte: cev("Yalnız bu oturumda"),
    Kaydedildi: cev("Kaydedildi"),
    Kaydediliyor: "Kaydediliyor…",
    "Değişiklik var": cev("Değişiklik var"),
    Kaydedilemedi: cev("Kaydedilemedi"),
  };

  return (
    <Shell
      screen="lab"
      trail={[cev("Assembly 8086 laboratuvarı"), dosyaAdi]}
      unsavedFiles={() =>
        autosave.pending() && labDosyasiMi(acikRef.current)
          ? [`${labAdi(acikRef.current)}.asm`]
          : []
      }
      onLeave={(k) =>
        void ayril(async () => {
          if (k !== "exit") return leaveProfile();
          await uygulamadanCik();
        }, true)
      }
      onGecis={(run) => void ayril(run)}
      onBack={() => git("home")}
      onNavigate={git}
      onEditorSwitch={editorDegistir}
      actions={
        <span
          className="lab-kimlik"
          title={cev(
            "Gerçek laboratuvar: kod NASM 3.02 ile derlenir ve MartyPC 8086 çekirdeğinde çalışır. BIOS, DOS ya da gerçek donanım yoktur. Eğitim derslerindeki benzetim (sim8086) ayrıdır.",
          )}
        >
          {cev("Gerçek laboratuvar · NASM 3.02 · MartyPC 8086")}
        </span>
      }
      status={
        <>
          <span className={`lab-durum lab-durum-${dm.tur}`} role="status">
            {dm.metin}
            {eskimis &&
              derlenen !== null &&
              cev(" · kaynak değişti, yeniden derle")}
          </span>
          {gorunum && (
            <span>
              {cev("CS:IP")} {hex(gorunum.yazmaclar.cs)}:
              {hex(gorunum.yazmaclar.ip)}
            </span>
          )}
          {(gorunum || canliAdim !== null) && (
            <span>
              {cev("Adım")} {canliAdim ?? gorunum?.adim ?? 0}
            </span>
          )}
          {gorunum && (
            <span>
              {cev("Geçmiş:")} {gorunum.adim} {cev("adım geri alınabilir")}
            </span>
          )}
          {mesaj && (
            <span
              className={
                mesaj.tur === "hata" ? "lab-hata-metin" : "lab-bilgi-metin"
              }
              role={mesaj.tur === "hata" ? "alert" : undefined}
            >
              {mesaj.metin}
            </span>
          )}
          <span className="pb-status-push" />
          <span>{EDITOR_LABELS[kind]}</span>
          <span data-state={kayit === "Kaydedilemedi" ? "warn" : undefined}>
            {kayitMetni[kayit]}
          </span>
        </>
      }
    >
      {guide === "ask" && (
        <Guide
          index={0}
          count={1}
          step={[
            "",
            cev("Assembly laboratuvarını tanı"),
            cev(
              "Ayrı bir örnekte iki sayıyı topla. Kendi dosyaların değişmez.",
            ),
          ]}
          close={() => choose(false)}
          next={() => choose(true)}
          label={cev("Başla")}
        />
      )}
      {guide === "run" && (
        <LabGuide
          view={gorunum}
          error={
            mesaj?.tur === "hata"
              ? mesaj.metin
              : derlemeHatasi
                ? cev("Derleme başarısız. NASM dosyalarını denetle.")
                : ""
          }
          close={() => git("home")}
          run={calistir}
          ready={(k) => acik === tutorial.id && !bekliyor && durum[k].etkin}
        />
      )}
      <div
        className="lab-ekran"
        style={{ "--lab-olcek": lab.uiScale / 100 } as CSSProperties}
      >
        <h1 className="pb-sr">{cev("Assembly 8086 laboratuvarı")}</h1>
        <div
          className="lab-arac"
          role="toolbar"
          aria-label={cev("Laboratuvar komutları")}
        >
          {DUGMELER.filter((d) =>
            d.islem === "devam"
              ? gorunurAsama === "duraklatildi"
              : d.islem === "calistir"
                ? gorunurAsama !== "duraklatildi"
                : true,
          ).map((d) => {
            const s = durum[d.islem];
            return (
              <button
                key={d.islem}
                type="button"
                className={`lab-dugme${d.islem === "derle" && eskimis && derlenen !== null ? " lab-dugme-vurgu" : ""}`}
                aria-disabled={!s.etkin}
                aria-keyshortcuts={d.kisayol.replace(/\+/g, "+")}
                title={
                  s.etkin
                    ? `${d.ad} (${d.kisayol})`
                    : cev(
                        "{0} ({1}) kullanılamıyor: {2}",
                        d.ad,
                        d.kisayol,
                        s.neden ?? "",
                      )
                }
                data-islem={d.islem}
                onClick={() => calistir(d.islem)}
              >
                <Icon name={d.simge} size={16} />
                <span className="lab-dugme-ad">{d.ad}</span>
              </button>
            );
          })}
          <span className="lab-arac-bosluk" />
          {(["left", "bottom", "right"] as PanelId[]).map((p) => {
            const ad =
              p === "left"
                ? cev("Sol panel")
                : p === "right"
                  ? cev("Sağ panel")
                  : cev("Alt panel");
            const acikMi =
              p === "left"
                ? fitted.showLeft
                : p === "right"
                  ? fitted.showRight
                  : fitted.showBottom;
            return (
              <button
                key={p}
                type="button"
                className="pb-icon-button"
                aria-pressed={acikMi}
                aria-label={`${ad} ${acikMi ? cev("gizle") : cev("göster")}`}
                title={`${ad} ${acikMi ? cev("gizle") : cev("göster")}`}
                onClick={() => setLayout((l) => togglePanel(l, p))}
              >
                <Icon
                  name={
                    p === "left"
                      ? "panelLeft"
                      : p === "right"
                        ? "panelRight"
                        : "panelBottom"
                  }
                  size={17}
                />
              </button>
            );
          })}
          <LabGorunum />
          <button
            type="button"
            className="pb-icon-button"
            aria-label={cev("Varsayılan düzene dön")}
            title={cev("Varsayılan düzene dön")}
            onClick={() =>
              setLayout(() => ({
                ...DEFAULT_LAB_LAYOUT,
                editorExpanded: false,
              }))
            }
          >
            <Icon name="layout" size={17} />
          </button>
        </div>
        {typeof oturum === "object" && (
          <div className="lab-uyari-serit" role="alert">
            <Icon name="warning" size={16} />
            <span>
              {oturum.metin}{" "}
              {cev(
                "Editör ve dosyalar kullanılabilir; derleme ve çalıştırma şu an yapılamaz. Diğer bölümler etkilenmez.",
              )}
            </span>
          </div>
        )}
        <div
          ref={alan}
          className="pb-workspace lab-alan"
          style={{ gridTemplateColumns: columns }}
        >
          {fitted.showLeft && (
            <>
              <aside
                id="lab-sol"
                className="pb-panel"
                aria-label={cev("Dosyalar ve kesme noktaları")}
              >
                <LabDosyalar
                  dosyalar={dosyalar}
                  acik={acik}
                  degismis={
                    kayit === "Değişiklik var" || kayit === "Kaydedilemedi"
                  }
                  son={lab.recent}
                  kesmeNoktalari={kesme}
                  satirMetni={satirMetni}
                  kalici={!!session}
                  onAc={(id) => void belgeAc(id)}
                  onYeni={() => setPencere({ tur: "yeni" })}
                  onYenidenAdlandir={() => setPencere({ tur: "adlandir" })}
                  onSil={() => setPencere({ tur: "sil" })}
                  onKesmeKaldir={(s) => void kesmeDegistir(s, false)}
                  onKesmeleriTemizle={() => void kesmeleriTemizle()}
                  onSatiraGit={satiraGit}
                />
              </aside>
              <Splitter
                orientation="vertical"
                label={cev("Sol panel genişliği")}
                controls="lab-sol"
                value={fitted.left}
                min={MIN_SIZE.left}
                max={maxPanelSize(layout, "left", boyut.width, boyut.height)}
                panelSide="before"
                onChange={(v) => panelBoyut("left", v)}
              />
            </>
          )}
          <div className="pb-center" style={{ gridTemplateRows: rows }}>
            <section
              className="pb-editor"
              aria-label={`${dosyaAdi} · ${EDITOR_LABELS[kind]}`}
            >
              <div className="pb-editor-tabs">
                <div className="pb-editor-tab" title={dosyaAdi}>
                  <Icon name={ornek ? "book" : "file"} size={15} />
                  <span className="lab-sekme-ad">{dosyaAdi}</span>
                </div>
                <div className="lab-editor-bilgi">
                  {ornek && (
                    <>
                      <span className="lab-not">
                        {cev("Salt okunur örnek")}
                      </span>
                      <button
                        type="button"
                        className="pb-button lab-kucuk"
                        onClick={ornegiKopyala}
                      >
                        <Icon name="copy" size={14} />{" "}
                        {cev("Kopyala ve düzenle")}
                      </button>
                    </>
                  )}
                  {eskimis && derlenen !== null && (
                    <span className="lab-eskimis" role="status">
                      <Icon name="warning" size={14} />{" "}
                      {cev(
                        "Kaynak değişti: son derleme eski, çalıştırmak için yeniden derle (F7)",
                      )}
                    </span>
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
            {fitted.showBottom && (
              <>
                <Splitter
                  orientation="horizontal"
                  label={cev("Alt panel yüksekliği")}
                  controls="lab-alt"
                  value={fitted.bottom}
                  min={MIN_SIZE.bottom}
                  max={maxPanelSize(
                    layout,
                    "bottom",
                    boyut.width,
                    boyut.height,
                  )}
                  panelSide="after"
                  onChange={(v) => panelBoyut("bottom", v)}
                />
                <aside
                  id="lab-alt"
                  className="pb-panel"
                  aria-label={cev(
                    "Bellek, yığın, makine kodu, portlar, sorunlar ve geçmiş",
                  )}
                >
                  <LabAlt
                    servis={servis}
                    asama={gorunurAsama}
                    gorunum={gorunum}
                    onceki={onceki}
                    tazele={tazele}
                    sekme={lab.bottomTab}
                    onSekme={(s: LabBottomTab) =>
                      setLab(() => ({ bottomTab: s }))
                    }
                    satirlar={satirlar}
                    kaynak={derlenen?.split(/\r?\n/) ?? []}
                    tanilar={tanilar}
                    derlemeOzeti={derlemeOzeti}
                    takip={lab.followCode}
                    onTakip={(t) => setLab(() => ({ followCode: t }))}
                    onSatiraGit={satiraGit}
                    neden={neden}
                    onDers={derseGit}
                  />
                </aside>
              </>
            )}
          </div>
          {fitted.showRight && (
            <>
              <Splitter
                orientation="vertical"
                label={cev("Sağ panel genişliği")}
                controls="lab-sag"
                value={fitted.right}
                min={MIN_SIZE.right}
                max={maxPanelSize(layout, "right", boyut.width, boyut.height)}
                panelSide="after"
                onChange={(v) => panelBoyut("right", v)}
              />
              <aside
                id="lab-sag"
                className="pb-panel"
                aria-label={cev("Canlı işlemci durumu")}
              >
                <LabIslemci
                  gorunum={gorunum}
                  onceki={onceki}
                  calisiyor={asama === "calisiyor"}
                  taban={lab.base}
                  onTaban={(t) => setLab(() => ({ base: t }))}
                  aciklamaAcik={lab.explain}
                  onAciklama={(a) => setLab(() => ({ explain: a }))}
                  aciklama={aciklama}
                  bayrakTablosu={lab.flagTable}
                  onBayrakTablosu={(a) => setLab(() => ({ flagTable: a }))}
                />
              </aside>
            </>
          )}
        </div>
      </div>
      {pencere?.tur === "yeni" && (
        <AdPenceresi
          baslik={cev("Yeni laboratuvar dosyası")}
          dugme={cev("Oluştur")}
          ilk={bosAd("program", dosyalar)}
          denetle={(ad) => adDenetle(ad, dosyalar)}
          onKapat={() => setPencere(null)}
          onTamam={async (ad) => {
            if (await dosyaOlustur(ad, BOS_DOSYA)) setPencere(null);
          }}
        />
      )}
      {pencere?.tur === "adlandir" && (
        <AdPenceresi
          baslik={cev("Dosyayı yeniden adlandır")}
          dugme={cev("Yeniden adlandır")}
          ilk={labAdi(acik)}
          denetle={(ad) =>
            ad === labAdi(acik)
              ? cev("Yeni bir ad yaz.")
              : adDenetle(ad, dosyalar)
          }
          onKapat={() => setPencere(null)}
          onTamam={async (ad) => {
            if (await yenidenAdlandir(ad)) setPencere(null);
          }}
        />
      )}
      {pencere?.tur === "sil" && (
        <Dialog
          titleId="lab-sil-baslik"
          className="pb-exit"
          onClose={() => setPencere(null)}
        >
          <h2 id="lab-sil-baslik">
            {labAdi(acik)}
            {cev(".asm silinsin mi?")}
          </h2>
          <div className="pb-notice pb-notice-warn" role="note">
            <Icon name="warning" size={18} />
            <p>
              {cev(
                "Dosya bu profilden kalıcı olarak silinir ve geri alınamaz.",
              )}
            </p>
          </div>
          <div className="pb-exit-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              data-autofocus
              onClick={() => setPencere(null)}
            >
              {cev("Vazgeç")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-danger"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              onClick={() => {
                setPencere(null);
                void sil();
              }}
            >
              {cev("Kalıcı olarak sil")}
            </button>
          </div>
        </Dialog>
      )}
    </Shell>
  );
}

function AdPenceresi(p: {
  baslik: string;
  dugme: string;
  ilk: string;
  denetle: (ad: string) => string | null;
  onKapat: () => void;
  onTamam: (ad: string) => Promise<void>;
}) {
  const [ad, setAd] = useState(p.ilk);
  const [hata, setHata] = useState<string | null>(null);
  const [bekle, setBekle] = useState(false);
  return (
    <Dialog titleId="lab-ad-baslik" className="pb-exit" onClose={p.onKapat}>
      <h2 id="lab-ad-baslik">{p.baslik}</h2>
      <form
        className="lab-ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const t = ad.trim();
          const h = p.denetle(t);
          setHata(h);
          if (h || bekle) return;
          setBekle(true);
          await p.onTamam(t);
          setBekle(false);
        }}
      >
        <label htmlFor="lab-ad-girdi">{cev("Dosya adı (uzantısız)")}</label>
        <div className="lab-ad-satir">
          <input
            id="lab-ad-girdi"
            className="lab-girdi"
            value={ad}
            data-autofocus
            maxLength={40}
            spellCheck={false}
            aria-invalid={hata !== null}
            aria-describedby="lab-ad-hata"
            onChange={(e) => {
              setAd(e.target.value);
              setHata(null);
            }}
          />
          <span className="lab-soluk">{".asm"}</span>
        </div>
        <p id="lab-ad-hata" className="lab-hata-metin" aria-live="polite">
          {hata ?? ""}
        </p>
        <div className="pb-exit-actions">
          <button type="button" className="pb-button" onClick={p.onKapat}>
            {cev("Vazgeç")}
          </button>
          <button
            type="submit"
            className="pb-button pb-button-primary"
            disabled={bekle}
          >
            {p.dugme}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
