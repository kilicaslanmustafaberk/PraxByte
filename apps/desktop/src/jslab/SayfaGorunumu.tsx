import {
  type CSSProperties,
  createElement,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { cev } from "../dil";
import type { JsOlayi, SayfaDugumu } from "./motor/motor";

type Oge = Exclude<SayfaDugumu, string>;
type Gonder = (o: JsOlayi) => void;

/** Yalnız bu etiketler çizilir; bağlantı, resim, betik ve çerçeve hiçbir zaman gerçek öğeye dönüşmez. */
const ETIKET = new Set(
  "div p span strong em b i u small mark code pre ul ol li h1 h2 h3 h4 h5 h6 section article header footer main nav aside table thead tbody tr th td caption hr br fieldset legend dl dt dd blockquote".split(
    " ",
  ),
);
const STIL = new Set(
  "color backgroundColor background fontWeight fontSize fontStyle textDecoration textAlign textTransform padding paddingLeft paddingRight paddingTop paddingBottom margin marginLeft marginRight marginTop marginBottom border borderColor borderRadius borderLeft borderBottom width maxWidth minWidth height minHeight display opacity gap flexDirection flexWrap justifyContent alignItems gridTemplateColumns listStyle letterSpacing lineHeight cursor".split(
    " ",
  ),
);
const stil = (s: Record<string, string>): CSSProperties =>
  Object.fromEntries(
    Object.entries(s).filter(
      ([k, v]) =>
        STIL.has(k) && !/url\s*\(|expression|var\s*\(|image|\\/i.test(v),
    ),
  );
const metni = (d: SayfaDugumu): string =>
  typeof d === "string" ? d : d.k.map(metni).join("");

/** Öğrencinin sınıf adları önek alır; uygulamanın kendi biçimleriyle karışmaz. */
const siniflar = (o: Oge) =>
  (o.o.class ?? "")
    .split(/\s+/)
    .filter((x) => /^[\w-]+$/.test(x))
    .map((x) => `s-${x}`)
    .join(" ") || undefined;

/** Yazılan metin hemen görünür; motordan gelen eski değer, daha yeni yazılanı silmez. */
function Yazi(p: { o: Oge; ad: string | undefined; gonder: Gonder }) {
  const { o, gonder } = p;
  const [deger, setDeger] = useState(o.v ?? "");
  const yoldaki = useRef<string[]>([]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: her yeni sayfa görüntüsünde denetlenir
  useEffect(() => {
    const v = o.v ?? "";
    const i = yoldaki.current.lastIndexOf(v);
    if (i < 0) {
      yoldaki.current = [];
      setDeger(v);
    } else yoldaki.current = yoldaki.current.slice(i + 1);
  }, [o]);
  const ortak = {
    "data-n": o.n,
    className: siniflar(o),
    style: stil(o.s),
    "aria-label": o.o["aria-label"] ?? p.ad ?? o.o.placeholder,
    placeholder: o.o.placeholder,
    disabled: o.d,
    value: deger,
    onBlur: () => gonder({ no: o.n, tur: "degisti" }),
    onChange: (e: { target: { value: string } }) => {
      const v = e.target.value;
      setDeger(v);
      yoldaki.current.push(v);
      gonder({ no: o.n, tur: "yaz", deger: v });
    },
  };
  if (o.e === "textarea") return <textarea {...ortak} rows={3} />;
  const tur = /^(text|number|email|password|search|date|time|tel|url)$/.test(
    o.o.type ?? "",
  )
    ? o.o.type
    : "text";
  return (
    <input
      {...ortak}
      type={tur}
      min={o.o.min}
      max={o.o.max}
      step={o.o.step}
      autoComplete="off"
    />
  );
}

/** Öğrenci programının kurduğu sayfa. Olaylar motora gider; sayfa oradan gelen yeni görüntüyle değişir. */
export function SayfaGorunumu(p: {
  sayfa: SayfaDugumu[];
  gonder: Gonder;
  canli: boolean;
}) {
  // Etiketler (label) ekran okuyucu için giriş alanının adına çevrilir.
  const adlar = new Map<string, string>();
  const topla = (l: SayfaDugumu[]) => {
    for (const d of l) {
      if (typeof d === "string") continue;
      if (d.e === "label" && d.o.for) adlar.set(d.o.for, metni(d).trim());
      topla(d.k);
    }
  };
  topla(p.sayfa);
  const ciz = (d: SayfaDugumu, i: number, etiket?: string): ReactNode => {
    if (typeof d === "string") return d;
    if (d.g) return null;
    const ad = (d.o.id && adlar.get(d.o.id)) || etiket;
    if (d.e === "input" && /^(checkbox|radio)$/.test(d.o.type ?? ""))
      return (
        <input
          key={d.n}
          data-n={d.n}
          type={d.o.type}
          checked={!!d.c}
          disabled={d.d}
          aria-label={d.o["aria-label"] ?? ad}
          onChange={() => undefined}
        />
      );
    if (d.e === "input" || d.e === "textarea")
      return <Yazi key={d.n} o={d} ad={ad} gonder={p.gonder} />;
    if (d.e === "select")
      return (
        <select
          key={d.n}
          data-n={d.n}
          className={siniflar(d)}
          value={d.v}
          disabled={d.d}
          aria-label={d.o["aria-label"] ?? ad}
          onChange={(e) =>
            p.gonder({ no: d.n, tur: "degisti", deger: e.target.value })
          }
        >
          {d.k.map(
            (o) =>
              typeof o !== "string" && (
                <option key={o.n} value={o.v}>
                  {metni(o)}
                </option>
              ),
          )}
        </select>
      );
    const cocuk =
      d.e === "br" || d.e === "hr"
        ? undefined
        : d.k.map((x, j) =>
            ciz(x, j, d.e === "label" ? metni(d).trim() : etiket),
          );
    const ortak = {
      key: d.n ?? i,
      "data-n": d.n,
      className: siniflar(d),
      style: stil(d.s),
      title: d.o.title,
      "aria-live":
        d.o["aria-live"] === "polite" ? ("polite" as const) : undefined,
      role: /^(alert|status|list|listitem|group)$/.test(d.o.role ?? "")
        ? d.o.role
        : undefined,
    };
    if (d.e === "button")
      return createElement(
        "button",
        {
          ...ortak,
          type: "button",
          disabled: d.d,
          "aria-label": d.o["aria-label"],
        },
        cocuk,
      );
    if (d.e === "img")
      return (
        <span key={d.n} data-n={d.n} className="s-resim">
          {d.o.alt || cev("resim")}
        </span>
      );
    if (d.e === "a")
      return createElement(
        "button",
        {
          ...ortak,
          type: "button",
          className: `s-baglanti ${siniflar(d) ?? ""}`,
        },
        cocuk,
      );
    return createElement(
      ETIKET.has(d.e) ? d.e : "div",
      {
        ...ortak,
        ...(d.e === "form" || d.e === "label" ? { "data-e": d.e } : {}),
      },
      cocuk,
    );
  };
  const no = (e: EventTarget) =>
    Number((e as Element).closest?.("[data-n]")?.getAttribute("data-n") ?? 0);
  return (
    <section
      className="pb-sayfa"
      aria-label={cev("Programın sayfası")}
      data-canli={p.canli || undefined}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: klavye olaylarını dinleyen programlar için odaklanabilir
      tabIndex={0}
      onClick={(e) => {
        const t = e.target as Element;
        if (/^(SELECT|OPTION)$/.test(t.tagName) || !no(t)) return;
        p.gonder({ no: no(t), tur: "tikla" });
      }}
      onKeyDown={(e) => {
        if (e.key === "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
        const t = e.target as Element;
        // Düğmede Enter ve boşluk zaten tıklama üretir.
        if (t.tagName === "BUTTON" && /^( |Enter)$/.test(e.key)) return;
        if (t === e.currentTarget && /^(Arrow| )/.test(e.key))
          e.preventDefault();
        p.gonder({ no: no(t), tur: "tus", tus: e.key });
      }}
    >
      {p.sayfa.map((d, i) => ciz(d, i))}
    </section>
  );
}
