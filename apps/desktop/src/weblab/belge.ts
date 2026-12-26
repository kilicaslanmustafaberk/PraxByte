/**
 * Web önizlemesinin belgesi (0.9.5).
 *
 * Koruma katmanları:
 * 1. Önizleme, betik çalıştırma izni olmayan `sandbox` çerçevesidir. Öğrencinin HTML'sindeki betikler ve
 *    `onclick` gibi nitelikler çalışmaz; form göndermek, pencere açmak ve üst sayfayı değiştirmek kapalıdır.
 * 2. Çerçeve uygulamanın güvenlik kuralını (CSP) devralır: dışarıdan resim, yazı tipi ve CSS yüklenmez,
 *    çerçeve başka adrese gidemez. Kural bu ekran için gevşetilmez.
 * 3. Sayfa yalnız buradaki etiket ve nitelik listesiyle, öğe öğe kurulur. Dışarı giden adresler hiç yazılmaz.
 * Öğrencinin JavaScript kodu bu belgede değil, ayrı motorda çalışır (jslab/motor); buraya yalnız sayfanın
 * son hâli gelir.
 */
import type { CizimKomutu, SayfaDugumu } from "../jslab/motor/motor.ts";
import { resimAdresi } from "./resimler.ts";

export type Oge = Exclude<SayfaDugumu, string>;
export interface Not {
  tur: "uyari" | "bilgi";
  metin: string;
}

const ETIKET = new Set(
  "a abbr address article aside audio b bdi bdo blockquote body br button canvas caption center cite code col colgroup data datalist dd del details dfn dialog div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr i img input ins kbd label legend li main map mark menu meter nav ol optgroup option output p picture pre progress q rp rt ruby s samp search section select small source span strike strong sub summary sup table tbody td textarea tfoot th thead time tr tt u ul var video wbr".split(
    " ",
  ),
);
/** İçeriğiyle birlikte atlanan etiketler. */
const ATLA = new Set(
  "script style link meta title base iframe frame frameset object embed applet noscript template param track".split(
    " ",
  ),
);
const NITELIK = new Set(
  "class id title lang dir type placeholder for name value min max step minlength maxlength pattern required disabled readonly checked selected multiple hidden role tabindex alt width height colspan rowspan scope headers rows cols autocomplete open start reversed datetime inputmode novalidate label list span low high optimum size wrap align controls muted loop loading sizes media".split(
    " ",
  ),
);
/** Satır içi SVG: yalnız çizim öğeleri. Betik, dış başvuru ve gömülü sayfa taşıyabilenler listede yoktur. */
const SVG_YER = "http://www.w3.org/2000/svg";
const SVG_ETIKET = new Set(
  "svg g path rect circle ellipse line polyline polygon text tspan title desc".split(
    " ",
  ),
);
const SVG_NITELIK = new Map(
  "viewBox preserveAspectRatio width height x y x1 y1 x2 y2 cx cy r rx ry d points dx dy fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-opacity opacity transform text-anchor dominant-baseline font-size font-weight font-family"
    .split(" ")
    .map((a) => [a.toLowerCase(), a]),
);
/** `srcset` içindeki adreslerden yalnız örnek resimleri bırakır. */
const srcsetCevir = (v: string) =>
  v
    .split(",")
    .flatMap((x) => {
      const [adres = "", ...ek] = x.trim().split(/\s+/);
      const r = resimAdresi(adres);
      // Adres boşluğa kadar okunur; içindeki virgül listeyi bölmez ve data: adresinde zorunludur.
      return r ? [[r, ...ek].join(" ")] : [];
    })
    .join(", ");
/** Çizim alanının izin verilen komutları (jslab/motor/konuk.ts ile aynı liste). */
const CIZIM_KOMUTU = new Set(
  "fillRect strokeRect clearRect beginPath closePath moveTo lineTo arc rect fill stroke fillText strokeText save restore translate rotate scale".split(
    " ",
  ),
);
const CIZIM_OZELLIGI = new Set(
  "fillStyle strokeStyle lineWidth font textAlign textBaseline lineCap lineJoin globalAlpha".split(
    " ",
  ),
);
function cizimYap(c: HTMLCanvasElement, komutlar: CizimKomutu[]) {
  // Genişliği yeniden yazmak alanı ve kalem ayarlarını sıfırlar.
  const genislik = c.width;
  c.width = genislik;
  const x = c.getContext("2d") as unknown as Record<string, unknown> | null;
  if (!x) return;
  for (const [ad, ...d] of komutlar) {
    if (ad === "=" && CIZIM_OZELLIGI.has(String(d[0]))) x[String(d[0])] = d[1];
    else if (CIZIM_KOMUTU.has(ad))
      (x[ad] as (...a: unknown[]) => void).apply(x, d);
  }
}
/**
 * Betik izni olmayan çerçevede tarayıcı canvas öğesini yüzey olarak değil, sıradan satır içi öğe olarak gösterir.
 * Boyutu aşağıdaki taban kuralıyla, çizimi arka plan resmiyle verilir; öğrencinin `canvas` kuralları yine geçerlidir.
 */
