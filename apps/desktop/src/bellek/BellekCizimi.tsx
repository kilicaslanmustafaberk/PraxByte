import type React from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { cev } from "../dil";
import type { Deger, Goruntu } from "./tip";
import "./bellek.css";

const deger = (d: Deger) => (d.ok ? `→${d.ok}` : d.deger);
/** Adımdaki bütün yerlerin değeri; önceki adımla karşılaştırmak için. */
export function yerler(g: Goruntu | null): Map<string, string> {
  const m = new Map<string, string>();
  const ekle = (d: Deger) => m.set(d.id, deger(d));
  for (const c of g?.c ?? [])
    for (const v of c.l) {
      ekle(v);
      v.ic?.forEach(ekle);
    }
  for (const k of g?.k ?? []) {
    m.set(k.id, k.bos ? "bos" : "");
    k.ic.forEach(ekle);
  }
  return m;
}

/** Okun hedefinin okunabilir adı; ekran okuyucu ve ok çizilemeyen durumlar için. */
export function hedefAdi(g: Goruntu, id: string): string {
  for (const c of g.c)
    for (const v of c.l) {
      if (v.id === id) return v.ad;
      const i = v.ic?.find((x) => x.id === id);
      if (i) return v.yatay ? `${v.ad}[${i.ad}]` : `${v.ad}.${i.ad}`;
    }
  for (const [n, k] of g.k.entries()) {
    if (k.id === id) return cev("{0}. kutu", n + 1);
    const i = k.ic.find((x) => x.id === id);
    if (i) return cev("{0}. kutunun {1}. öğesi", n + 1, i.ad);
  }
  return "?";
}

/**
 * Kutuların sütunu: başka kutudan gösterilen kutu onun sağına geçer, böylece oklar soldan sağa okunur.
 * Kendine dönen bağlarda ve dördüncü düzeyden sonra sütun artmaz.
 */
