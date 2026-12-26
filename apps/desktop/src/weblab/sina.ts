/**
 * Web görevlerinin ve ders örneklerinin denetimi (0.9.5). Sayfa, önizlemeyle aynı kısıtlı çerçevede, istenen
 * genişlikte çizilir; ölçü ve renkleri tarayıcı hesaplar. JavaScript gerekiyorsa ayrı motorda çalışır.
 */
import { kosuBaslat } from "../jslab/motor/calistir.ts";
import type { JsOlayi, SayfaDugumu } from "../jslab/motor/motor.ts";
import { ORNEK_SUNUCU } from "../jslab/sunucu.ts";
import { Cizici, cssTemizle, sayfaOku, stilUygula } from "./belge.ts";

export interface Kaynak {
  html: string;
  css: string;
  js: string;
}
/** Denetimin sayfaya sorduğu sorular. */
export interface Denek {
  belge: Document;
  say: (secici: string) => number;
  metin: (secici: string) => string;
  /** Tarayıcının hesapladığı değer. */
  stil: (secici: string, ozellik: string) => string;
  /** Kenarlık dahil kutu; sayfaya göre yer. */
  kutu: (secici: string) => { x: number; y: number; g: number; h: number };
  /** Seçiciye uyan bütün öğelerin kutuları. */
  kutular: (secici: string) => { x: number; y: number; g: number; h: number }[];
  /** Konsola yazılanlar. */
  konsol: string[];
}
export interface Adim {
  /** "tikla #ekle", "yaz #ad=Ada", "sec #sehir=izmir" */
  olaylar?: string[];
  genislik?: number;
}

const dikdortgen = (e: Element) => {
  const r = e.getBoundingClientRect();
  return { x: r.x, y: r.y, g: r.width, h: r.height };
};
export function denekYap(belge: Document, konsol: string[] = []): Denek {
  const w = belge.defaultView as Window;
  const bir = (s: string) => {
    const e = belge.querySelector(s);
    if (!e) throw new Error(`"${s}" seçicisine uyan öğe yok.`);
    return e;
  };
  return {
    belge,
    konsol,
    say: (s) => belge.querySelectorAll(s).length,
    metin: (s) => (bir(s).textContent ?? "").replace(/\s+/g, " ").trim(),
    stil: (s, o) => w.getComputedStyle(bir(s)).getPropertyValue(o),
    kutu: (s) => dikdortgen(bir(s)),
    kutular: (s) => [...belge.querySelectorAll(s)].map(dikdortgen),
  };
}

/** Verilen genişlikte görünmeyen bir çerçeve açar; iş bitince kaldırır. */
export async function cercevede<T>(
  genislik: number,
  is: (belge: Document) => T | Promise<T>,
): Promise<T> {
  const f = document.createElement("iframe");
  f.setAttribute("sandbox", "allow-same-origin");
  f.setAttribute("aria-hidden", "true");
  f.tabIndex = -1;
  f.style.cssText = `position:fixed;left:-10000px;top:0;width:${genislik}px;height:800px;border:0;visibility:hidden`;
  f.srcdoc =
    '<!doctype html><html lang="tr"><head><meta charset="utf-8"></head><body></body></html>';
  const acildi = new Promise((r) => {
    f.onload = r;
  });
  document.body.append(f);
  try {
    await acildi;
    // Çerçeve ilk yerleşime kadar 0 piksel sayılır; vw ve @media o anda yanlış hesaplanır. Okuma yerleşimi zorlar.
    void f.offsetWidth;
    void f.contentDocument?.documentElement.offsetWidth;
    return await is(f.contentDocument as Document);
  } finally {
    f.remove();
  }
}

function yaz(
  belge: Document,
  css: string,
  agac: SayfaDugumu[],
  canli: boolean,
) {
  stilUygula(
    belge,
    cssTemizle(css, () => undefined),
  );
  const c = new Cizici(belge);
  c.ciz(agac, canli);
  return c;
}

const OLAY = /^(tikla|yaz|sec|tus) ([^=]+)(?:=([\s\S]*))?$/;
/** Programı çalıştırır, olayları sırayla uygular ve son sayfayı verir. */
function programSonu(
  k: Kaynak,
  olaylar: string[],
  belge: Document,
): Promise<{ konsol: string[]; hata: string | null }> {
  const s = sayfaOku(k.html);
  const css = `${s.css}\n${k.css}`;
  return new Promise((tamam) => {
    const konsol: string[] = [];
    const kalan = [...olaylar];
    let sayfa: SayfaDugumu[] = [];
    let bekle: ReturnType<typeof setTimeout> | undefined;
    const bitir = (hata: string | null) => {
      clearTimeout(bekle);
      clearTimeout(sinir);
      yaz(belge, css, sayfa.length ? sayfa : s.agac, true);
      kosu.durdur();
      tamam({ konsol, hata });
    };
    const sonraki = () => {
      const o = kalan.shift();
      if (!o) return bitir(null);
      const m = OLAY.exec(o);
      const c = yaz(belge, css, sayfa, true);
      const e = m && belge.querySelector((m[2] as string).trim());
      if (!m || !e) return bitir(`"${o}" yapılamadı: öğe bulunamadı.`);
      const no = c.no(e);
      const olay: JsOlayi =
        m[1] === "tikla"
          ? { no, tur: "tikla" }
          : m[1] === "tus"
            ? { no, tur: "tus", tus: m[3] ?? "" }
            : {
                no,
                tur: m[1] === "yaz" ? "yaz" : "degisti",
                deger: m[3] ?? "",
              };
      kosu.olay(olay);
    };
    const kosu = kosuBaslat(
      {
        kod: `${s.js}\n${k.js}`,
        html: s.govde,
        web: { govde: s.govdeNitelik, baslik: s.baslik },
        sunucu: ORNEK_SUNUCU,
      },
      (i) => {
        clearTimeout(bekle);
        if (i.t === "satir") konsol.push(...i.satirlar.map((x) => x.metin));
        else if (i.t === "sayfa") sayfa = i.sayfa;
        else if (i.t === "son")
          bitir(i.hata ? `${i.hata.ad}: ${i.hata.ileti}` : null);
        else if (i.t === "acilmadi") bitir(i.neden);
        else if (i.t === "bos") bekle = setTimeout(sonraki, 0);
        // Duraklamayan zamanlayıcısı olan sayfada (saat gibi) olaylar beklemeden sürer.
        else if (i.t === "bekliyor") bekle = setTimeout(sonraki, 700);
      },
    );
    const sinir = setTimeout(() => bitir("Program çok uzun sürdü."), 12_000);
  });
}

/** Kaynağı çizer ve denetimi çalıştırır. Denetim hata verirse koşul sağlanmamış sayılır. */
export async function sina<T>(
  k: Kaynak,
  a: Adim,
  is: (d: Denek) => T,
): Promise<{ sonuc: T | null; hata: string | null }> {
  return cercevede(a.genislik ?? 900, async (belge) => {
    let konsol: string[] = [];
    if (k.js.trim() || a.olaylar) {
      const r = await programSonu(k, a.olaylar ?? [], belge);
      konsol = r.konsol;
      if (r.hata) return { sonuc: null, hata: r.hata };
    } else {
      const s = sayfaOku(k.html);
      yaz(belge, `${s.css}\n${k.css}`, s.agac, false);
    }
    try {
      return { sonuc: is(denekYap(belge, konsol)), hata: null };
    } catch (x) {
      return { sonuc: null, hata: x instanceof Error ? x.message : String(x) };
    }
  });
}