const TABAN =
  ":where(canvas){display:inline-block;width:var(--pb-tuval-g);aspect-ratio:var(--pb-tuval-oran)}";
function tuvalGoster(c: HTMLCanvasElement, cizili: boolean) {
  c.style.setProperty("--pb-tuval-g", `${c.width}px`);
  c.style.setProperty("--pb-tuval-oran", `${c.width} / ${c.height}`);
  if (!cizili || !c.width || !c.height) return;
  c.style.setProperty(
    "background-image",
    `url("${c.toDataURL()}")`,
    "important",
  );
  c.style.setProperty("background-size", "100% 100%", "important");
  c.style.setProperty("background-origin", "content-box", "important");
  c.style.setProperty("background-repeat", "no-repeat", "important");
}

/** CSS'den dışarı giden adresleri çıkarır; kalanı aynen tarayıcıya verilir. */
export function cssTemizle(css: string, not: (n: Not) => unknown): string {
  return (
    css
      // Bağlantı adresi önizlemede "#" olur; [href$=".pdf"] gibi seçiciler yazılan adresi buradan okur.
      .replace(/\[\s*href(?=\s*[\]^$*~|=])/gi, "[data-pb-href")
      .replace(/@import\b[^;]*;?/gi, () => {
        not({
          tur: "uyari",
          metin:
            "@import atlandı: önizleme dışarıdan CSS yüklemez. Bütün kurallarını CSS sekmesine yaz.",
        });
        return "";
      })
      .replace(
        /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"']*))\s*\)/gi,
        (_t, a?: string, b?: string, c?: string) => {
          const adres = a ?? b ?? c ?? "";
          const r = resimAdresi(adres);
          if (r) return `url("${r}")`;
          not({
            tur: "uyari",
            metin: `CSS'deki "${adres}" yüklenmedi: önizleme internete ve dosyalarına bağlanmaz.`,
          });
          return "none";
        },
      )
  );
}

/**
 * Öğrencinin CSS'ini belgeye uygular. Uygulamanın güvenlik kuralı, tek kullanımlık anahtar taşımayan <style>
 * öğesini ve style niteliğini engeller; bu yüzden kurallar tarayıcının stil nesnesiyle verilir. Güvenlik kuralı
 * gevşetilmez: @import bu yolda da çalışmaz, adresler cssTemizle ile çıkarılmıştır.
 */
export function stilUygula(belge: Document, css: string) {
  let s = belge.adoptedStyleSheets[1];
  if (!s) {
    const w = belge.defaultView as Window & typeof globalThis;
    s = new w.CSSStyleSheet();
    const taban = new w.CSSStyleSheet();
    taban.replaceSync(TABAN);
    belge.adoptedStyleSheets = [taban, s];
  }
  s.replaceSync(css);
}

/** Tarayıcının okuduğu belgeyi önizleme ağacına çevirir. Numaralar belge sırasıdır. */
export function agacYap(belge: Document): SayfaDugumu[] {
  let no = 0;
  const gez = (n: Node): SayfaDugumu[] => {
    if (n.nodeType === 3) return [n.nodeValue ?? ""];
    if (n.nodeType !== 1) return [];
    const e = n as Element;
    const ad = e.localName;
    if (ATLA.has(ad) && e.namespaceURI !== SVG_YER) return [];
    const benim = ++no;
    return [
      {
        n: benim,
        e: ad,
        o: Object.fromEntries([...e.attributes].map((a) => [a.name, a.value])),
        s: {},
        k: [...e.childNodes].flatMap(gez),
      },
    ];
  };
  return gez(belge.body);
}

export interface OkunanSayfa {
  agac: SayfaDugumu[];
  /** Motorun başlangıç sayfası: tarayıcının düzelttiği gövde. */
  govde: string;
  /** body öğesinin nitelikleri; program sayfayı yeniden çizerken korunur. */
  govdeNitelik: Record<string, string>;
  baslik: string;
  /** HTML içindeki style etiketleri. */
  css: string;
  /** HTML içindeki betikler; CSS ve JS sekmeleri dışında da kod yazılabilir. */
  js: string;
  notlar: Not[];
}

