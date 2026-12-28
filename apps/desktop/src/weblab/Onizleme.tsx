import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cev } from "../dil";
import type { JsOlayi, SayfaDugumu } from "../jslab/motor/motor";
import {
  Cizici,
  cssTemizle,
  formVerisi,
  type Not,
  sayfaOku,
  stilUygula,
} from "./belge";
import "./weblab.css";

export const CIHAZLAR = [
  ["serbest", cev("Panel genişliği"), 0],
  ["telefon", cev("Telefon (375)"), 375],
  ["tablet", cev("Tablet (768)"), 768],
  ["masaustu", cev("Masaüstü (1280)"), 1280],
] as const;
export type Cihaz = (typeof CIHAZLAR)[number][0];

export interface KutuOlcusu {
  ad: string;
  /** İçerik genişliği ve yüksekliği. */
  g: number;
  y: number;
  /** üst, sağ, alt, sol */
  ic: number[];
  kenar: number[];
  dis: number[];
  stil: [string, string][];
  /** Flexbox ya da Grid kabıysa çocuklarının kap içindeki yerleri (0.9.9). */
  yerlesim?: Yerlesim;
}
export interface Yerlesim {
  tur: "flex" | "grid";
  /** flex-direction ile flex-wrap ya da hesaplanan sütun ve satırlar. */
  ayar: string[];
  bosluk: string;
  en: number;
  boy: number;
  cocuklar: { ad: string; x: number; y: number; en: number; boy: number }[];
}
const BOS_BELGE =
  '<!doctype html><html lang="tr"><head><meta charset="utf-8"></head><body></body></html>';
const GOSTER = [
  "display",
  "position",
  "box-sizing",
  "font-size",
  "color",
  "background-color",
];
const px = (s: string) => Math.round(Number.parseFloat(s) * 10) / 10 || 0;

function yerlesimOlc(e: Element, s: CSSStyleDeclaration): Yerlesim | undefined {
  const tur = /flex/.test(s.display)
    ? "flex"
    : /grid/.test(s.display)
      ? "grid"
      : null;
  const r = e.getBoundingClientRect();
  if (!tur || !r.width || !r.height) return undefined;
  return {
    tur,
    ayar:
      tur === "flex"
        ? [
            `flex-direction: ${s.flexDirection}`,
            `flex-wrap: ${s.flexWrap}`,
            `justify-content: ${s.justifyContent}`,
            `align-items: ${s.alignItems}`,
          ]
        : [
            `grid-template-columns: ${s.gridTemplateColumns}`,
            `grid-template-rows: ${s.gridTemplateRows}`,
          ],
    bosluk: `${px(s.rowGap)} / ${px(s.columnGap)}`,
    en: r.width,
    boy: r.height,
    cocuklar: [...e.children].slice(0, 40).flatMap((c) => {
      const k = c.getBoundingClientRect();
      return k.width && k.height
        ? [
            {
              ad: c.localName,
              x: k.left - r.left,
              y: k.top - r.top,
              en: k.width,
              boy: k.height,
            },
          ]
        : [];
    }),
  };
}

/** Öğenin tarayıcının hesapladığı ölçüleri. */
export function olc(e: Element): KutuOlcusu {
  const s = (e.ownerDocument.defaultView as Window).getComputedStyle(e);
  const dort = (on: string, son = "") =>
    ["top", "right", "bottom", "left"].map((k) =>
      px(s.getPropertyValue(`${on}-${k}${son}`)),
    );
  const ic = dort("padding");
  const kenar = dort("border", "-width");
  const r = e.getBoundingClientRect();
  const [iu = 0, is = 0, ia = 0, il = 0] = ic;
  const [ku = 0, ks = 0, ka = 0, kl = 0] = kenar;
  return {
    ad: `${e.localName}${e.id ? `#${e.id}` : ""}${[...e.classList].map((c) => `.${c}`).join("")}`,
    g: px(String(r.width - is - il - ks - kl)),
    y: px(String(r.height - iu - ia - ku - ka)),
    ic,
    kenar,
    dis: dort("margin"),
    stil: GOSTER.map((k) => [k, s.getPropertyValue(k)]),
    yerlesim: yerlesimOlc(e, s),
  };
}

export interface OnizlemeTutamaci {
  belge: () => Document | null;
  oge: (no: number) => Element | undefined;
}

/**
 * Öğrencinin sayfası. HTML ve CSS tarayıcının kendisiyle, betik izni olmayan bir çerçevede çizilir
 * (koruma katmanları: belge.ts). JavaScript çalışıyorsa sayfanın son hâli `program` ile gelir.
 */