export function sutunlar(g: Goruntu): Goruntu["k"][] {
  const duzey = new Map(g.k.map((k) => [k.id, 0]));
  for (let tur = 0; tur < 2; tur++)
    for (const k of g.k)
      for (const d of k.ic) {
        const hedef = d.ok?.split(/[.[]/)[0] ?? "";
        const y = Math.min(2, (duzey.get(k.id) ?? 0) + 1);
        if (hedef !== k.id && (duzey.get(hedef) ?? 9) < y) duzey.set(hedef, y);
      }
  return [0, 1, 2]
    .map((n) => g.k.filter((k) => duzey.get(k.id) === n))
    .filter((l) => l.length);
}

interface Ok {
  yol: string;
  yeni: boolean;
}

/** Çerçeveler solda, nesneler ya da heap blokları sağda; bağlar okla gösterilir. */
export function BellekCizimi(p: {
  g: Goruntu;
  once: Goruntu | null;
  dil: "python" | "c";
  /** Verilirse her yer seçilebilir ve ayrıntısı ayrı bölümde gösterilir. */
  secili?: string | null;
  onSec?: (id: string) => void;
}) {
  const { g, once, onSec } = p;
  /** Yerin adı: seçilebiliyorsa düğmedir; böylece klavyeyle de ulaşılır. */
  const adYaz = (id: string, ad: string, ek?: React.ReactNode) =>
    onSec ? (
      <button
        type="button"
        className="pb-bellek-sec"
        aria-pressed={p.secili === id}
        aria-label={cev("{0}: ayrıntısını göster", hedefAdi(g, id))}
        onClick={() => onSec(id)}
      >
        {ad || "•"}
        {ek}
      </button>
    ) : (
      <>
        {ad}
        {ek}
      </>
    );
  const kok = useRef<HTMLDivElement>(null);
  const [oklar, setOklar] = useState<Ok[]>([]);
  const eski = yerler(once);
  const degisti = (d: Deger) => once !== null && eski.get(d.id) !== deger(d);
  // biome-ignore lint/correctness/useExhaustiveDependencies: oklar her adımda yeniden ölçülür
  useLayoutEffect(() => {
    const e = kok.current;
    if (!e) return;
    const ciz = () => {
      const t = e.getBoundingClientRect();
      const l: Ok[] = [];
      for (const k of e.querySelectorAll<HTMLElement>("[data-ok]")) {
        const h = e.querySelector<HTMLElement>(
          `[data-yer="${CSS.escape(k.dataset.ok ?? "")}"]`,
        );
        if (!h) continue;
        const a = k.getBoundingClientRect();
        const b = h.getBoundingClientRect();
        const x1 = a.right - t.left - 4;
        const y1 = a.top + a.height / 2 - t.top;
        const saga = b.left - t.left > x1 + 8;
        const x2 = (saga ? b.left : b.right) - t.left + (saga ? -3 : 3);
        const y2 = b.top + Math.min(b.height / 2, 13) - t.top;
        const e1 = saga ? Math.max(18, (x2 - x1) / 2) : 30;
        l.push({
          yol: `M${x1} ${y1}C${x1 + e1} ${y1} ${x2 + (saga ? -e1 : e1)} ${y2} ${x2} ${y2}`,
          yeni: k.dataset.degisti === "true",
        });
      }
      setOklar(l);
    };
    ciz();
    const r = new ResizeObserver(ciz);
    r.observe(e);
    return () => r.disconnect();
  }, [g]);
  const icerik = (d: Deger) =>
    d.ok ? (
      <span
        className="pb-bellek-ok"
        data-ok={d.ok}
        data-degisti={degisti(d) || undefined}
        role="img"
        aria-label={cev("{0} yerini gösteriyor", hedefAdi(g, d.ok))}
        title={cev("{0} yerini gösteriyor", hedefAdi(g, d.ok))}
      />
    ) : (
      <span>{d.deger || cev("(başka nesne)")}</span>
    );
  const hucreler = (l: Deger[], yatay: boolean) => (
    <ul className="pb-bellek-ic" data-yatay={yatay || undefined}>
      {l.map((d) => (
        <li
          key={d.id}
          data-yer={d.id}
          data-degisti={degisti(d) || undefined}
          data-secili={(onSec && p.secili === d.id) || undefined}
        >
          {(d.ad || onSec) && <small>{adYaz(d.id, d.ad)}</small>}
          {icerik(d)}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="pb-bellek" ref={kok}>
      <div className="pb-bellek-sutun">
        <h4>{p.dil === "c" ? cev("Stack") : cev("Adlar")}</h4>
        {g.c.map((c, i) => (
          <section
            // biome-ignore lint/suspicious/noArrayIndexKey: çağrı sırası anlamlıdır
            key={i}
            className="pb-bellek-cerceve"
            data-etkin={i === g.c.length - 1 || undefined}
          >
            <h5>
              {c.ad
                ? `${c.ad}()`
                : p.dil === "c"
                  ? cev("Genel değişkenler")
                  : cev("Ana program")}
            </h5>
            {c.l.length === 0 && <p>{cev("Henüz değişken yok.")}</p>}
            {c.l.map((v) => (
              <div
                key={v.id}
                className="pb-bellek-satir"
                data-yer={v.id}
                data-degisti={(!v.ic && degisti(v)) || undefined}
                data-secili={(onSec && p.secili === v.id) || undefined}
              >
                <span>{adYaz(v.id, v.ad, <small> {v.tur}</small>)}</span>
                {v.ic ? hucreler(v.ic, !!v.yatay) : icerik(v)}
                {!v.ic &&
                  !v.ok &&
                  degisti(v) &&
                  /^[^→]/.test(eski.get(v.id) ?? "") && (
                    <small className="pb-bellek-once">
                      {cev("önceki: {0}", eski.get(v.id)?.slice(0, 24) ?? "")}
                    </small>
                  )}
              </div>
            ))}
          </section>
        ))}
      </div>
      <div className="pb-bellek-sutun">
        {(g.k.length > 0 || p.dil === "c") && (
          <h4>{p.dil === "c" ? cev("Heap") : cev("Nesneler")}</h4>
        )}
        {p.dil === "c" && g.k.length === 0 && (
          <p className="pb-bellek-yok">{cev("Ayrılmış yer yok.")}</p>
        )}
        <div className="pb-bellek-duzeyler">
          {" "}
          {sutunlar(g).map((l, sira) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası anlamlıdır
            <div key={sira} className="pb-bellek-duzey">
              {l.map((k) => (
                <section
                  key={k.id}
                  className="pb-bellek-kutu"
                  data-yer={k.id}
                  data-bos={k.bos || undefined}
                  data-degisti={(once !== null && !eski.has(k.id)) || undefined}
                >
                  <h5>{adYaz(k.id, `${g.k.indexOf(k) + 1}. ${k.ad}`)}</h5>
                  {k.bos ? (
                    <p>
                      {cev("free ile bırakıldı; artık okunmaz ve yazılmaz.")}
                    </p>
                  ) : k.ic.length ? (
                    hucreler(k.ic, k.yatay)
                  ) : (
                    <p>{cev("Boş")}</p>
                  )}
                  {!!k.kalan && <p>{cev("{0} öğe daha var.", k.kalan)}</p>}
                </section>
              ))}
            </div>
          ))}
        </div>{" "}
      </div>
      <svg className="pb-bellek-oklar" aria-hidden="true">
        <defs>
          <marker
            id="pb-bellek-uc"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0L8 4L0 8z" />
          </marker>
        </defs>
        {oklar.map((o, i) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: oklar her çizimde yeniden kurulur
            key={i}
            d={o.yol}
            data-yeni={o.yeni || undefined}
            markerEnd="url(#pb-bellek-uc)"
          />
        ))}
      </svg>
    </div>
  );
}
