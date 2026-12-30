import { useEffect, useRef, useState } from "react";
import { cev } from "../dil/index.ts";
import {
  readSession,
  removeSession,
  type View,
  writeSession,
  writeView,
} from "../session.ts";

/**
 * Uygulama içi gezinme geçmişi (0.8.12, K52). Geri ve ileri düğmeleri, mouse yan tuşları ve
 * Alt+ok kısayolları bu tek geçmişi kullanır. Oturum deposunda durur: sayfa yenilense de sürer,
 * uygulama kapanınca ya da profil değişince silinir.
 */
export interface Durum {
  /** Kaydırılmış alanlar: [seçici, sıra, konum]. */
  kaydirma: [string, number, number][];
  /** Açılıp kapanan bölümler: [başlık, açık mı]. */
  bolumler: [string, boolean][];
  /** Ekranın kendi seçimleri (arama, süzgeç, açık not…). */
  ekran: Record<string, unknown>;
}
export interface Girdi {
  view: View;
  ad?: string;
  durum?: Durum;
}
export interface Gecmis {
  girdiler: Girdi[];
  konum: number;
}
/** yeni: ileri geçmişi siler. yerine: adım eklemez. yukari: önceki sayfaysa oraya döner. */
export type Kip = "yeni" | "yerine" | "yukari";

const ANAHTAR = "praxbyte.gezinme";
const EN_COK = 50;

/**
 * Aynı sayfa sayılan görünümler: editör seçimi ve sekme değişimi ayrı sayfa değildir. Bir eğitimin
 * merkezi ve oradan açılan bölümler (0.9.0) kendi sayfasıdır.
 */
export function sayfa(v: View): string {
  if (v.screen === "lessons") {
    if (v.lesson || !v.egitim) return `lessons:${v.lesson ?? ""}`;
    return v.bolum && v.bolum !== "dersler"
      ? `lessons/${v.egitim}:${v.bolum}`
      : `lessons/${v.egitim}`;
  }
  if (v.screen === "project") return `project:${v.projectId}`;
  return v.screen;
}

export function ekle(g: Gecmis, view: View, kip: Kip = "yeni"): Gecmis {
  const simdi = g.girdiler[g.konum];
  const onceki = g.girdiler[g.konum - 1];
  const degistir = (girdi: Girdi) => ({
    ...g,
    girdiler: g.girdiler.map((x, i) => (i === g.konum ? girdi : x)),
  });
  if (!simdi) return { girdiler: [{ view }], konum: 0 };
  if (sayfa(simdi.view) === sayfa(view)) return degistir({ ...simdi, view });
  if (kip === "yerine") return degistir({ view });
  if (kip === "yukari" && onceki && sayfa(onceki.view) === sayfa(view))
    return { ...g, konum: g.konum - 1 };
  const girdiler = [...g.girdiler.slice(0, g.konum + 1), { view }].slice(
    -EN_COK,
  );
  return { girdiler, konum: girdiler.length - 1 };
}

const oku = (): Gecmis => {
  const g = readSession<Gecmis>(ANAHTAR);
  return Array.isArray(g?.girdiler) && g.girdiler[g.konum]
    ? g
    : { girdiler: [], konum: 0 };
};
const yaz = (g: Gecmis) => writeSession(ANAHTAR, g);

const saglayicilar = new Map<string, () => unknown>();
let siradaki: Kip = "yeni";
let geriYuklenecek = true;

const secici = (e: Element) =>
  [...e.classList].map((c) => `.${CSS.escape(c)}`).join("");

/** Ayrılırken ekranın görünümü saklanır. Editörler kendi konumunu taslakla birlikte saklar. */
function yakala(): Durum {
  const kaydirma: Durum["kaydirma"] = [];
  const bolumler: Durum["bolumler"] = [];
  for (const e of document.querySelectorAll(".pb-content *")) {
    if (e.closest(".cm-editor, .monaco-editor, dialog")) continue;
    if (e.scrollTop > 0 && e.classList.length > 0) {
      const s = secici(e);
      kaydirma.push([
        s,
        [...document.querySelectorAll(s)].indexOf(e),
        e.scrollTop,
      ]);
    }
    if (e instanceof HTMLDetailsElement && !e.closest(".pb-sozluk"))
      bolumler.push([e.querySelector("summary")?.textContent ?? "", e.open]);
  }
  return {
    kaydirma,
    bolumler,
    ekran: Object.fromEntries([...saglayicilar].map(([k, f]) => [k, f()])),
  };
}