export function Onizleme(p: {
  html: string;
  css: string;
  ad?: string;
  program?: { sayfa: SayfaDugumu[]; gonder: (o: JsOlayi) => void } | null;
  cihaz?: Cihaz;
  /** Sayfanın piksel genişliği; panelden genişse küçültülerek gösterilir. */
  genislik?: number;
  /** Sabit yükseklik; verilmezse içerik kadar (en çok 480). */
  yukseklik?: number | "doldur";
  /** Üstünde durulan ya da seçilen öğe. */
  isaret?: number | null;
  /** Açıkken tıklama öğeyi seçer, sayfaya gitmez. */
  onSec?: ((no: number) => void) | null;
  onNot?: (l: Not[]) => void;
  /** Bağlantı ve form gibi, gerçek sayfada başka yere götürecek işler. */
  onIleti?: (metin: string) => void;
  /** Bağlantı sitenin başka sayfasına gidiyorsa çağrılır; true dönerse sayfa açılmıştır. */
  onBaglanti?: (href: string) => boolean;
  /** Önizlemenin içinde Escape. */
  onEsc?: () => void;
  /** Sayfa her çizildiğinde. */
  onCizildi?: (t: OnizlemeTutamaci) => void;
}) {
  const kap = useRef<HTMLDivElement>(null);
  const cerceve = useRef<HTMLIFrameElement>(null);
  const cizici = useRef<Cizici | null>(null);
  /** Çerçeveye uygulanmış son CSS. */
  const yazilan = useRef<string | null>(null);
  const [hazir, setHazir] = useState(false);
  const [alan, setAlan] = useState({ g: 0, y: 0 });
  const [icerik, setIcerik] = useState(80);
  const [kutu, setKutu] = useState<CSSProperties | null>(null);
  const son = useRef(p);
  son.current = p;
  const genislik =
    p.genislik || CIHAZLAR.find((c) => c[0] === p.cihaz)?.[2] || alan.g;
  const olcek = alan.g && genislik > alan.g ? alan.g / genislik : 1;
  const okunan = useMemo(() => sayfaOku(p.html), [p.html]);

  useLayoutEffect(() => {
    const k = kap.current;
    if (!k) return;
    const o = new ResizeObserver(() =>
      setAlan({ g: k.clientWidth, y: k.clientHeight }),
    );
    o.observe(k);
    return () => o.disconnect();
  }, []);

  const kur = useCallback(() => {
    const d = cerceve.current?.contentDocument;
    if (!d?.body) return;
    let enter = false;
    cizici.current = new Cizici(d);
    yazilan.current = null;
    const no = (e: Event) => cizici.current?.no(e.target as Node) ?? 0;
    const ileti = (m: string) => son.current.onIleti?.(m);
    const gonder = (o: JsOlayi) => son.current.program?.gonder(o);
    const formBitti = (f: HTMLFormElement) => {
      if (!f.noValidate && !f.reportValidity()) return;
      const v = formVerisi(f);
      ileti(
        v.length
          ? cev(
              "Form gönderilseydi sunucuya şu bilgiler giderdi: {0}",
              v.map(([k, d]) => `${k}=${d}`).join(", "),
            )
          : cev(
              "Form gönderilseydi sunucuya hiçbir bilgi gitmezdi. Alanların name niteliği yok.",
            ),
      );
    };
    d.addEventListener(
      "click",
      (e) => {
        const t = e.target as Element;
        const sec = son.current.onSec;
        if (sec) {
          e.preventDefault();
          e.stopPropagation();
          if (no(e)) sec(no(e));
          return;
        }
        const a = t.closest("a");
        if (a) {
          e.preventDefault();
          const h = a.getAttribute("href") ?? "";
          const hedef = h.length > 1 && d.getElementById(h.slice(1));
          if (hedef) hedef.scrollIntoView();
          else if (
            !son.current.program &&
            son.current.onBaglanti?.(a.getAttribute("data-pb-href") ?? "")
          )
            return;
          else if (h && !son.current.program)
            ileti(
              cev(
                "“{0}” bağlantısı önizlemede başka sayfa açmaz.",
                (a.textContent ?? "").trim(),
              ),
            );
        }
        if (/^(SELECT|OPTION)$/.test(t.tagName)) return;
        const b = t.closest("button, input");
        const f = (b as HTMLButtonElement | null)?.form;
        const gonderir = f && (b as HTMLButtonElement).type === "submit";
        if (gonderir) e.preventDefault();
        if (son.current.program) {
          // Enter ile gönderilen form gerçek bir işaretçi tıklaması değildir; tuş olayı zaten gitti.
          if (!(gonderir && e.detail === 0 && enter))
            gonder({ no: no(e), tur: "tikla" });
        } else if (gonderir) formBitti(f);
      },
      true,
    );
    d.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!son.current.program) formBitti(e.target as HTMLFormElement);
    });
    d.addEventListener("input", (e) => {
      const t = e.target as HTMLInputElement;
      if (!son.current.program || /^(checkbox|radio)$/.test(t.type)) return;
      if (t.localName === "select") return;
      cizici.current?.yazildi(no(e), t.value);
      gonder({ no: no(e), tur: "yaz", deger: t.value });
    });
    d.addEventListener("change", (e) => {
      const t = e.target as HTMLInputElement;
      if (!son.current.program || /^(checkbox|radio)$/.test(t.type)) return;
      gonder({
        no: no(e),
        tur: "degisti",
        ...(t.localName === "select" ? { deger: t.value } : {}),
      });
    });
    d.addEventListener("keydown", (e) => {
      if (e.key === "Escape") son.current.onEsc?.();
      if (e.key === "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
      if (!son.current.program) return;
      const t = e.target as Element;
      if (/^(BUTTON|A|SUMMARY)$/.test(t.tagName) && /^( |Enter)$/.test(e.key))
        return;
      enter = e.key === "Enter";
      setTimeout(() => {
        enter = false;
      }, 100);
      gonder({ no: no(e), tur: "tus", tus: e.key });
    });
    setHazir(true);
  }, []);

  const { html, css, program, onNot, onCizildi } = p;
  const sayfa = program?.sayfa;
  // biome-ignore lint/correctness/useExhaustiveDependencies: html yalnız okunan üzerinden etkiler
  useEffect(() => {
    const d = cerceve.current?.contentDocument;
    const c = cizici.current;
    if (!hazir || !d || !c) return;
    const notlar: Not[] = [...okunan.notlar];
    const metin = cssTemizle(`${okunan.css}\n${css}`, (n) => notlar.push(n));
    if (yazilan.current !== metin) stilUygula(d, metin);
    yazilan.current = metin;
    d.documentElement.lang =
      /<html[^>]*\slang=["']?([\w-]+)/i.exec(html)?.[1] ?? "";
    c.ciz(sayfa?.length ? sayfa : okunan.agac, !!sayfa?.length);
    const gorulen = new Set<string>();
    onNot?.(
      [...notlar, ...c.notlar].filter(
        (n) => !gorulen.has(n.metin) && gorulen.add(n.metin),
      ),
    );
    setIcerik(Math.ceil(d.documentElement.getBoundingClientRect().height));
    onCizildi?.({ belge: () => d, oge: (no) => c.oge(no) });
  }, [hazir, okunan, css, sayfa, onNot, onCizildi]);

  // Seçilen öğenin çerçevesi sayfaya eklenmez, üstüne çizilir; öğrencinin sayfası değişmez.
  // biome-ignore lint/correctness/useExhaustiveDependencies: sayfa ya da ölçü değişince yer yeniden hesaplanır
  useEffect(() => {
    const d = cerceve.current?.contentDocument;
    const e = p.isaret ? cizici.current?.oge(p.isaret) : undefined;
    if (!e || !d) {
      setKutu(null);
      return;
    }
    const yerlestir = () => {
      const r = e.getBoundingClientRect();
      setKutu({
        left: r.left * olcek,
        top: r.top * olcek,
        width: r.width * olcek,
        height: r.height * olcek,
      });
    };
    const r = e.getBoundingClientRect();
    if (r.bottom < 0 || r.top > d.documentElement.clientHeight)
      e.scrollIntoView({ block: "center" });
    yerlestir();
    d.addEventListener("scroll", yerlestir, true);
    return () => d.removeEventListener("scroll", yerlestir, true);
  }, [p.isaret, okunan, css, sayfa, olcek, alan]);

  const doldur = p.yukseklik === "doldur";
  const y = doldur
    ? alan.y
    : (p.yukseklik ?? Math.min(480, Math.max(60, icerik * olcek + 4)));
  return (
    <div
      ref={kap}
      className="pb-onizleme"
      style={doldur ? { flex: "1 1 0", minHeight: 130 } : { height: y }}
    >
      <iframe
        ref={cerceve}
        title={p.ad ?? cev("Sayfa önizlemesi")}
        sandbox="allow-same-origin"
        srcDoc={BOS_BELGE}
        onLoad={kur}
        style={{
          width: genislik || "100%",
          height: doldur ? `${100 / olcek}%` : Number(y) / olcek,
          transform: olcek < 1 ? `scale(${olcek})` : undefined,
        }}
      />
      {kutu && <div className="pb-onizleme-isaret" style={kutu} />}
    </div>
  );
}
