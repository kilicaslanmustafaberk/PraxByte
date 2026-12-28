import { useEffect, useId, useMemo, useRef, useState } from "react";
import { registerEscapeMenu } from "../app/escape";
import { cev, metinler } from "../dil";
import { CATALOG, dersDili } from "../lessons/catalog";
import { dizinYukle } from "../lessons/dizin";
import { dersOzetleri, guncelSoru } from "../lessons/durum";
import { egitimDurumu, sonEgitim } from "../lessons/egitimDurumu";
import { EGITIMLER } from "../lessons/egitimler";
import { haritaYukle } from "../lessons/harita";
import { ogrenmeDurumu } from "../lessons/ogrenme";
import { RenkliKod, SORULAR, soruDili } from "../lessons/soruParcalari";
import type { LessonContent } from "../lessons/types";
import { useProfileState } from "../profile/store";
import { bekleyenler, oku as soruKaydiOku } from "../sorular/kayit";
import { tekrarOnerileri } from "../sorular/oneri";
import { alanlar } from "../sorular/sinav";
import type { TahminSorusu } from "../sorular/tip";
import { Icon } from "../ui/icons";
import { type Baglam, useBaglam, type YardimDili, yardimAc } from "./baglam";
import type { Kaynak } from "./cekirdek";
import { dersKaynaklari, dogrulanamayanAdlar } from "./cekirdek";
import { type KisiselSoru, kisiselNiyet, kisiselYanit } from "./kisisel";
import { ModelKutusu } from "./ModelKutusu";
import {
  type IstekEki,
  modelDurumu,
  modelYaniti,
  saglayici,
} from "./saglayici";
import {
  SECIM_SORULARI,
  SECIM_YERINE,
  type SecimSorusu,
  secimAdi,
  secimBul,
  secimDersleri,
  secimGorevi,
} from "./secim";
import {
  EN_AZ,
  EN_COK,
  sinirla,
  type Tercih,
  tercihOku,
  tercihYaz,
} from "./tercih";
import { sonYanit, useYapayZeka } from "./yapayZeka";
import {
  dersAdi,
  dilAdi,
  dilKaynaklari,
  farkKaynaklari,
  modelKaynaklari,
  niyet,
  olguYaniti,
  onceYaniti,
  type Parca,
  SECENEKLER,
  type Secenek,
  soruYaniti,
  type Yanit,
  yanitla,
} from "./yardimci";
import {
  gorev,
  KESILDI,
  modelParcalari,
  modelSecenegi,
  supheliKoduCikar,
} from "./yerelModel";

interface Kayit {
  no: number;
  soru: string;
  yanit: Yanit | null;
  /** Modelin yazdığı metin; yalnız devam sorusunda bağlam olarak kullanılır. */
  modelMetni?: string;
  sorulan?: TahminSorusu;
  /** Bu kayıttan önce yeni konuşma başlatıldı; öncekiler modele gönderilmez. */
  yeniKonusma?: boolean;
  /** Aynı soruyu aynı kaynaklarla yeniden sorar; yalnız model yanıtında vardır. */
  istek?: ModelCagrisi;
}
type ModelCagrisi = [
  baslik: string,
  soru: string,
  kaynaklar: Kaynak[],
  ek: IstekEki,
  baglam: Baglam | null,
];
/** Aramada görünen metin: soru, anlatım ve kod birlikte. */
const kayitMetni = (k: Kayit) =>
  [
    k.soru,
    ...(k.yanit?.parcalar ?? []).map((x) =>
      x.tur === "kod" ? x.kod : x.metin,
    ),
    ...(k.sorulan ? [k.sorulan.soru, ...k.sorulan.kod] : []),
  ].join("\n");
const KAYIT_EN_COK = 20;
/** Her zaman görünen eylemler; ötekiler "Diğer yardımlar" bölümündedir. */
const SIK: readonly Secenek[] = ["basit", "tumu", "hata", "ipucu", "ornek"];
/** Ekran değişince yanıtlar kaybolmasın; profil değişince temizlenir. */
let saklanan: { profil: string; l: Kayit[] } = { profil: "", l: [] };

/** "Bu kod ne yazar?" türünden sorular. */
const CIKTI_SORUSU =
  /çıktı|ne (yazar|yazdırır|basar|yazacak)|sonucu? (ne|kaç)/i;

