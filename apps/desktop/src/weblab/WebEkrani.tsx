import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { hataMetni } from "../app/hataMetni";
import { useLabKisayollari } from "../app/labKisayol";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { getSettings, useSettings } from "../app/settingsStore";
import { cev, cevAd } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import type { CodeEditor, EditorModule, EditorOptions } from "../editor/types";
import { Konsol, useJsKosu } from "../jslab/Kosu";
import * as K from "../jslab/kayit";
import { NeGercek } from "../jslab/NeGercek";
import { CATALOG, type LessonMeta } from "../lessons/catalog";
import { modullereAyir } from "../lessons/egitimler";
import { useYardimBaglami } from "../ogretmen/baglam";
import { dosyaMetni, useSonYazim } from "../profile/sonYazim";
import { useProfileState } from "../profile/store";
import { EditorHost } from "../prototype/EditorHost";
import { Splitter } from "../prototype/Splitter";
import { readSession, writeSession } from "../session";
import { Icon } from "../ui/icons";
import { BulguAciklamasi } from "./BulguAciklamasi";
import { type Not, sayfaOku } from "./belge";
import { bicimle } from "./bicimle";
import { cssDenetle, htmlDenetle, tarayiciDestegi } from "./denetle";
import { KutuModeli, OgeAgaci } from "./Ogeler";
import {
  CIHAZLAR,
  type Cihaz,
  type KutuOlcusu,
  Onizleme,
  type OnizlemeTutamaci,
  olc,
} from "./Onizleme";
import { ProjePaneli } from "./ProjePaneli";
import { PROJELER } from "./projeler";
import { RESIMLER } from "./resimler";
import {
  ANA_SAYFA,
  bosSayfa,
  EK_SAYFA_EN_COK,
  hedefSayfa,
  kirikBaglantilar,
  SITE,
  sayfaAdi,
  sayfaHtml,
  sayfayiYaz,
} from "./sayfalar";
import { istenenProje, tasinanSayfa } from "./tasi";

const YER = "praxbyte.weblab";
const AILE = "web-kayit";
type Dil = "html" | "css" | "js";
const DILLER: [Dil, string][] = [
  ["html", "HTML"],
  ["css", "CSS"],
  ["js", "JavaScript"],
];
type Sekme = "konsol" | "denetim" | "ogeler" | "proje";
const ILK = {
  html: `<!doctype html>
<html lang="tr">
  <head>
    <title>İlk sayfam</title>
  </head>
  <body>
    <h1>Merhaba</h1>
    <p class="not">Bu sayfayı ben yazdım.</p>
    <button id="say">Tıkla</button>
    <p id="sonuc">0 kez tıklandı.</p>
  </body>
</html>
`,
  css: `body {
  font-family: system-ui, sans-serif;
}

.not {
  padding: 12px;
  background-color: #e5f3e3;
}
`,
  js: `let sayi = 0;

document.querySelector('#say').addEventListener('click', () => {
  sayi++;
  document.querySelector('#sonuc').textContent = sayi + ' kez tıklandı.';
});
`,
};
const projeAdi = (id: string) => `proje-${id}`;
const yeniDosya = (ad: string, ek: Partial<K.JsDosyasi> = {}): K.JsDosyasi => ({
  kod: "",
  html: "",
  css: "",
  girdi: "",
  yerel: {},
  ...ek,
  id: ek.id ?? K.yeniKimlik(),
  ad,
  zaman: Date.now(),
});
/** Her projenin tek dosyası vardır; kimliği projeden gelir. */
function projeDosyasi(id: string): K.JsDosyasi | null {
  const p = PROJELER.find((x) => x.id === id);
  if (!p) return null;
  return yeniDosya(cevAd(p.ad), {
    id: projeAdi(id),
    html: p.baslangic.html,
    css: p.baslangic.css,
    kod: p.baslangic.js,
  });
}

function acilis(profil: string): { liste: K.JsDosyasi[]; acik: string } {
  const liste = K.dosyalar(profil, undefined, AILE);
  const ekle = (d: K.JsDosyasi) => {
    K.sakla(profil, d, undefined, AILE);
    return { liste: [d, ...liste], acik: d.id };
  };
  const t = tasinanSayfa();
  if (t) {
    const ayni = liste.find(
      (d) => d.kod === t.js && d.html === t.html && d.css === t.css,
    );
    if (ayni) return { liste, acik: ayni.id };
    return ekle(
      yeniDosya(
        K.bosAd(
          t.ad,
          liste.map((x) => x.ad),
        ),
        { kod: t.js, html: t.html, css: t.css },
      ),
    );
  }
  const istek = istenenProje();
  if (istek) {
    const var_ = liste.find((x) => x.id === projeAdi(istek));
    if (var_) return { liste, acik: var_.id };
    const d = projeDosyasi(istek);
    if (d) return ekle(d);
  }
  const son = readSession<string>(YER);
  const d = liste.find((x) => x.id === son) ?? liste[0];
  if (d) return { liste, acik: d.id };
  return ekle(
    yeniDosya("ilk-sayfam", { html: ILK.html, css: ILK.css, kod: ILK.js }),
  );
}
const metni = (d: K.JsDosyasi, dil: Dil, sayfa: string) =>
  dil === "js" ? d.kod : ((dil === "css" ? d.css : sayfaHtml(d, sayfa)) ?? "");
/** Çalışan sayfanın bağlantı iletisi (konuk.ts, tikla). */
const BAGLANTI = "[tarayıcı] Bağlantı açılıyor: ";