/** HTML metnini tarayıcının kendi çözümleyicisiyle okur. Bu belge etkisizdir: betik ve resim yüklenmez. */
export function sayfaOku(html: string): OkunanSayfa {
  const d = new DOMParser().parseFromString(html, "text/html");
  const notlar: Not[] = [];
  const css = [...d.querySelectorAll("style")]
    .map((s) => s.textContent ?? "")
    .join("\n");
  const js: string[] = [];
  for (const s of d.querySelectorAll("script")) {
    const adres = s.getAttribute("src");
    if (!adres) js.push(s.textContent ?? "");
    else if (/^(?:https?:)?\/\//i.test(adres))
      notlar.push({
        tur: "uyari",
        metin: `"${adres}" yüklenmedi: önizleme internete bağlanmaz.`,
      });
  }
  for (const l of d.querySelectorAll("link[rel~=stylesheet]"))
    if (/^(?:https?:)?\/\//i.test(l.getAttribute("href") ?? ""))
      notlar.push({
        tur: "uyari",
        metin: `"${l.getAttribute("href")}" yüklenmedi: önizleme internete bağlanmaz.`,
      });
  const olayli = [...d.querySelectorAll("*")].find((e) =>
    [...e.attributes].some((a) => /^on/i.test(a.name)),
  );
  if (olayli)
    notlar.push({
      tur: "uyari",
      metin: `<${olayli.localName}> öğesindeki "${[...olayli.attributes].find((a) => /^on/i.test(a.name))?.name}" niteliği çalıştırılmaz. JavaScript sekmesinde addEventListener kullan.`,
    });
  const yasak = d.querySelector("iframe, object, embed");
  if (yasak)
    notlar.push({
      tur: "uyari",
      metin: `<${yasak.localName}> önizlemede gösterilmez: sayfanın içine başka sayfa açılmaz.`,
    });
  const agac = agacYap(d);
  for (const x of d.querySelectorAll("script, style, link, meta, title"))
    x.remove();
  const govde = d.body.cloneNode(true) as Element;
  return {
    agac,
    govde: govde.innerHTML,
    govdeNitelik: Object.fromEntries(
      [...govde.attributes].map((a) => [a.name, a.value]),
    ),
    baslik: d.title,
    css,
    js: js.join("\n"),
    notlar,
  };
}

const metinGirisi = (e: Element): e is HTMLInputElement | HTMLTextAreaElement =>
  e.localName === "textarea" ||
  (e.localName === "input" &&
    !/^(checkbox|radio|button|submit|reset|range|color|file|image|hidden)$/.test(
      (e as HTMLInputElement).type,
    ));

/** Ağacı çerçevenin belgesine çizer. Numarası aynı kalan öğe yeniden kurulmaz; odak ve yazılan metin durur. */
export class Cizici {
  #belge: Document;
  #ogeler = new Map<number, Element>();
  #no = new WeakMap<Node, number>();
  /** Motora gönderilmiş, yanıtı beklenen metinler. */
  #yolda = new Map<number, string[]>();
  /** Son çizimde atlanan adresler. */
  notlar: Not[] = [];
  #not = (n: Not) => this.notlar.push(n);

  constructor(belge: Document) {
    this.#belge = belge;
  }
  /** Düğümü içeren, numarası bilinen en yakın öğe. */
  no(d: Node | null): number {
    for (let u = d; u; u = u.parentNode) {
      const n = this.#no.get(u);
      if (n) return n;
    }
    return 0;
  }
  oge(no: number): Element | undefined {
    return this.#ogeler.get(no);
  }
  yazildi(no: number, deger: string) {
    this.#yolda.set(no, [...(this.#yolda.get(no) ?? []), deger]);
  }
  ciz(agac: SayfaDugumu[], canli: boolean) {
    this.notlar = [];
    const yeni = new Map<number, Element>();
    const kok = agac[0];
    const g =
      typeof kok === "object" && kok.e === "body"
        ? kok
        : ({ n: 0, e: "body", o: {}, s: {}, k: agac } satisfies Oge);
    if (g.n) {
      yeni.set(g.n, this.#belge.body);
      this.#no.set(this.#belge.body, g.n);
    }
    this.#nitelikler(this.#belge.body, g);
    this.#cocuklar(this.#belge.body, g.k, yeni, canli);
    this.#ogeler = yeni;
  }
  #cocuklar(
    ust: Element,
    liste: SayfaDugumu[],
    yeni: Map<number, Element>,
    canli: boolean,
  ) {
    let i = 0;
    for (const d of liste) {
      const sirada = ust.childNodes[i] ?? null;
      if (typeof d === "string") {
        if (sirada?.nodeType === 3 && !this.#no.get(sirada)) {
          if (sirada.nodeValue !== d) sirada.nodeValue = d;
        } else ust.insertBefore(this.#belge.createTextNode(d), sirada);
        i++;
        continue;
      }
      const cizim =
        d.e === "svg" || (ust.namespaceURI === SVG_YER && SVG_ETIKET.has(d.e));
      if (!cizim && ATLA.has(d.e)) continue;
      const ad = cizim || (ETIKET.has(d.e) && d.e !== "body") ? d.e : "span";
      const eski = this.#ogeler.get(d.n);
      const e =
        eski?.localName === ad
          ? eski
          : cizim
            ? this.#belge.createElementNS(SVG_YER, ad)
            : this.#belge.createElement(ad);
      this.#no.set(e, d.n);
      yeni.set(d.n, e);
      if (e !== sirada) ust.insertBefore(e, sirada);
      this.#nitelikler(e, d);
      // canvas içindeki yedek metin yalnız çizimi göstermeyen tarayıcı içindir.
      this.#cocuklar(e, ad === "canvas" ? [] : d.k, yeni, canli);
      if (canli) this.#durum(e, d);
      if (ad === "canvas") {
        if (d.z) cizimYap(e as HTMLCanvasElement, d.z);
        tuvalGoster(e as HTMLCanvasElement, !!d.z);
      }
      i++;
    }
    while (ust.childNodes.length > i) ust.lastChild?.remove();
  }
  #nitelikler(e: Element, d: Oge) {
    const ist = new Map<string, string>();
    const satirici = d.o.style ? cssTemizle(d.o.style, this.#not) : "";
    for (const [k, v] of Object.entries(d.o)) {
      if (NITELIK.has(k) || /^(?:aria|data)-[\w.-]+$/.test(k)) ist.set(k, v);
      else if (e.namespaceURI === SVG_YER && SVG_NITELIK.has(k.toLowerCase())) {
        // url(...) başka bir kaynağa gidebilir.
        if (!/url\s*\(/i.test(v))
          ist.set(SVG_NITELIK.get(k.toLowerCase()) as string, v);
      } else if (k === "srcset" && (d.e === "img" || d.e === "source")) {
        const r = srcsetCevir(v);
        if (r) ist.set(k, r);
      } else if (k === "href" && d.e === "a") {
        ist.set(k, /^#[\w-]*$/.test(v) ? v : "#");
        ist.set("data-pb-href", v);
      } else if (k === "src" && d.e === "img") {
        const r = resimAdresi(v);
        if (r) ist.set(k, r);
        else
          this.#not({
            tur: "uyari",
            metin: `"${v}" resmi bulunamadı; yerine alt metni gösterilir. Laboratuvarda hazır resimleri kullanabilirsin.`,
          });
      }
    }
    if (d.d) ist.set("disabled", "");
    if (d.g) ist.set("hidden", "");
    const stiller = Object.entries(d.s);
    for (const a of [...e.attributes])
      if (!ist.has(a.name) && a.name !== "style") e.removeAttribute(a.name);
    for (const [k, v] of ist) if (e.getAttribute(k) !== v) e.setAttribute(k, v);
    // Nitelik yazmak güvenlik kuralına takılır; stil nesnesi aynı sonucu verir.
    const st = (e as HTMLElement).style;
    const eski = e.getAttribute("style") ?? "";
    if (!satirici && !stiller.length) {
      if (eski) e.removeAttribute("style");
      return;
    }
    if (eski !== satirici || stiller.length) st.cssText = satirici;
    for (const [k, v] of stiller)
      st.setProperty(
        k.startsWith("--")
          ? k
          : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
        cssTemizle(v, this.#not),
      );
  }
  /** Motorun tuttuğu giriş değerleri. */
  #durum(e: Element, d: Oge) {
    if (e.localName === "input" && d.c !== undefined)
      (e as HTMLInputElement).checked = d.c;
    if (d.v === undefined) return;
    if (metinGirisi(e)) {
      const y = this.#yolda.get(d.n) ?? [];
      const i = y.lastIndexOf(d.v);
      if (i >= 0) this.#yolda.set(d.n, y.slice(i + 1));
      else {
        this.#yolda.delete(d.n);
        if (e.value !== d.v) e.value = d.v;
      }
    } else if (
      e.localName === "select" &&
      (e as HTMLSelectElement).value !== d.v
    )
      (e as HTMLSelectElement).value = d.v;
  }
}

/** Form gönderilseydi sunucuya gidecek ad=değer çiftleri. */
export function formVerisi(f: HTMLFormElement): [string, string][] {
  return [...f.elements].flatMap((x): [string, string][] => {
    const e = x as HTMLInputElement;
    if (!e.name || e.disabled || e.localName === "button") return [];
    if (/^(checkbox|radio)$/.test(e.type) && !e.checked) return [];
    if (/^(submit|reset|button)$/.test(e.type)) return [];
    return [[e.name, e.value]];
  });
}