export default function OgretmenPaneli(p: { onDers: (id: string) => void }) {
  const m = metinler().ogretmen;
  const t = metinler().tekrar;
  const baglam = useBaglam();
  const { active, session } = useProfileState();
  useYapayZeka();
  const model = saglayici();
  const son = active
    ? (localStorage.getItem(`lesson-${active.id}`) ?? undefined)
    : undefined;
  // Öğrenci başka ders seçmedikçe açık ekranın dersi, yoksa son çalışılan ders geçerlidir.
  const [secilen, setSecilen] = useState<{ yer: string; ders: string } | null>(
    null,
  );
  const yer = `${baglam?.yer ?? ""}|${baglam?.ders ?? ""}`;
  const dersId =
    (secilen?.yer === yer ? secilen.ders : undefined) ??
    baglam?.ders ??
    (baglam?.dil && dersDili(son) !== baglam.dil ? undefined : son);
  const dil: YardimDili | undefined = baglam?.dil ?? dersDili(dersId);
  const [metin, setMetin] = useState("");
  const [kayitlar, setKayitlar] = useState<Kayit[]>(() =>
    saklanan.profil === active?.id ? saklanan.l : [],
  );
  const [suren, surenYaz] = useState(false);
  /** Düğme yeniden çizilmeden ikinci kez basılırsa ikinci soru gönderilmez (Y05). */
  const mesgul = useRef(false);
  const setSuren = (v: boolean) => {
    mesgul.current = v;
    surenYaz(v);
  };
  const [aranan, setAranan] = useState("");
  // Model yazarken görünen, kaynağı denetlenmiş bölüm; yanıt tamamlanınca listeye geçer.
  const [yazilan, setYazilan] = useState<string | null>(null);
  const iptal = useRef<AbortController | null>(null);
  useEffect(() => () => iptal.current?.abort(), []);
  const [secenekler, setSecenekler] = useState(false);
  const [tercih, setTercih] = useState<Tercih>(tercihOku);
  const ayarla = (t: Partial<Tercih>) =>
    setTercih((o) => {
      const y = { ...o, ...t };
      tercihYaz(y);
      return y;
    });
  /** Açık model soruyu yanıtlamadıysa nedeni; ardından gelen ders yanıtının başında yazılır (Y05). */
  const gecis = useRef<string | null>(null);
  /** Konuşma temizlenince ya da profil değişince artar; önceki konuşmanın süren işi yenisine yazamaz. */
  const konusmaNo = useRef(0);
  const buKonusma = konusmaNo.current;
  const yeniBasla = useRef(false);
  const [bolundu, setBolundu] = useState(false);
  // Seçim editörde yaşar; panel açıkken kısa aralıkla okunur, hiçbir yere yazılmaz.
  const [secili, setSecili] = useState("");
  const [tamDosya, setTamDosya] = useState(false);
  useEffect(() => {
    const oku = () => setSecili(baglam?.sinav ? "" : (baglam?.secim?.() ?? ""));
    oku();
    const z = setInterval(oku, 400);
    return () => clearInterval(z);
  }, [baglam]);
  const [pencere, setPencere] = useState(window.innerWidth);
  useEffect(() => {
    const f = () => setPencere(window.innerWidth);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  const genislik = sinirla(tercih.genislik, pencere);
  useEffect(() => {
    document.documentElement.style.setProperty("--og-en", `${genislik}px`);
  }, [genislik]);
  const sayac = useRef(new Map<string, number>());
  const no = useRef(kayitlar.at(-1)?.no ?? 0);
  const liste = useRef<HTMLDivElement>(null);
  const kutu = useRef<HTMLElement>(null);
  const alanId = useId();

  useEffect(() => {
    const onceki = document.activeElement;
    kutu.current?.focus();
    const sil = registerEscapeMenu(() => yardimAc(false));
    document.documentElement.dataset.ogretmen = "acik";
    return () => {
      sil();
      delete document.documentElement.dataset.ogretmen;
      // Panel kapanınca odak, paneli açan yere döner.
      if (
        onceki instanceof HTMLElement &&
        (document.activeElement === document.body || !document.activeElement)
      )
        onceki.focus();
    };
  }, []);
  // Profil değişince konuşma, seçilen ders ve süren yanıt bir sonrakine geçmez.
  const profil = useRef(active?.id);
  useEffect(() => {
    if (profil.current === active?.id) return;
    profil.current = active?.id;
    konusmaNo.current++;
    iptal.current?.abort();
    setKayitlar([]);
    setSecilen(null);
    setMetin("");
    sayac.current.clear();
  }, [active?.id]);
  // Yeni yanıtın başı görünür; uzun yanıtta öğrenci sondan başlamaz.
  // biome-ignore lint/correctness/useExhaustiveDependencies: yeni kayıt gelince çalışır
  useEffect(() => {
    saklanan = { profil: active?.id ?? "", l: kayitlar };
    const kap = liste.current;
    const e = kap?.lastElementChild;
    if (kap && e instanceof HTMLElement) kap.scrollTop = e.offsetTop - 8;
  }, [kayitlar]);

  const ekle = (
    soru: string,
    yanit: Yanit | null,
    sorulan?: TahminSorusu,
    modelMetni?: string,
    istek?: ModelCagrisi,
  ) => {
    if (konusmaNo.current !== buKonusma || profil.current !== active?.id)
      return;
    const neden = gecis.current;
    gecis.current = null;
    if (neden && yanit)
      yanit = {
        ...yanit,
        parcalar: [
          {
            tur: "metin",
            metin: cev(
              "Bu yanıtı yapay zekâ yazmadı; hazır ders içeriğinden geldi. Neden: {0}",
              neden,
            ),
          },
          ...yanit.parcalar,
        ],
      };
    // Yanıta yer açılır; seçenekler tek tıkla geri gelir.
    setSecenekler(false);
    setAranan("");
    const yeniKonusma = yeniBasla.current;
    yeniBasla.current = false;
    setBolundu(false);
    setKayitlar((l) => [
      ...l.slice(1 - KAYIT_EN_COK),
      {
        no: ++no.current,
        soru,
        yanit,
        ...(sorulan ? { sorulan } : {}),
        ...(modelMetni ? { modelMetni } : {}),
        ...(istek ? { istek } : {}),
        ...(yeniKonusma ? { yeniKonusma } : {}),
      },
    ]);
  };
  const yokYanit = (s: string): Yanit => ({
    parcalar: [{ tur: "metin", metin: s }],
    dersler: [],
    dayanak: "yok",
  });

  /**
   * Açık modele sorar ve yanıtı listeye yazar. `false` dönerse çağıran, dersten gelen yanıtı gösterir:
   * model yok, hazır değil ya da yanıtı denetimden geçmedi. Model seçiliyken nedeni `gecis` taşır.
   */
  const modeleSor = async (
    baslik: string,
    soru: string,
    kaynaklar: Kaynak[],
    ek: IstekEki,
    b = baglam,
  ): Promise<boolean> => {
    gecis.current = null;
    if (!model) return false;
    const hal = await modelDurumu(model, 5000);
    if (hal !== "hazir") {
      gecis.current =
        hal === "yukleniyor"
          ? cev("Model hâlâ yükleniyor.")
          : cev("Model kapalı ya da yanıt vermiyor.");
      return false;
    }
    const denetim = new AbortController();
    iptal.current = denetim;
    let kismi = "";
    setYazilan("");
    const meta = CATALOG.find((l) => l.id === dersId);
    const y = await modelYaniti(model, soru, kaynaklar, b, {
      iptal: denetim.signal,
      kismi: (s) => {
        kismi = s;
        setYazilan(s);
      },
      // Yalnız işlemciyle çalışan model yavaştır; öğrenci dilediği an durdurabilir.
      sureMs: 180_000,
      kaynaksiz: true,
      ek: {
        ...(dil ? { dil: dilAdi[dil] } : {}),
        ...(meta ? { ders: { ad: meta.title, duzey: meta.level } } : {}),
        uzunluk: tercih.uzunluk,
        seviye: tercih.seviye,
        ...ek,
      },
    });
    setYazilan(null);
    const durdu = denetim.signal.aborted;
    if (!y.gecerli && !kismi) {
      if (!durdu) gecis.current = y.neden;
      return durdu;
    }
    const metni = y.gecerli ? y.metin : kismi;
    const dersler = y.gecerli
      ? [...new Set(y.kaynaklar.map((x) => x.dersId))]
      : [];
    ekle(
      baslik,
      {
        parcalar: [
          { tur: "baslik", metin: m.modelYazdi(model.ad) },
          // Kaynağın bulunamadığı yanıtın başında yazılır; öğrenci önce bunu görür.
          ...(ek.dogrulanamayan?.length
            ? [
                {
                  tur: "metin",
                  metin: cev(
                    "Derslerde bulunamayan ad: {0}. Aşağıdaki açıklama ders kaynağıyla doğrulanmadı.",
                    ek.dogrulanamayan.join(", "),
                  ),
                } as const,
              ]
            : []),
          ...modelParcalari(supheliKoduCikar(metni, ek.dogrulanamayan), dil),
          // Model kodu çalıştırmaz; söylediği çıktı hesaplanmış değil, tahmin edilmiş bir sonuçtur.
          ...(baslik === m.secenek.cikti || CIKTI_SORUSU.test(baslik)
            ? [
                {
                  tur: "metin",
                  metin: cev(
                    "Buradaki çıktı modelin tahminidir ve yanlış olabilir. Kesin sonucu görmek için kodu laboratuvarda çalıştır.",
                  ),
                } as const,
              ]
            : []),
          ...(durdu || (y.gecerli && sonYanit?.son === "durduruldu")
            ? [{ tur: "metin", metin: m.durduruldu } as const]
            : !y.gecerli
              ? [
                  {
                    tur: "metin",
                    metin: cev("Yanıt yarıda kaldı: {0}", y.neden),
                  } as const,
                ]
              : sonYanit?.son === "uzunluk"
                ? [{ tur: "metin", metin: KESILDI() } as const]
                : []),
          ...(dersler.length
            ? []
            : [{ tur: "metin", metin: m.dayanaksiz } as const]),
        ],
        dersler,
        dayanak: dersler.length ? "ders" : "yok",
      },
      undefined,
      metni,
      [baslik, soru, kaynaklar, ek, b],
    );
    return true;
  };

  /** Yerine ders yanıtı konmayan durumda modelin neden yazmadığını söyler. */
  const modelSustu = (baslik: string) => {
    const neden = gecis.current;
    gecis.current = null;
    if (neden)
      ekle(baslik, yokYanit(cev("Yapay zekâ yanıtlamadı: {0}", neden)));
  };

  /** Hazır seçeneğin model için kaynakları ve verisi. Kod gerekip de yoksa `null` döner. */
  const modelleSec = async (
    s: Secenek,
    ders: LessonContent | null,
    hazir: Yanit | null,
    yazilan: string,
    sira: number,
  ): Promise<boolean> => {
    if (!model || !modelSecenegi(s)) return false;
    const u = baglam?.uygulama;
    const acikKod = baglam?.kod?.() ?? "";
    const yazi = yazilan.trim();
    // Yazılmış ve denetlenmiş ipuçları bitmeden modele geçilmez.
    const ipuclari =
      baglam?.ipuclari ?? u?.adimlar.flatMap((a) => a.ipuclari) ?? [];
    if (s === "ipucu" && sira < ipuclari.length) return false;
    const kodGerek = s === "tumu" || s === "cikti" || s === "degerlendir";
    if (kodGerek && !yazi && !acikKod.trim()) return false;
    const satir =
      yazi || (acikKod.split("\n")[(baglam?.satir?.() ?? 1) - 1] ?? "").trim();
    if (s === "satir" && !satir) return false;
    const hata = yazi || baglam?.hata?.() || "";
    if (s === "hata" && !hata) return false;
    if (!ders && !yazi && !acikKod.trim()) return false;
    const kaynaklar: Kaynak[] =
      s === "fark"
        ? farkKaynaklari(yazi, dersId)
        : [
            ...(s === "hata" && hazir?.dayanak === "rehber" && hazir.dersler[0]
              ? [
                  {
                    kimlik: `${hazir.dersler[0]}#rehber`,
                    dersId: hazir.dersler[0],
                    baslik: m.secenek.hata,
                    metin: hazir.parcalar
                      .map((p) => (p.tur === "kod" ? p.kod : p.metin))
                      .join("\n"),
                  },
                ]
              : []),
            ...(u && (s === "ipucu" || s === "degerlendir")
              ? [
                  {
                    kimlik: `${u.dersler[0]?.[0] ?? dersId}#calisma`,
                    dersId: u.dersler[0]?.[0] ?? dersId ?? "",
                    baslik: u.ad,
                    metin: [u.senaryo, ...u.hedefler].join("\n"),
                  },
                ]
              : []),
            ...(ders ? dersKaynaklari(ders).slice(0, 4) : []),
          ];
    if (s === "fark" && !kaynaklar.length) return false;
    const kodVar = s !== "basit" && s !== "ayrinti" && s !== "gunluk";
    return modeleSor(
      m.secenek[s],
      s === "satir" ? satir : s === "ipucu" ? yazi : "",
      kaynaklar,
      {
        gorev: gorev(s, s === "ipucu" ? sira - ipuclari.length : sira),
        calisma: s === "ipucu" || s === "degerlendir" || !!u,
      },
      {
        yer: "",
        kod: () => (kodGerek && yazi ? yazi : kodVar ? acikKod : ""),
        hata: () => (s === "hata" ? hata : null),
        ...(s === "hata" && !yazi
          ? { hataSatiri: baglam?.hataSatiri, olgu: baglam?.olgu }
          : {}),
        ...(s === "cikti" && !yazi ? { cikti: baglam?.cikti } : {}),
      },
    );
  };

  /** Editörde seçilen kod için soru. Dosyanın tamamı yalnız öğrenci işaretlediyse gider. */
  const secimSor = async (q: SecimSorusu) => {
    if (mesgul.current || !dil || !baglam) return;
    const tam = baglam.kod?.() ?? "";
    const s = secimBul(tam, secili, baglam.satir?.() ?? 1);
    if (!s) return;
    const baslik = `${secimAdi(q)}\n${m.secimYeri(s.bas, s.satirSayisi)}`;
    if (q === "tekrar") return ekle(baslik, secimDersleri(s.kod, dil, dersId));
    setSuren(true);
    try {
      const b: Baglam = {
        ...baglam,
        kod: () => (tamDosya ? tam : s.kod),
        satir: () => 1,
      };
      // Hata ve çıktı bütün programındır; yalnız onları soran seçenekle gönderilir.
      const gorevli: Baglam = {
        ...b,
        hata: q === "nedenCalismiyor" ? baglam.hata : undefined,
        cikti: q === "cikti" ? baglam.cikti : undefined,
      };
      const olgu = q === "nedenCalismiyor" ? olguYaniti(baglam, dil) : null;
      if (olgu) ekle(baslik, olgu);
      const soru = `${secimAdi(q)}${tamDosya ? ` (Seçtiğim bölüm: ${s.bas}. satırdan başlayan ${s.satirSayisi} satır.)` : ""}`;
      const oldu = await modeleSor(
        olgu ? m.modelAciklamasi : baslik,
        soru,
        modelKaynaklari(await dilKaynaklari(dil), s.kod.slice(0, 300)),
        {
          gorev: secimGorevi(q),
          ...(tamDosya ? {} : { secimBasi: s.bas }),
        },
        gorevli,
      );
      if (!oldu && olgu) modelSustu(m.modelAciklamasi);
      else if (!oldu)
        ekle(
          baslik,
          yanitla(SECIM_YERINE[q], {
            baglam: q === "nedenCalismiyor" ? baglam : b,
            ders: null,
            dil,
            metin: q === "nedenCalismiyor" ? "" : s.kod,
            sira: 0,
          }),
        );
    } catch {
      ekle(baslik, yokYanit(m.olmadi));
    } finally {
      setSuren(false);
    }
  };
  /** Son yanıtın yerine aynı soruya yeni bir yanıt yazılır; olmazsa eski yanıt kalır. */
  const yenidenYanitla = async (k: Kayit) => {
    if (mesgul.current || !k.istek) return;
    setSuren(true);
    try {
      const once = no.current;
      await modeleSor(...k.istek);
      if (no.current > once) setKayitlar((l) => l.filter((x) => x.no !== k.no));
      else modelSustu(k.soru);
    } catch {
      ekle(k.soru, yokYanit(m.olmadi));
    } finally {
      setYazilan(null);
      setSuren(false);
    }
  };
  const yeniKonusma = () => {
    konusmaNo.current++;
    iptal.current?.abort();
    yeniBasla.current = true;
    setBolundu(true);
    sayac.current.clear();
    kutu.current?.querySelector("textarea")?.focus();
  };
  const temizle = () => {
    konusmaNo.current++;
    iptal.current?.abort();
    yeniBasla.current = false;
    setBolundu(false);
    sayac.current.clear();
    setKayitlar([]);
  };

  const soruSec = async (sira: number) => {
    if (!dil) return ekle(m.secenek.soru, yokYanit(m.egitimSec));
    const l = (await SORULAR[soruDili(dil)]()).TAHMINLER.filter(
      (q) => dersDili(q.ders) === dil,
    );
    const uygun = l.filter((q) => q.ders === dersId);
    const havuz = uygun.length ? uygun : l;
    const q = havuz[sira % Math.max(1, havuz.length)];
    if (q) ekle(m.secenek.soru, null, q);
    else ekle(m.secenek.soru, yokYanit(m.soruYok));
  };
  const tekrar = async () => {
    if (!session || !active)
      return ekle(m.secenek.tekrar, yokYanit(m.profilYok));
    const [durum, dizin] = await Promise.all([
      ogrenmeDurumu(session),
      dizinYukle(),
    ]);
    const sonlar = new Map(durum.activity.map((a) => [a.lessonId, a.lastAt]));
    const l = (
      [...new Set(CATALOG.map((x) => x.course.id))] as YardimDili[]
    ).flatMap((d) => {
      const dersler = CATALOG.filter((x) => x.course.id === d);
      const ozet = dersOzetleri(durum, dizin);
      return tekrarOnerileri(
        dersler,
        {
          yanlislar: durum.history.filter(
            (h) => !h.lastOk && guncelSoru(h, dizin),
          ),
          kayit: soruKaydiOku(active.id, d),
          isaretli: (id) => !!ozet.get(id)?.tekrar,
          sonCalisma: (id) => sonlar.get(id) ?? null,
        },
        Date.now(),
      );
    });
    ekle(
      m.secenek.tekrar,
      l.length
        ? {
            parcalar: l.slice(0, 5).map((o) => ({
              tur: "metin",
              metin: `${o.ders.title}: ${[
                o.isaretli && t.isaretli,
                o.soru && t.soru(o.soru),
                o.gun && t.gun(o.gun),
              ]
                .filter(Boolean)
                .join(", ")}`,
            })),
            dersler: l.slice(0, 5).map((o) => o.ders.id),
            dayanak: "kayit",
          }
        : yokYanit(t.bos),
    );
  };

  /** Öğrencinin kendi çalışması; yalnız yerel kayıttan yanıtlanır, model kullanılmaz (0.9.9). */
  const kisisel = async (s: KisiselSoru, soru: string) => {
    if (mesgul.current) return;
    if (!session || !active) return ekle(soru, yokYanit(m.profilYok));
    setSuren(true);
    try {
      const durum = await ogrenmeDurumu(session);
      const e = sonEgitim(EGITIMLER, durum) ?? EGITIMLER[0];
      const d = e && egitimDurumu(e, durum);
      const simdi = Date.now();
      ekle(
        soru,
        kisiselYanit(s, {
          durum,
          dersler: CATALOG,
          banka: EGITIMLER.map((x) => soruKaydiOku(active.id, x.id)),
          siradaki: d && d.durum !== "tamam" ? d.siradaki : null,
          vakti: e
            ? bekleyenler(soruKaydiOku(active.id, e.id), simdi).length
            : 0,
          simdi,
        }),
      );
    } catch {
      ekle(soru, yokYanit(m.olmadi));
    } finally {
      setSuren(false);
    }
  };

  const sec = async (s: Secenek, yazilan = metin) => {
    if (mesgul.current) return;
    const a = `${s}|${dersId}|${baglam?.uygulama?.id ?? ""}|${baglam?.ipuclari?.[0] ?? ""}`;
    const sira = sayac.current.get(a) ?? 0;
    sayac.current.set(a, sira + 1);
    setSuren(true);
    try {
      if (s === "soru") return await soruSec(sira);
      if (s === "benzer") {
        const d = (await CATALOG.find((l) => l.id === dersId)?.load()) ?? null;
        if (await modelleSec(s, d, null, yazilan, sira)) return;
        return await soruSec(sira);
      }
      if (s === "tekrar") return await tekrar();
      if (s === "once") {
        const [d, durum, harita] = await Promise.all([
          CATALOG.find((l) => l.id === dersId)?.load(),
          session ? ogrenmeDurumu(session) : null,
          haritaYukle(),
        ]);
        return ekle(
          m.secenek.once,
          onceYaniti(
            d ?? null,
            harita,
            new Set(
              durum?.progress.filter((x) => x.completed).map((x) => x.lessonId),
            ),
          ),
        );
      }
      const ders: LessonContent | null =
        (await CATALOG.find((l) => l.id === dersId)?.load()) ?? null;
      const hazir = yanitla(s, { baglam, ders, dil, metin: yazilan, sira });
      // Uygulamanın kesin bildiği hata nedeni her zaman önce ve olduğu gibi gösterilir.
      // Laboratuvarda açık ders yoksa model, hazır yanıtın gösterdiği derse dayanır.
      const dayanak =
        ders ??
        (await CATALOG.find((l) => l.id === hazir.dersler[0])?.load()) ??
        null;
      const olgu =
        s === "hata" && !yazilan.trim() ? olguYaniti(baglam, dil) : null;
      if (olgu) ekle(m.secenek[s], olgu);
      if (!(await modelleSec(s, dayanak, hazir, yazilan, sira))) {
        if (olgu) modelSustu(m.modelAciklamasi);
        else ekle(m.secenek[s], hazir);
      }
    } catch {
      ekle(m.secenek[s], yokYanit(m.olmadi));
    } finally {
      setSuren(false);
    }
  };
  /** `dugmeAdi` verilirse konuşmada modele giden uzun istek yerine öğrencinin bastığı düğmenin adı görünür. */
  const sor = async (yazilan = metin, dugmeAdi = "") => {
    const soru = yazilan.trim();
    const baslik = dugmeAdi || soru;
    if (!soru || mesgul.current) return;
    const kendi = kisiselNiyet(soru);
    if (kendi) {
      setMetin("");
      return kisisel(kendi, baslik);
    }
    const istenen = niyet(soru);
    if (istenen) {
      setMetin("");
      return sec(istenen, "");
    }
    if (!dil) return ekle(baslik, yokYanit(m.egitimSec));
    setSuren(true);
    try {
      const k = await dilKaynaklari(dil);
      // Model yoksa, hazır değilse ya da yanıtı denetimden geçmezse dersten yanıt verilir.
      const konusma = yeniBasla.current
        ? []
        : kayitlar.slice(
            Math.max(0, kayitlar.map((x) => !!x.yeniKonusma).lastIndexOf(true)),
          );
      const onceki = konusma.flatMap((x) =>
        x.modelMetni ? [{ soru: x.soru, yanit: x.modelMetni }] : [],
      );
      if (
        await modeleSor(baslik, soru, modelKaynaklari(k, soru), {
          calisma: !!baglam?.uygulama || !!baglam?.ipuclari?.length,
          dogrulanamayan: dogrulanamayanAdlar(k, soru, baglam?.kod?.()),
          ...(onceki.length ? { onceki: onceki.slice(-2) } : {}),
        })
      ) {
        setMetin("");
        return;
      }
      ekle(baslik, soruYaniti(k, soru));
      setMetin("");
    } catch {
      ekle(baslik, yokYanit(m.olmadi));
    } finally {
      setSuren(false);
    }
  };

  const gruplar = useMemo(() => {
    const l = CATALOG.filter((x) => !baglam?.dil || x.course.id === baglam.dil);
    const g = new Map<string, typeof l>();
    for (const d of l) {
      const ad = `${d.course.title} · ${d.module.title}`;
      g.set(ad, [...(g.get(ad) ?? []), d]);
    }
    return [...g];
  }, [baglam?.dil]);

  const sade = aranan.trim().toLocaleLowerCase("tr");
  const gorunenler = sade
    ? kayitlar.filter((k) =>
        kayitMetni(k).toLocaleLowerCase("tr").includes(sade),
      )
    : kayitlar;
  const secim = dil && secimBul(baglam?.kod?.() ?? "", secili, 1);
  const acikDers = CATALOG.find((l) => l.id === dersId);
  const dugme = (s: Secenek) => (
    <button
      key={s}
      type="button"
      className="pb-button"
      disabled={suren}
      onClick={() => void sec(s)}
    >
      {m.secenek[s]}
    </button>
  );
  return (
    <aside
      id="pb-ogretmen"
      className="pb-og"
      aria-labelledby="pb-og-ad"
      tabIndex={-1}
      ref={kutu}
    >
      <Tutamac
        genislik={genislik}
        ad={m.boyut}
        onDegis={(g) => ayarla({ genislik: sinirla(g, window.innerWidth) })}
      />
      <header className="pb-og-bas">
        <div>
          <h2 id="pb-og-ad">{m.ad}</h2>
          <p>{model ? m.modelVar(model.ad) : m.modelYok}</p>
        </div>
        <button
          type="button"
          className="pb-icon-button"
          aria-label={m.kapat}
          title={m.kapat}
          onClick={() => yardimAc(false)}
        >
          <Icon name="close" size={18} />
        </button>
      </header>
      {baglam?.sinav ? (
        <p className="pb-og-sinav">{m.sinavda}</p>
      ) : (
        <>
          <ModelKutusu />
          <details className="pb-og-ayar">
            <summary>
              {acikDers ? acikDers.title : m.dersSec}
              <span>
                {m.uzunluk[tercih.uzunluk]}, {m.seviye[tercih.seviye]}
              </span>
            </summary>
            <label htmlFor={`${alanId}d`}>
              {m.ders}
              <select
                id={`${alanId}d`}
                className="pb-input"
                value={dersId ?? ""}
                onChange={(e) => setSecilen({ yer, ders: e.target.value })}
              >
                <option value="" disabled>
                  {m.dersSec}
                </option>
                {gruplar.map(([ad, l]) => (
                  <optgroup key={ad} label={ad}>
                    {l.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="pb-og-iki">
              <label htmlFor={`${alanId}u`}>
                {m.uzunlukAdi}
                <select
                  id={`${alanId}u`}
                  className="pb-input"
                  value={tercih.uzunluk}
                  onChange={(e) =>
                    ayarla({ uzunluk: e.target.value as Tercih["uzunluk"] })
                  }
                >
                  {Object.entries(m.uzunluk).map(([k, ad]) => (
                    <option key={k} value={k}>
                      {ad}
                    </option>
                  ))}
                </select>
              </label>
              <label htmlFor={`${alanId}v`}>
                {m.seviyeAdi}
                <select
                  id={`${alanId}v`}
                  className="pb-input"
                  value={tercih.seviye}
                  onChange={(e) =>
                    ayarla({ seviye: e.target.value as Tercih["seviye"] })
                  }
                >
                  {Object.entries(m.seviye).map(([k, ad]) => (
                    <option key={k} value={k}>
                      {ad}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="pb-og-not">{m.tercihNotu}</p>
          </details>
          <div
            className="pb-og-liste"
            ref={liste}
            role="log"
            aria-label={m.yanitlar}
          >
            {!kayitlar.length && (
              <div className="pb-og-bos">
                <p>{m.giris}</p>
                <p>{m.gizlilik}</p>
              </div>
            )}
            {gorunenler.map((k, n) => (
              <article
                key={k.no}
                className="pb-og-yanit"
                data-yeni={(n > 0 && k.yeniKonusma) || undefined}
              >
                <h3>{k.soru}</h3>
                {k.sorulan && <Sorulan q={k.sorulan} onDers={p.onDers} />}
                {k.yanit?.parcalar.map((x, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
                  <ParcaGorunumu key={i} p={x} />
                ))}
                {!!k.yanit?.dersler.length && (
                  <Dersler l={k.yanit.dersler} onDers={p.onDers} />
                )}
                {k === kayitlar.at(-1) &&
                  !!k.modelMetni &&
                  !!model &&
                  !bolundu &&
                  !suren && (
                    <p className="pb-og-devam">
                      <button
                        type="button"
                        className="pb-metin-dugme"
                        onClick={() => void sor(m.devamSorusu, m.devam)}
                      >
                        {m.devam}
                      </button>
                      <button
                        type="button"
                        className="pb-metin-dugme"
                        onClick={() => void sor(m.anlamadimSorusu, m.anlamadim)}
                      >
                        {m.anlamadim}
                      </button>
                      <button
                        type="button"
                        className="pb-metin-dugme"
                        onClick={() => void sor(m.kisaltSorusu, m.kisalt)}
                      >
                        {m.kisalt}
                      </button>
                      <button
                        type="button"
                        className="pb-metin-dugme"
                        onClick={() => void sor(m.ayrintilaSorusu, m.ayrintila)}
                      >
                        {m.ayrintila}
                      </button>
                      {k.istek && (
                        <button
                          type="button"
                          className="pb-metin-dugme"
                          onClick={() => void yenidenYanitla(k)}
                        >
                          {m.yeniden}
                        </button>
                      )}
                    </p>
                  )}
              </article>
            ))}
            {bolundu && <p className="pb-og-bolum">{m.yeniBasladi}</p>}
            {yazilan !== null && (
              <article className="pb-og-yanit" aria-busy="true">
                <h3>{m.yaziyor}</h3>
                {yazilan ? (
                  modelParcalari(yazilan, dil).map((x, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
                    <ParcaGorunumu key={i} p={x} />
                  ))
                ) : (
                  <p>{m.dusunuyor}</p>
                )}
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => iptal.current?.abort()}
                >
                  {m.durdur}
                </button>
              </article>
            )}
          </div>
          {!!kayitlar.length && (
            <div className="pb-og-gecmis">
              <button
                type="button"
                className="pb-metin-dugme"
                disabled={bolundu}
                onClick={yeniKonusma}
              >
                {m.yeniKonusma}
              </button>
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={temizle}
              >
                {m.temizle}
              </button>
              {kayitlar.length > 2 && (
                <input
                  type="search"
                  className="pb-input"
                  aria-label={m.gecmisAra}
                  placeholder={m.gecmisAra}
                  value={aranan}
                  onChange={(e) => setAranan(e.target.value)}
                />
              )}
              <span role="status">
                {sade && m.gecmisSonuc(gorunenler.length)}
              </span>
            </div>
          )}
          {secim ? (
            <section className="pb-og-secili" aria-label={m.secili}>
              <p>
                <strong>{m.secili}</strong>{" "}
                {m.secimYeri(
                  secimBul(
                    baglam?.kod?.() ?? "",
                    secili,
                    baglam?.satir?.() ?? 1,
                  )?.bas ?? secim.bas,
                  secim.satirSayisi,
                )}
              </p>
              <div>
                {SECIM_SORULARI.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="pb-button"
                    disabled={suren}
                    onClick={() => void secimSor(q)}
                  >
                    {secimAdi(q)}
                  </button>
                ))}
              </div>
              <label className="pb-check">
                <input
                  type="checkbox"
                  checked={tamDosya}
                  onChange={(e) => setTamDosya(e.target.checked)}
                />{" "}
                {m.tamDosya}
              </label>
            </section>
          ) : (
            <div className="pb-og-secenekler">
              <div>{SIK.map(dugme)}</div>
              <details
                open={secenekler}
                onToggle={(e) => setSecenekler(e.currentTarget.open)}
              >
                <summary>{m.diger}</summary>
                <div>
                  {SECENEKLER.filter((s) => !SIK.includes(s)).map(dugme)}
                  {/* Yerel kayıttan yanıtlanır; aynı soru kutuya da yazılabilir (0.9.9). */}
                  {(
                    [
                      ["bugun", cev("Bugün ne çalışmalıyım?")],
                      ["hafta", cev("Bu hafta ne yaptım?")],
                      ["zayif", cev("Hangi konularda zorlanıyorum?")],
                    ] as const
                  ).map(([s, ad]) => (
                    <button
                      key={s}
                      type="button"
                      className="pb-button"
                      disabled={suren}
                      onClick={() => void kisisel(s, ad)}
                    >
                      {ad}
                    </button>
                  ))}
                </div>
              </details>
            </div>
          )}
          <form
            className="pb-og-sor"
            onSubmit={(e) => {
              e.preventDefault();
              void sor();
            }}
          >
            <label htmlFor={`${alanId}s`}>
              {m.kutu(dil ? dilAdi[dil] : null)}
            </label>
            <div>
              <textarea
                id={`${alanId}s`}
                className="pb-input"
                rows={2}
                maxLength={4000}
                value={metin}
                onChange={(e) => setMetin(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key !== "Enter" ||
                    e.shiftKey ||
                    e.nativeEvent.isComposing
                  )
                    return;
                  e.preventDefault();
                  void sor();
                }}
              />
              <button
                type="submit"
                className="pb-button pb-button-primary"
                disabled={suren || !metin.trim()}
              >
                {m.sor}
              </button>
            </div>
          </form>
        </>
      )}
    </aside>
  );
}

/** Panelin sol kenarı: sürükleyerek ya da ok tuşlarıyla genişletilir. */
function Tutamac(p: {
  genislik: number;
  ad: string;
  onDegis: (genislik: number) => void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: hr odaklanıp sürüklenemez
    <div
      className="pb-og-tutamac"
      role="separator"
      aria-orientation="vertical"
      aria-label={p.ad}
      aria-valuenow={p.genislik}
      aria-valuemin={EN_AZ}
      aria-valuemax={EN_COK}
      title={p.ad}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          p.onDegis(window.innerWidth - e.clientX);
      }}
      onKeyDown={(e) => {
        const y = { ArrowLeft: 24, ArrowRight: -24 }[e.key];
        if (!y) return;
        e.preventDefault();
        p.onDegis(p.genislik + y);
      }}
    />
  );
}

function ParcaGorunumu({ p }: { p: Parca }) {
  if (p.tur === "baslik") return <h4>{p.metin}</h4>;
  if (p.tur === "metin")
    return (
      <p>
        {p.metin.split(/`([^`\n]+)`/).map((x, i) =>
          // Ters tırnak içindeki parçalar tek sıralıdır; HTML hiçbir zaman yorumlanmaz.
          // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
          i % 2 ? <code key={i}>{x}</code> : x,
        )}
      </p>
    );
  return <KodBlogu kod={p.kod} dil={p.dil} />;
}

function KodBlogu(p: { kod: string; dil: YardimDili }) {
  const m = metinler().ogretmen;
  const [durum, setDurum] = useState<"" | "tamam" | "olmadi">("");
  return (
    <div className="pb-og-kod">
      <RenkliKod kod={p.kod} dil={p.dil} />
      <button
        type="button"
        className="pb-metin-dugme"
        onClick={() =>
          navigator.clipboard.writeText(p.kod).then(
            () => setDurum("tamam"),
            () => setDurum("olmadi"),
          )
        }
      >
        {durum === "tamam"
          ? m.kopyalandi
          : durum === "olmadi"
            ? m.kopyalanamadi
            : m.kopyala}
      </button>
    </div>
  );
}

function Dersler(p: { l: string[]; onDers: (id: string) => void }) {
  const m = metinler().ogretmen;
  return (
    <p className="pb-og-kaynak">
      {m.kaynak}{" "}
      {p.l.map((id) => (
        <button
          key={id}
          type="button"
          className="pb-metin-dugme"
          onClick={() => p.onDers(id)}
        >
          {dersAdi(id)}
        </button>
      ))}
    </p>
  );
}

/** Soru bankasından tek soru; yanıt kaydedilmez, istatistiği değiştirmez. */
function Sorulan(p: { q: TahminSorusu; onDers: (id: string) => void }) {
  const { q } = p;
  const m = metinler().ogretmen;
  const [yanit, setYanit] = useState<string | null>(null);
  const alan = alanlar({ tip: "tahmin", ders: q.ders, q })[0];
  const dogru = yanit === alan?.dogru;
  return (
    <>
      <RenkliKod
        kod={q.kod.join("\n")}
        dil={soruDili(dersDili(q.ders) ?? "")}
      />
      <p>{q.soru}</p>
      <div className="pb-og-secim">
        {alan?.secenekler.map((s) => (
          <button
            key={s}
            type="button"
            className="pb-button"
            aria-pressed={yanit === s}
            disabled={dogru}
            onClick={() => setYanit(s)}
          >
            <code>{s}</code>
          </button>
        ))}
      </div>
      <div role="status">
        {yanit && (
          <p>
            <strong>{dogru ? m.dogru : m.yanlis}</strong> {dogru && q.aciklama}
          </p>
        )}
      </div>
      <p className="pb-og-not">{m.soruKaydi}</p>
      <Dersler l={[q.ders]} onDers={p.onDers} />
    </>
  );
}