/**
 * Web laboratuvarı (0.9.5): HTML, CSS ve JavaScript sekmeleri ile canlı önizleme. HTML ve CSS yazdıkça
 * çizilir; JavaScript yalnız "Çalıştır" ile, ayrı motorda çalışır. Koruma: belge.ts ve jslab/motor/motor.ts.
 */
export default function WebEkrani(props: {
  /** Açılışta açılacak proje (meslek görevlerinden gelindiyse). */
  proje?: string;
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}) {
  // Profil ekran açıkken değişirse son yazılanlar yine açılan profile gider.
  const etkin = useProfileState().active?.id ?? "";
  const [profil] = useState(etkin);
  const editorAyari = useSettings().settings.editor;
  const [ilk] = useState(() => acilis(profil));
  const [liste, setListe] = useState(ilk.liste);
  const [acikId, setAcik] = useState(ilk.acik);
  const acik = liste.find((d) => d.id === acikId) ?? liste[0];
  const proje = PROJELER.find((p) => projeAdi(p.id) === acik?.id);
  const [dil, setDil] = useGecmisState<Dil>("web-lab-dil", "html");
  const [sekme, setSekme] = useGecmisState<Sekme>(
    "web-lab-sekme",
    proje ? "proje" : "konsol",
  );
  const [cihaz, setCihaz] = useGecmisState<Cihaz>("web-lab-cihaz", "serbest");
  const [form, setForm] = useState<{
    is: "yeni" | "ad" | "kopya" | "sayfa";
    ad: string;
  } | null>(null);
  const [onay, setOnay] = useState<"sil" | "bas" | "sayfa" | null>(null);
  const [uyari, setUyari] = useState("");
  /** Editörde ve önizlemede açık olan sayfa. */
  const [acikSayfa, setSayfa] = useGecmisState("web-lab-sayfa", ANA_SAYFA);
  const sayfa =
    acik && sayfaHtml(acik, acikSayfa) !== undefined ? acikSayfa : ANA_SAYFA;
  const sayfaRef = useRef(sayfa);
  sayfaRef.current = sayfa;
  const [yaziliyor, setYaziliyor] = useState(false);
  const [tam, setTam] = useState(false);
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const [notlar, setNotlar] = useState<Not[]>([]);
  const [iletiler, setIletiler] = useState<string[]>([]);
  const [secili, setSecili] = useState<number | null>(null);
  const [ustunde, setUstunde] = useState<number | null>(null);
  const [secmek, setSecmek] = useState(false);
  const [olcu, setOlcu] = useState<KutuOlcusu | null>(null);
  const [cizim, setCizim] = useState(0);
  const [sagBoy, setSagBoy] = useState(0);
  const iki = useRef<HTMLDivElement>(null);
  const [ikiBoy, setIkiBoy] = useState(0);
  const editor = useRef<CodeEditor | null>(null);
  const tutamac = useRef<OnizlemeTutamaci | null>(null);
  const zaman = useRef(0);
  const kosu = useJsKosu();
  const { d, temizle } = kosu;
  const acikRef = useRef(acik);
  acikRef.current = acik;
  const dilRef = useRef(dil);
  dilRef.current = dil;

  useEffect(() => {
    const e = iki.current;
    if (!e) return;
    const o = new ResizeObserver(() => setIkiBoy(e.clientWidth));
    o.observe(e);
    return () => o.disconnect();
  }, []);
  const yanYana = ikiBoy >= 760;
  const sagEnAz = 300;
  const sagEnCok = Math.max(sagEnAz, ikiBoy - 320);
  const sag = Math.min(
    Math.max(sagBoy || Math.round(ikiBoy * 0.5), sagEnAz),
    sagEnCok,
  );

  const bekleyenDosyalar = useRef(new Map<string, K.JsDosyasi>());
  const sakla = useCallback(
    (yeni: K.JsDosyasi, damga = true) => {
      // Yeniden denemede zaman değişmez; profil dosyasının onayladığı metinle aynı kalmalıdır.
      const y = damga ? { ...yeni, zaman: Date.now() } : yeni;
      setListe((l) =>
        l.some((x) => x.id === y.id)
          ? l.map((x) => (x.id === y.id ? y : x))
          : [y, ...l],
      );
      const oldu = K.sakla(profil, y, undefined, AILE);
      if (oldu) bekleyenDosyalar.current.delete(y.id);
      else bekleyenDosyalar.current.set(y.id, y);
      setUyari(
        oldu
          ? ""
          : cev(
              "Dosya kaydedilemedi. En çok {0} dosya saklanır; kullanmadığın bir dosyayı sil ya da kodu kısalt.",
              K.DOSYA_EN_COK,
            ),
      );
      return oldu;
    },
    [profil],
  );
  /** Editördeki son metni açık dosyaya yazar. */
  const yazdir = useCallback((): K.JsDosyasi | undefined => {
    window.clearTimeout(zaman.current);
    const a = acikRef.current;
    const m = editor.current?.getValue();
    setYaziliyor(false);
    if (
      !a ||
      m === undefined ||
      m === metni(a, dilRef.current, sayfaRef.current)
    )
      return a;
    const y =
      dilRef.current === "html"
        ? sayfayiYaz(a, sayfaRef.current, m)
        : { ...a, [dilRef.current === "js" ? "kod" : "css"]: m };
    acikRef.current = y;
    sakla(y);
    // HTML ya da kod değişince eski çalışma geçersizdir. Burada temizlenir: sekme değiştirmek bekleyen yazımı
    // hemen yapar ve zamanlayıcıyı iptal eder; temizlik yalnız orada olsaydı önizleme eski sayfada kalırdı.
    if (dilRef.current !== "css") temizle();
    return y;
  }, [sakla, temizle]);
  useSonYazim(
    () => {
      // Bellekteki metin editörle aynı olsa bile başarısız yazımı yeniden dene.
      const onceki = [...bekleyenDosyalar.current.values()];
      yazdir();
      for (const dosya of onceki)
        if (bekleyenDosyalar.current.get(dosya.id) === dosya)
          sakla(dosya, false);
      return bekleyenDosyalar.current.size === 0;
    },
    () =>
      [...bekleyenDosyalar.current.values()].map((x) => ({
        kimlik: `web-kayit-${profil}/${x.id}`,
        ad: x.ad,
        metin: dosyaMetni(x),
      })),
  );

  const kosuDosyasi = useRef("");
  useEffect(() => {
    const a = acikRef.current;
    if (!a || d.durum === "yok" || kosuDosyasi.current !== a.id) return;
    if (JSON.stringify(a.yerel) !== JSON.stringify(d.yerel))
      sakla({ ...a, yerel: d.yerel });
  }, [d.yerel, d.durum, sakla]);

  useEffect(() => {
    let canli = true;
    loadEditorModule("codemirror").then(
      (m) => canli && setModule(m),
      (e: unknown) =>
        canli && setEditorHatasi(cev("Editör yüklenemedi. {0}", hataMetni(e))),
    );
    return () => {
      canli = false;
      window.clearTimeout(zaman.current);
    };
  }, []);
  const secenekler = useCallback((): EditorOptions => {
    const a = acikRef.current;
    const x = dilRef.current;
    return {
      value: a ? metni(a, x, sayfaRef.current) : "",
      language: x === "js" ? "javascript" : x,
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev(
        "{0} editörü. Ctrl+Enter sayfayı JavaScript ile çalıştırır.",
        DILLER.find((l) => l[0] === x)?.[1] ?? "",
      ),
    };
  }, []);
  useEffect(() => {
    if (editorAyari)
      editor.current?.configure(editorViewOptions(getSettings()));
  }, [editorAyari]);

  const sifirla = () => {
    kosu.temizle();
    setIletiler([]);
    setSecili(null);
    setSecmek(false);
    setOnay(null);
    setForm(null);
  };
  const ac = (x: K.JsDosyasi) => {
    yazdir();
    sifirla();
    setAcik(x.id);
    setSayfa(ANA_SAYFA);
    setDil("html");
    if (x.id.startsWith("proje-")) setSekme("proje");
    else if (sekme === "proje") setSekme("konsol");
    writeSession(YER, x.id);
  };
  const dilSec = (x: Dil) => {
    yazdir();
    setDil(x);
  };
  const adlar = liste.map((x) => x.ad);
  const sayfalar = [ANA_SAYFA, ...(acik?.sayfalar ?? []).map((x) => x.ad)];
  /** Sitenin bir sayfasını açar; çalışan JavaScript, tarayıcıdaki gibi yeni sayfada baştan başlar. */
  const sayfaAc = (ad: string) => {
    yazdir();
    if (ad === sayfaRef.current) return;
    kosu.temizle();
    setIletiler([]);
    setSecili(null);
    // Eski sayfanın editörü yeni sayfanın metni sanılmasın: yenisi hazır olana kadar editör yoktur.
    editor.current = null;
    sayfaRef.current = ad;
    setSayfa(ad);
  };
  /** Önizlemedeki bağlantı; sitenin sayfasıysa açar ve true döner. */
  const baglantiAc = (href: string): boolean => {
    const h = hedefSayfa(href);
    if (!h || (sayfalar.length === 1 && h.ad !== ANA_SAYFA)) return false;
    if (!sayfalar.includes(h.ad)) {
      setIletiler((l) => [
        ...l.slice(-19),
        cev(
          "404: “{0}” adlı bir sayfa yok. Dosya adını harfi harfine denetle.",
          h.ad,
        ),
      ]);
      setSekme("konsol");
      return true;
    }
    capa.current = h.capa;
    sayfaAc(h.ad);
    return true;
  };
  const capa = useRef("");
  const sayfaSil = () => {
    if (!acik || sayfa === ANA_SAYFA) return;
    const son = yazdir() ?? acik;
    const y = {
      ...son,
      sayfalar: (son.sayfalar ?? []).filter((x) => x.ad !== sayfa),
    };
    sifirla();
    acikRef.current = y;
    editor.current = null;
    sayfaRef.current = ANA_SAYFA;
    setSayfa(ANA_SAYFA);
    sakla(y);
  };
  const siteAc = () => {
    const y = yeniDosya(K.bosAd(cev("Çınar sitesi"), adlar), {
      html: SITE.html,
      css: SITE.css,
      kod: SITE.js,
      sayfalar: SITE.sayfalar,
    });
    if (sakla(y)) ac(y);
  };
  const duzenle = () => {
    const e = editor.current;
    if (!e) return;
    const eski = e.getValue();
    const yeni = bicimle(dilRef.current, eski);
    if (yeni !== eski) e.replaceText(yeni);
  };
  const formBitir = () => {
    if (!form || !acik) return;
    const ad = form.ad.trim();
    if (!ad) return;
    const son = yazdir() ?? acik;
    if (form.is === "sayfa") {
      const yeni = sayfaAdi(ad);
      if (!yeni || sayfalar.includes(yeni)) return;
      const y = {
        ...son,
        sayfalar: [...(son.sayfalar ?? []), { ad: yeni, html: bosSayfa(yeni) }],
      };
      acikRef.current = y;
      if (sakla(y)) sayfaAc(yeni);
      setForm(null);
      return;
    }
    if (form.is === "ad") {
      sakla({
        ...son,
        ad: K.bosAd(
          ad,
          adlar.filter((x) => x !== acik.ad),
        ),
      });
      setForm(null);
      return;
    }
    const y = yeniDosya(
      K.bosAd(ad, adlar),
      form.is === "kopya"
        ? {
            kod: son.kod,
            html: son.html,
            css: son.css,
            sayfalar: son.sayfalar,
          }
        : {
            html: `<!doctype html>\n<html lang="tr">\n  <head>\n    <title>${ad.replace(/[<>&]/g, "")}</title>\n  </head>\n  <body>\n    \n  </body>\n</html>\n`,
          },
    );
    if (sakla(y)) ac(y);
  };
  const silOnayli = () => {
    if (!acik) return;
    window.clearTimeout(zaman.current);
    bekleyenDosyalar.current.delete(acik.id);
    K.sil(profil, acik.id, undefined, AILE);
    const kalan = liste.filter((x) => x.id !== acik.id);
    const sonraki = kalan[0] ?? yeniDosya("sayfa", { html: ILK.html });
    if (!kalan.length) K.sakla(profil, sonraki, undefined, AILE);
    sifirla();
    setListe(kalan.length ? kalan : [sonraki]);
    setAcik(sonraki.id);
  };
  /** Proje dosyasını başlangıç hâline, olağan dosyayı ilk örneğe döndürür. */
  const basaDon = () => {
    if (!acik || !proje) return;
    window.clearTimeout(zaman.current);
    const y = {
      ...acik,
      html: proje.baslangic.html,
      css: proje.baslangic.css,
      kod: proje.baslangic.js,
      yerel: {},
    };
    sifirla();
    sakla(y);
    acikRef.current = y;
    editor.current?.setValue(metni(y, dilRef.current, ANA_SAYFA));
  };
  const calistir = () => {
    const a = yazdir();
    if (!a) return;
    const s = sayfaOku(sayfaHtml(a, sayfaRef.current) ?? a.html);
    kosuDosyasi.current = a.id;
    setIletiler([]);
    setSekme("konsol");
    kosu.baslat({
      kod: `${s.js.trim() ? `${s.js}\n` : ""}${a.kod}`,
      html: s.govde,
      web: { govde: s.govdeNitelik, baslik: s.baslik },
      yerel: a.yerel,
    });
  };
  // Çalışan sayfada tıklanan bağlantı: tarayıcı gibi önce sayfa açılır, sonra kod orada baştan çalışır.
  const baglantiSayisi = d.satirlar.filter(
    (x) => x.tur === "uyari" && x.metin.startsWith(BAGLANTI),
  ).length;
  useLabKisayollari({ calistir });
  const calistirRef = useRef(calistir);
  calistirRef.current = calistir;
  const baglantiRef = useRef(baglantiAc);
  baglantiRef.current = baglantiAc;
  const satirRef = useRef(d.satirlar);
  satirRef.current = d.satirlar;
  useEffect(() => {
    if (!baglantiSayisi) return;
    const son = satirRef.current
      .filter((x) => x.metin.startsWith(BAGLANTI))
      .at(-1);
    const href = son?.metin.slice(BAGLANTI.length).trim() ?? "";
    const once = sayfaRef.current;
    if (baglantiRef.current(href) && sayfaRef.current !== once)
      calistirRef.current();
  }, [baglantiSayisi]);
  const yenile = () => {
    yazdir();
    kosu.temizle();
    setIletiler([]);
    setCizim((x) => x + 1);
  };
  const degisti = () => {
    setYaziliyor(true);
    window.clearTimeout(zaman.current);
    zaman.current = window.setTimeout(() => {
      yazdir();
      // CSS çalışan sayfaya hemen uygulanır; HTML ya da kod değişince eski çalışma geçersizdir.
      if (dilRef.current !== "css") kosu.temizle();
    }, 350);
  };

  const css = acik?.css ?? "";
  const html = (acik && sayfaHtml(acik, sayfa)) ?? "";
  const sayfaAdlari = sayfalar.join(" ");
  const bulgular = useMemo(() => {
    const adlari = sayfaAdlari.split(" ");
    return [
      ...htmlDenetle(html),
      ...(adlari.length > 1
        ? kirikBaglantilar(html, adlari).map((k) => ({
            dil: "html" as const,
            onem: "hata" as const,
            satir: k.satir,
            metin: k.benzer
              ? cev(
                  "“{0}” sayfası yok; dosyanın adı “{1}”. Büyük ve küçük harf farklıdır.",
                  k.href,
                  k.benzer,
                )
              : cev("“{0}” bağlantısının gittiği sayfa sitede yok.", k.href),
          }))
        : []),
      ...cssDenetle(css, tarayiciDestegi),
    ];
  }, [html, css, sayfaAdlari]);
  useEffect(() => {
    if (dil === "js") {
      const h = d.hata;
      editor.current?.setDiagnostics(
        h?.satir
          ? [{ line: h.satir, severity: "error", message: h.ileti }]
          : [],
      );
      return;
    }
    editor.current?.setDiagnostics(
      bulgular
        .filter((b) => b.dil === dil)
        .map((b) => ({
          line: b.satir,
          severity: b.onem === "hata" ? "error" : "warning",
          message: b.metin,
        })),
    );
  }, [bulgular, dil, d.hata]);
  const okunan = useMemo(() => sayfaOku(html), [html]);
  const agac = d.sayfa.length ? d.sayfa : okunan.agac;

  const olcuAl = useCallback((no: number | null) => {
    const e = no ? tutamac.current?.oge(no) : undefined;
    setOlcu(e ? olc(e) : null);
  }, []);
  const seciliRef = useRef(secili);
  seciliRef.current = secili;
  const cizildi = useCallback(
    (t: OnizlemeTutamaci) => {
      tutamac.current = t;
      olcuAl(seciliRef.current);
      if (capa.current)
        t.belge()?.getElementById(capa.current)?.scrollIntoView();
      capa.current = "";
    },
    [olcuAl],
  );
  const sec = (no: number) => {
    setSecili(no);
    olcuAl(no);
    setSekme("ogeler");
  };
  const satiraGit = (x: Dil, line: number, column = 1) => {
    const git = () => {
      editor.current?.setCursor({ line, column });
      editor.current?.revealLine(line);
      editor.current?.focus();
    };
    if (x === dil) return git();
    bekleyenGidis.current = git;
    dilSec(x);
  };
  const bekleyenGidis = useRef<(() => void) | null>(null);

  useYardimBaglami(
    () => ({
      yer: `weblab-${acikId}`,
      dil: dil === "js" ? "javascript" : "web",
      kod: () => {
        const a = acikRef.current;
        return a ? metni(a, dilRef.current, sayfaRef.current) : "";
      },
      satir: () => editor.current?.getCursor().line ?? 1,
      secim: () => editor.current?.getSelectedText() ?? "",
      hataSatiri: () => (dil === "js" ? d.hata?.satir : null),
      hata: () => (d.hata ? `${d.hata.ad}: ${d.hata.ileti}` : null),
    }),
    [acikId, d.hata, dil],
  );

  const moduller = useMemo(
    () => modullereAyir(CATALOG.filter((l) => l.course.id === "web")),
    [],
  );
  const ornekAc = async (l: LessonMeta) => {
    const ders = await l.load();
    const w = [...ders.intro, ...ders.details].find((x) => x.web)?.web;
    if (!w) return;
    const ayni = liste.find(
      (x) =>
        x.html === w.html && x.css === (w.css ?? "") && x.kod === (w.js ?? ""),
    );
    if (ayni) return ac(ayni);
    const y = yeniDosya(K.bosAd(cevAd(l.title), adlar), {
      html: w.html,
      css: w.css ?? "",
      kod: w.js ?? "",
    });
    if (sakla(y)) ac(y);
  };
  const projeAc = (id: string) => {
    const var_ = liste.find((x) => x.id === projeAdi(id));
    if (var_) return ac(var_);
    const y = projeDosyasi(id);
    if (y && sakla(y)) ac(y);
  };
  const istenen = useRef(props.proje);
  // biome-ignore lint/correctness/useExhaustiveDependencies: yalnız ekran açılırken bir kez
  useEffect(() => {
    const id = istenen.current;
    istenen.current = undefined;
    if (id) projeAc(id);
  }, []);
  const yeniSayfa = form?.is === "sayfa" ? sayfaAdi(form.ad) : null;
  if (!acik) return null;
  const calisiyor = d.durum === "calisiyor" || d.durum === "hazir";
  const hataSayisi = bulgular.length + notlar.length;
  const sekmeler: [Sekme, string][] = [
    ...(proje ? [["proje", cev("Görevler")] as [Sekme, string]] : []),
    ["konsol", cev("Konsol")],
    ["denetim", hataSayisi ? cev("Denetim ({0})", hataSayisi) : cev("Denetim")],
    ["ogeler", cev("Öğeler ve ölçüler")],
  ];
  const gorunen = sekmeler.some((s) => s[0] === sekme) ? sekme : "konsol";

  return (
    <Shell
      screen="weblab"
      trail={[cev("Web laboratuvarı"), acik.ad]}
      onEscape={() => {
        if (tam) setTam(false);
        return tam;
      }}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
      onGecis={(run) => {
        yazdir();
        void run();
      }}
      status={
        <span>
          {cev(
            "Sayfan bu bilgisayarda, uygulamadan ayrı ve kısıtlı bir alanda açılır. Dosyalarına, profiline ve internete ulaşamaz.",
          )}
        </span>
      }
    >
      <div
        className="pb-js pb-web"
        data-tam={tam || undefined}
        onKeyDownCapture={(e) => {
          if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          e.stopPropagation();
          calistir();
        }}
      >
        <aside aria-label={cev("Dosyalar ve örnekler")}>
          <h2>{cev("Sayfalarım")}</h2>
          <button
            type="button"
            className="pb-button"
            onClick={() => setForm({ is: "yeni", ad: K.bosAd("sayfa", adlar) })}
          >
            <Icon name="plus" size={15} />
            {cev("Yeni sayfa")}
          </button>
          <button type="button" className="pb-metin-dugme" onClick={siteAc}>
            {cev("Üç sayfalık örnek site aç")}
          </button>
          {form && form.is !== "sayfa" && (
            <form
              className="pb-js-ad"
              onSubmit={(e) => {
                e.preventDefault();
                formBitir();
              }}
            >
              <label htmlFor="pb-web-ad">
                {form.is === "ad" ? cev("Yeni ad") : cev("Sayfa adı")}
              </label>
              <input
                id="pb-web-ad"
                className="pb-input"
                value={form.ad}
                maxLength={50}
                // biome-ignore lint/a11y/noAutofocus: alan kullanıcının isteğiyle açılır
                autoFocus
                onFocus={(e) => e.target.select()}
                onChange={(e) => setForm({ ...form, ad: e.target.value })}
              />
              <div className="pb-js-dugmeler">
                <button
                  type="submit"
                  className="pb-button pb-button-primary"
                  disabled={!form.ad.trim()}
                >
                  {form.is === "ad" ? cev("Adı değiştir") : cev("Oluştur")}
                </button>
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => setForm(null)}
                >
                  {cev("Vazgeç")}
                </button>
              </div>
            </form>
          )}
          <ul className="pb-js-dosyalar">
            {liste.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  aria-current={x.id === acik.id}
                  onClick={() => x.id !== acik.id && ac(x)}
                >
                  {x.ad}
                </button>
                {x.id === acik.id && (
                  <div className="pb-js-islem">
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => setForm({ is: "ad", ad: x.ad })}
                    >
                      {cev("Yeniden adlandır")}
                    </button>
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() =>
                        setForm({ is: "kopya", ad: K.bosAd(x.ad, adlar) })
                      }
                    >
                      {cev("Farklı kaydet")}
                    </button>
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => setOnay("sil")}
                    >
                      {cev("Sil")}
                    </button>
                  </div>
                )}
                {x.id === acik.id && onay === "sil" && (
                  <div className="pb-notice pb-notice-warn" role="alert">
                    “{x.ad}
                    {cev("” kalıcı olarak silinsin mi?")}
                    <div className="pb-js-dugmeler">
                      <button
                        type="button"
                        className="pb-button"
                        onClick={silOnayli}
                      >
                        {cev("Dosyayı sil")}
                      </button>
                      <button
                        type="button"
                        className="pb-button"
                        onClick={() => setOnay(null)}
                      >
                        {cev("Vazgeç")}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <h2>{cev("Projeler")}</h2>
          <ul className="pb-js-dosyalar">
            {PROJELER.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => projeAc(p.id)}>
                  {cevAd(p.ad)}
                  <small>{cevAd(p.duzey)}</small>
                </button>
              </li>
            ))}
          </ul>
          <h2>{cev("Ders örnekleri")}</h2>
          <div className="pb-js-ornekler">
            {moduller.map((m) => (
              <details key={m.kod}>
                <summary>{cevAd(m.ad)}</summary>
                <ul>
                  {m.dersler.map((l) => (
                    <li key={l.id}>
                      <button
                        type="button"
                        className="pb-metin-dugme"
                        onClick={() => void ornekAc(l)}
                      >
                        {cevAd(l.title)}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </aside>
        <section className="pb-js-ana" aria-labelledby="pb-web-baslik">
          <div className="pb-js-ust">
            <h1 id="pb-web-baslik">{acik.ad}</h1>
            <small>
              {uyari
                ? cev("Kaydedilmedi")
                : yaziliyor
                  ? cev("Kaydediliyor…")
                  : cev("Kaydedildi. Yazdıkların kendiliğinden kaydedilir.")}
            </small>
            <button
              type="button"
              className="pb-button pb-button-primary"
              title={cev("Ctrl+Enter")}
              onClick={calistir}
            >
              <Icon name="play" size={15} />
              {cev("JavaScript ile çalıştır")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={!calisiyor}
              onClick={kosu.durdur}
            >
              {cev("Durdur")}
            </button>
            <button type="button" className="pb-button" onClick={yenile}>
              {cev("Sayfayı yenile")}
            </button>
            {proje && (
              <button
                type="button"
                className="pb-button"
                onClick={() => setOnay(onay === "bas" ? null : "bas")}
              >
                {cev("Başlangıca dön")}
              </button>
            )}
          </div>
          <div
            ref={iki}
            className="pb-web-iki"
            data-yan={yanYana || undefined}
            style={
              yanYana
                ? { gridTemplateColumns: `minmax(0, 1fr) 8px ${sag}px` }
                : undefined
            }
          >
            <div className="pb-web-sol">
              {uyari && (
                <p className="pb-notice pb-notice-warn" role="alert">
                  {uyari}
                </p>
              )}
              {onay === "bas" && (
                <div className="pb-notice pb-notice-warn" role="alert">
                  {cev(
                    "Üç sekmedeki yazdıkların silinir, proje başlangıç hâline döner. Emin misin?",
                  )}
                  <div className="pb-js-dugmeler">
                    <button
                      type="button"
                      className="pb-button"
                      onClick={basaDon}
                    >
                      {cev("Başlangıca dön")}
                    </button>
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => setOnay(null)}
                    >
                      {cev("Vazgeç")}
                    </button>
                  </div>
                </div>
              )}
              <div className="pb-js-sekme">
                {DILLER.map(([k, ad]) => (
                  <button
                    key={k}
                    type="button"
                    className="pb-button"
                    aria-pressed={dil === k}
                    onClick={() => dilSec(k)}
                  >
                    {ad}
                  </button>
                ))}
                <span className="pb-web-arac">
                  <button
                    type="button"
                    className="pb-button"
                    title={cev("Ctrl+Z")}
                    onClick={() => editor.current?.undo()}
                  >
                    {cev("Geri al")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    title={cev("Ctrl+Y")}
                    onClick={() => editor.current?.redo()}
                  >
                    {cev("Yinele")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    title={cev("Ctrl+F")}
                    onClick={() => editor.current?.openSearch()}
                  >
                    {cev("Bul")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    title={cev(
                      "Girintileri düzeltir. Kodun ne yaptığı değişmez; geri alabilirsin.",
                    )}
                    onClick={duzenle}
                  >
                    {cev("Biçimlendir")}
                  </button>
                </span>
              </div>
              {dil === "html" && (
                <div className="pb-web-sayfalar">
                  <ul aria-label={cev("Sitenin sayfaları")}>
                    {sayfalar.map((ad) => (
                      <li key={ad}>
                        <button
                          type="button"
                          aria-current={ad === sayfa ? "page" : undefined}
                          onClick={() => sayfaAc(ad)}
                        >
                          {ad}
                        </button>
                      </li>
                    ))}
                  </ul>
                  {!proje && sayfalar.length <= EK_SAYFA_EN_COK && (
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => setForm({ is: "sayfa", ad: "" })}
                    >
                      {cev("Sayfa ekle")}
                    </button>
                  )}
                  {sayfa !== ANA_SAYFA && (
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => setOnay(onay === "sayfa" ? null : "sayfa")}
                    >
                      {cev("Bu sayfayı sil")}
                    </button>
                  )}
                </div>
              )}
              {dil === "html" && form?.is === "sayfa" && (
                <form
                  className="pb-js-ad"
                  onSubmit={(e) => {
                    e.preventDefault();
                    formBitir();
                  }}
                >
                  <label htmlFor="pb-web-sayfa-ad">
                    {cev("Yeni sayfanın adı")}
                  </label>
                  <input
                    id="pb-web-sayfa-ad"
                    className="pb-input"
                    value={form.ad}
                    maxLength={50}
                    placeholder="etkinlikler"
                    aria-describedby="pb-web-sayfa-not"
                    // biome-ignore lint/a11y/noAutofocus: alan kullanıcının isteğiyle açılır
                    autoFocus
                    onChange={(e) => setForm({ ...form, ad: e.target.value })}
                  />
                  <small id="pb-web-sayfa-not">
                    {!form.ad.trim()
                      ? cev(
                          "Dosya adında boşluk ve Türkçe harf kullanılmaz; gerekirse çevrilir.",
                        )
                      : !yeniSayfa
                        ? cev(
                            "Bu addan dosya adı çıkmıyor; harf ya da sayı yaz.",
                          )
                        : sayfalar.includes(yeniSayfa)
                          ? cev("{0} zaten var.", yeniSayfa)
                          : cev("Dosya adı: {0}", yeniSayfa)}
                  </small>
                  <div className="pb-js-dugmeler">
                    <button
                      type="submit"
                      className="pb-button pb-button-primary"
                      disabled={!yeniSayfa || sayfalar.includes(yeniSayfa)}
                    >
                      {cev("Oluştur")}
                    </button>
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => setForm(null)}
                    >
                      {cev("Vazgeç")}
                    </button>
                  </div>
                </form>
              )}
              {onay === "sayfa" && sayfa !== ANA_SAYFA && (
                <div className="pb-notice pb-notice-warn" role="alert">
                  {cev("{0} kalıcı olarak silinsin mi?", sayfa)}
                  <div className="pb-js-dugmeler">
                    <button
                      type="button"
                      className="pb-button"
                      onClick={sayfaSil}
                    >
                      {cev("Sayfayı sil")}
                    </button>
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => setOnay(null)}
                    >
                      {cev("Vazgeç")}
                    </button>
                  </div>
                </div>
              )}
              <div className="pb-js-editor">
                {module && !editorHatasi ? (
                  <EditorHost
                    // Her sekmenin geri alma geçmişi ayrıdır; Ctrl+Z bir dilin kodunu ötekine taşımaz.
                    key={`${acik.id}-${dil}-${dil === "html" ? sayfa : ""}`}
                    module={module}
                    generation={0}
                    initialOptions={secenekler}
                    events={{ onChange: degisti }}
                    onReady={(e) => {
                      editor.current = e;
                      bekleyenGidis.current?.();
                      bekleyenGidis.current = null;
                    }}
                    onDisposed={() => undefined}
                    onError={(m) =>
                      setEditorHatasi(cev("Editör açılamadı: {0}", m))
                    }
                  />
                ) : (
                  <div className="pb-editor-loading" role="status">
                    {editorHatasi ?? cev("Editör yükleniyor…")}
                  </div>
                )}
              </div>
            </div>
            {yanYana && (
              <Splitter
                orientation="vertical"
                label={cev("Önizleme genişliği")}
                controls="pb-web-sag"
                value={sag}
                min={sagEnAz}
                max={sagEnCok}
                panelSide="after"
                onChange={(v) =>
                  setSagBoy(Math.min(Math.max(v, sagEnAz), sagEnCok))
                }
              />
            )}
            <div className="pb-web-sag" id="pb-web-sag">
              <div className="pb-web-cihaz">
                <label>
                  <span>{cev("Genişlik")}</span>
                  <select
                    className="pb-input"
                    value={cihaz}
                    onChange={(e) => setCihaz(e.target.value as Cihaz)}
                  >
                    {CIHAZLAR.map(([k, ad]) => (
                      <option key={k} value={k}>
                        {ad}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="pb-button"
                  aria-pressed={secmek}
                  onClick={() => setSecmek(!secmek)}
                >
                  {cev("Sayfadan öğe seç")}
                </button>
                <button
                  type="button"
                  className="pb-button"
                  aria-pressed={tam}
                  onClick={() => setTam(!tam)}
                >
                  {tam ? cev("Editöre dön") : cev("Önizlemeyi büyüt")}
                </button>
              </div>
              <Onizleme
                key={`${acik.id}-${cizim}-${sayfa}`}
                html={html}
                css={css}
                cihaz={cihaz}
                yukseklik="doldur"
                program={
                  d.sayfa.length ? { sayfa: d.sayfa, gonder: kosu.olay } : null
                }
                isaret={ustunde ?? (gorunen === "ogeler" ? secili : null)}
                onSec={secmek ? sec : null}
                onNot={setNotlar}
                onIleti={(m) => {
                  setIletiler((l) => [...l.slice(-19), m]);
                  setSekme("konsol");
                }}
                onCizildi={cizildi}
                onBaglanti={baglantiAc}
                onEsc={() => setTam(false)}
              />
              <div className="pb-js-sekme">
                {sekmeler.map(([k, ad]) => (
                  <button
                    key={k}
                    type="button"
                    className="pb-button"
                    aria-pressed={gorunen === k}
                    onClick={() => setSekme(k)}
                  >
                    {ad}
                  </button>
                ))}
              </div>
              <div className="pb-js-panel">
                {gorunen === "proje" && proje && (
                  <ProjePaneli
                    key={proje.id}
                    proje={proje}
                    kaynak={() => {
                      const a = yazdir() ?? acik;
                      return { html: a.html, css: a.css ?? "", js: a.kod };
                    }}
                    onDers={(id) => {
                      yazdir();
                      props.onDers(id);
                    }}
                  />
                )}
                {gorunen === "konsol" && (
                  <>
                    {iletiler.map((m, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: iletiler yalnız sona eklenir
                      <p key={i} className="pb-js-durum" role="status">
                        {m}
                      </p>
                    ))}
                    {d.durum === "yok" ? (
                      <p className="pb-js-durum">
                        {acik.kod.trim()
                          ? cev(
                              "HTML ve CSS yazdıkça önizlemede görünür. JavaScript, “JavaScript ile çalıştır” düğmesiyle başlar.",
                            )
                          : cev(
                              "HTML ve CSS yazdıkça önizlemede görünür. JavaScript yazarsan çıktısı burada olur.",
                            )}
                      </p>
                    ) : (
                      <Konsol
                        kosu={kosu}
                        onSatir={(s, c) => satiraGit("js", s, c)}
                        onDers={(id) => {
                          yazdir();
                          props.onDers(id);
                        }}
                      />
                    )}
                  </>
                )}
                {gorunen === "denetim" &&
                  (hataSayisi ? (
                    <ul className="pb-web-bulgu">
                      {bulgular.map((b, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: liste her denetimde yeniden kurulur
                        <li key={i} data-onem={b.onem}>
                          <strong>
                            {b.onem === "hata" ? cev("Hata") : cev("Öneri")}
                          </strong>{" "}
                          {b.metin}{" "}
                          <button
                            type="button"
                            className="pb-metin-dugme"
                            onClick={() => satiraGit(b.dil, b.satir)}
                          >
                            {cev(
                              "{0}, {1}. satır",
                              b.dil.toUpperCase(),
                              b.satir,
                            )}
                          </button>
                          <BulguAciklamasi
                            dil={b.dil}
                            metin={b.metin}
                            onDers={(id) => {
                              yazdir();
                              props.onDers(id);
                            }}
                          />
                        </li>
                      ))}
                      {notlar.map((n) => (
                        <li key={n.metin} data-onem="uyari">
                          <strong>{cev("Önizleme")}</strong> {n.metin}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="pb-js-durum" role="status">
                      {cev(
                        "Yazım sorunu bulunmadı. Denetim; açık kalan etiketleri, bilinmeyen CSS özelliklerini, geçersiz değerleri ve eksik etiket ile alt metinleri arar.",
                      )}
                    </p>
                  ))}
                {gorunen === "ogeler" && (
                  <>
                    {olcu ? (
                      <KutuModeli o={olcu} />
                    ) : (
                      <p className="pb-js-durum">
                        {cev(
                          "Ağaçtan bir öğe seç: önizlemedeki yeri işaretlenir, kutu ölçüleri burada görünür.",
                        )}
                      </p>
                    )}
                    <OgeAgaci
                      agac={agac}
                      secili={secili}
                      onSec={sec}
                      onUstunde={setUstunde}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
          <details>
            <summary>{cev("Bu laboratuvar neleri destekler?")}</summary>
            <p>
              {cev(
                "HTML ve CSS tarayıcının kendisiyle çizilir; medya sorguları seçtiğin genişliğe göre çalışır. JavaScript ayrı bir motorda, küçük bir sayfa modeliyle çalışır: öğe seçme, olaylar, form ve localStorage vardır; öğe ölçüleri, ses, video ve gerçek internet yoktur. SVG çizimleri ve canvas üzerindeki temel çizimler gösterilir. Bağlantılar yalnız bu sitenin kendi sayfalarını açar.",
              )}
            </p>
            <NeGercek />
            <p>
              {cev("Hazır resimler:")}{" "}
              {Object.keys(RESIMLER).map((r, i) => (
                <span key={r}>
                  {i > 0 && ", "}
                  <code>{r}</code>
                </span>
              ))}
            </p>
          </details>
        </section>
      </div>
    </Shell>
  );
}