/** Ekrandan ayrılmadan önce çağrılır. */
function sakla(g: Gecmis): Gecmis {
  return {
    ...g,
    girdiler: g.girdiler.map((x, i) =>
      i === g.konum ? { ...x, durum: yakala() } : x,
    ),
  };
}

/** Yeni görünümü kaydeder; bütün ekran geçişleri buradan geçer. */
export function kaydet(view: View) {
  const g = oku();
  const simdi = g.girdiler[g.konum];
  const ayni = simdi && sayfa(simdi.view) === sayfa(view);
  // Geri dönülünce ders, kayıtlı bölümüne değil bırakıldığı konuma açılır.
  const { devam: _, ...kalan } = view as View & { devam?: boolean };
  yaz(ekle(ayni ? g : sakla(g), kalan as View, siradaki));
  siradaki = "yeni";
  if (!ayni) geriYuklenecek = true;
  writeView(view);
}

/** Sonraki geçişin geçmişe nasıl işleneceği (Esc ve "Derse dön" gibi üst düzeye dönüşler). */
export function sonrakiGecis(kip: Kip) {
  siradaki = kip;
}

/** Açılışta ilk sayfayı geçmişe yazar; sayfa yenilendiyse var olan geçmiş sürer. */
export function gecmisiBaslat(view: View) {
  const g = oku();
  const simdi = g.girdiler[g.konum];
  if (!simdi || sayfa(simdi.view) !== sayfa(view)) yaz(ekle(g, view));
}

/** Komşu sayfanın adı; o yönde sayfa yoksa null. */
export function komsu(yon: -1 | 1): string | null {
  const g = oku();
  const x = g.girdiler[g.konum + yon];
  return x ? (x.ad ?? cev("önceki sayfa")) : null;
}

/** Eğitim merkezinin geçmişte en son açık bırakılan sekmesi; ders açıkken üst sayfaya dönüşte kullanılır. */
export function sonSekme(g: Gecmis, egitim: string) {
  const x = g.girdiler
    .slice(0, g.konum + 1)
    .filter((y) => sayfa(y.view) === `lessons/${egitim}`)
    .at(-1);
  return x?.view.screen === "lessons" ? x.view.sekme : undefined;
}
export const merkezSekmesi = (egitim: string) => sonSekme(oku(), egitim);

export function adlandir(ad: string) {
  const g = oku();
  const x = g.girdiler[g.konum];
  if (x && x.ad !== ad) {
    x.ad = ad;
    yaz(g);
  }
}

/** Bir adım geri ya da ileri gider; açılacak görünümü döndürür. */
export function tasi(yon: -1 | 1): View | null {
  const g = oku();
  const hedef = g.girdiler[g.konum + yon];
  if (!hedef) return null;
  yaz({ ...sakla(g), konum: g.konum + yon });
  siradaki = "yeni";
  geriYuklenecek = true;
  return hedef.view;
}

export const gecmisiSil = () => removeSession(ANAHTAR);

const kayitli = () => {
  const g = oku();
  return g.girdiler[g.konum]?.durum;
};

/**
 * Ekranın ayrılırken saklanacak değerini bildirir; geri ya da ileri gelindiyse son ayrılıştaki
 * değeri, yeni açılışta undefined döndürür.
 */
export function useEkranKaydi<T>(ad: string, deger: T): T | undefined {
  const [onceki] = useState(() => kayitli()?.ekran[ad] as T | undefined);
  const son = useRef(deger);
  son.current = deger;
  useEffect(() => {
    const f = () => son.current;
    saglayicilar.set(ad, f);
    return () => {
      if (saglayicilar.get(ad) === f) saglayicilar.delete(ad);
    };
  }, [ad]);
  return onceki;
}

/** useState gibidir; geri ya da ileri gidilince ekranın bıraktığı değerle başlar. */
export function useGecmisState<T>(ad: string, baslangic: T | (() => T)) {
  const durum = useState<T>(() => {
    const e = kayitli()?.ekran;
    if (e && ad in e) return e[ad] as T;
    return baslangic instanceof Function ? baslangic() : baslangic;
  });
  useEkranKaydi(ad, durum[0]);
  return durum;
}

/** Yerini tutan `data-yukleniyor` işareti duran, yani henüz çizilmemiş bir bölüm var mı? */
const eksikBolum = () => document.querySelector("[data-yukleniyor]") !== null;

/** Konum vermek için eksik bölüm en çok 2 sn beklenir; bölüm daha geç gelirse konum yeniden verilir. */
const ILK_BEKLEYIS = 40;
/** Geç gelen bölüm en çok 15 sn izlenir. */
const SON_TUR = 300;

/** Öğrenci kendisi kaydırır, tıklar ya da tuşa basarsa `dur` çağrılır; dönen işlev dinlemeyi bitirir. */
function dokununca(dur: () => void): () => void {
  const olaylar = ["wheel", "pointerdown", "keydown"] as const;
  for (const o of olaylar) window.addEventListener(o, dur, true);
  return () => {
    for (const o of olaylar) window.removeEventListener(o, dur, true);
  };
}

/** Kaydırma konumunu, geç yüklenen bölümler yerine oturunca verir. */
export function kaydirmaVer(kap: () => HTMLElement | null, y: number) {
  let tur = 0;
  let zaman = 0;
  const birak = dokununca(() => dur());
  const dur = () => {
    window.clearTimeout(zaman);
    birak();
  };
  const dene = () => {
    const eksik = eksikBolum();
    const e = kap();
    if (e && (!eksik || tur >= ILK_BEKLEYIS)) e.scrollTop = y;
    tur += 1;
    if (eksik && tur < SON_TUR) zaman = window.setTimeout(dene, 50);
    else dur();
  };
  dene();
}

/**
 * Açılır bölümleri ve kaydırmayı geri yükler. İçerik sonradan geldiği için kısa süre yeniden
 * dener; öğrenci kendisi kaydırır ya da tıklarsa durur. Durdurma işlevi döner.
 */
export function gorunumuGeriYukle(): (() => void) | undefined {
  if (!geriYuklenecek) return;
  geriYuklenecek = false;
  const d = kayitli();
  if (!d) return;
  let kalan = d.kaydirma;
  let bolumler = d.bolumler;
  let tur = 0;
  let zaman = 0;
  const birak = dokununca(() => dur());
  const dur = () => {
    window.clearTimeout(zaman);
    birak();
  };
  const dene = () => {
    const eksik = eksikBolum();
    const acilir = [
      ...document.querySelectorAll<HTMLDetailsElement>(".pb-content details"),
    ].filter((e) => !e.closest(".pb-sozluk"));
    bolumler = bolumler.filter(([ad, acik]) => {
      const i = acilir.findIndex(
        (x) => x.querySelector("summary")?.textContent === ad,
      );
      const [e] = i < 0 ? [] : acilir.splice(i, 1);
      if (e) e.open = acik;
      return !e;
    });
    // Eksik bölüm gelince konum onun boyu kadar kayar; bu yüzden bölüm gelene kadar yeniden verilir.
    if (!eksik || tur >= ILK_BEKLEYIS)
      kalan = kalan.filter(([s, sira, y]) => {
        const e = document.querySelectorAll(s)[sira];
        if (!e || e.scrollHeight - e.clientHeight < y - 1) return true;
        e.scrollTop = y;
        return eksik || Math.abs(e.scrollTop - y) > 1;
      });
    tur += 1;
    if ((kalan.length || bolumler.length) && tur < (eksik ? SON_TUR : 60))
      zaman = window.setTimeout(dene, 50);
    else dur();
  };
  dene();
  return dur;
}
