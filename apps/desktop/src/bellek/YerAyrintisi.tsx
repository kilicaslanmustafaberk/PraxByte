import { useState } from "react";
import { cev } from "../dil";
import { hedefAdi, yerler } from "./BellekCizimi";
import type { Deger, Goruntu } from "./tip";

const TAM =
  /^(unsigned |signed )?(char|short|int|long|long long|size_t|bool|_Bool|unsigned|u?int\d+_t)$/;
export const adresYaz = (n: number) =>
  `0x${n.toString(16).toUpperCase().padStart(5, "0")}`;

/** Kimliği verilen yer ile durduğu çerçeve ya da kutu. */
export function yerBul(
  g: Goruntu,
  id: string,
): { d: Deger; ad: string; nerede: string; bolge: string } | null {
  for (const c of g.c)
    for (const v of c.l) {
      const d = v.id === id ? v : v.ic?.find((x) => x.id === id);
      if (d)
        return {
          d,
          ad: hedefAdi(g, id),
          bolge: c.ad ? "stack" : "genel",
          nerede: c.ad
            ? cev("Stack’te, {0}() çerçevesinde", c.ad)
            : cev("Genel değişkenler bölümünde"),
        };
    }
  for (const [i, k] of g.k.entries()) {
    const d =
      k.id === id
        ? { id, ad: "", deger: "", adres: k.adres, boy: k.boy, tip: k.ad }
        : k.ic.find((x) => x.id === id);
    if (d)
      return {
        d,
        ad: hedefAdi(g, id),
        bolge: "heap",
        nerede: cev("Heap’te, {0}. kutuda", i + 1),
      };
  }
  return null;
}

/** Tam sayının ondalık, onaltılık ve ikilik yazımı; baytlardan hesaplanır. */
export function tabanlar(
  d: Deger,
): { onluk: string; onalti: string; iki: string } | null {
  if (!d.ham || !d.boy || d.boy > 8 || d.ham.length !== d.boy * 2) return null;
  if (!TAM.test(d.tip?.replace(/^const /, "") ?? "") || d.deger === "?")
    return null;
  // Küçük uçlu sıra: en anlamlı bayt sonda durur.
  const ters = (d.ham.match(/../g) ?? []).reverse().join("");
  const n = BigInt(`0x${ters}`);
  const isaretsiz = /unsigned|^size_t|^uint|ool/.test(d.tip ?? "");
  return {
    onluk: String(isaretsiz ? n : BigInt.asIntN(d.boy * 8, n)),
    onalti: `0x${ters.toUpperCase()}`,
    iki:
      n
        .toString(2)
        .padStart(d.boy * 8, "0")
        .match(/.{1,8}/g)
        ?.join(" ") ?? "",
  };
}

export interface Gecmis {
  adim: number;
  deger: string;
  /** Değeri yazan satır: bir önceki adımda çalışan satır. */
  satir: number | null;
}
/** Yerin değerlerinin sırası ve ilk, son görüldüğü adım. */
export function yerGecmisi(adimlar: Goruntu[], id: string) {
  const l: Gecmis[] = [];
  let [ilk, son] = [-1, -1];
  let once: string | undefined;
  adimlar.forEach((g, i) => {
    const y = yerler(g).get(id);
    if (y === undefined) return;
    if (ilk < 0) ilk = i;
    son = i;
    if (y !== once) {
      const ok = y.startsWith("→") ? `→ ${hedefAdi(g, y.slice(1))}` : y;
      l.push({
        adim: i,
        deger: ok,
        satir: i ? (adimlar[i - 1]?.s ?? null) : null,
      });
    }
    once = y;
  });
  return { l, ilk, son };
}

/** Seçilen yerin gerçek adresi, boyu, baytları, değer geçmişi ve yaşam süresi (0.9.9, 0128). */
export function YerAyrintisi(p: {
  adimlar: Goruntu[];
  no: number;
  id: string;
  kod: string[];
  onAdim: (n: number) => void;
  onSec: (id: string | null) => void;
}) {
  const [tumu, setTumu] = useState(false);
  const g = p.adimlar[p.no];
  if (!g) return null;
  const y = yerBul(g, p.id);
  const { l, ilk, son } = yerGecmisi(p.adimlar, p.id);
  const kapat = (
    <button
      type="button"
      className="pb-metin-dugme"
      onClick={() => p.onSec(null)}
    >
      {cev("Seçimi kaldır")}
    </button>
  );
  if (!y)
    return (
      <section
        className="pb-yer"
        aria-label={cev("Seçilen yer")}
        aria-live="polite"
      >
        <p>
          {p.no > son
            ? cev(
                "Bu yer artık yok: bulunduğu fonksiyon ya da blok bittiği için {0}. adımdan sonra kayboldu.",
                son + 1,
              )
            : cev(
                "Bu yer henüz oluşmadı; {0}. adımda ortaya çıkıyor.",
                ilk + 1,
              )}{" "}
          <button
            type="button"
            className="pb-metin-dugme"
            onClick={() => p.onAdim(p.no > son ? son : ilk)}
          >
            {cev("O adıma git")}
          </button>
          {kapat}
        </p>
      </section>
    );
  const { d } = y;
  const t = tabanlar(d);
  const simdi = [...l].reverse().find((x) => x.adim <= p.no);
  const bayt = d.ham?.match(/../g) ?? [];
  const gorunen = tumu ? l : l.slice(-6);
  return (
    <section
      className="pb-yer"
      aria-label={cev("Seçilen yer")}
      aria-live="polite"
    >
      <h4>
        <code>{y.ad}</code> {kapat}
      </h4>
      <dl>
        <dt>{cev("Nerede?")}</dt>
        <dd>
          {y.nerede}
          {d.adres !== undefined && (
            <>
              , {cev("adres")} <code>{adresYaz(d.adres)}</code>
            </>
          )}
        </dd>
        {(d.tip || d.boy) && (
          <>
            <dt>{cev("Türü ve boyu")}</dt>
            <dd>
              <code>{d.tip}</code>
              {d.boy ? `, ${cev("{0} bayt", d.boy)}` : ""}
            </dd>
          </>
        )}
        {d.ok && (
          <>
            <dt>{cev("Neyi gösteriyor?")}</dt>
            <dd>
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => p.onSec(d.ok ?? null)}
              >
                {hedefAdi(g, d.ok)}
              </button>{" "}
              {d.tip?.endsWith("&")
                ? cev("Başvuru, o yerin ikinci adıdır; ayrı bir değeri yoktur.")
                : cev("İçinde o yerin adresi yazılıdır.")}
            </dd>
          </>
        )}
        {t && (
          <>
            <dt>{cev("Aynı değerin yazılışları")}</dt>
            <dd className="pb-yer-taban">
              <span>
                {cev("ondalık")} <code>{t.onluk}</code>
              </span>
              <span>
                hexadecimal <code>{t.onalti}</code>
              </span>
              <span>
                binary <code>{t.iki}</code>
              </span>
            </dd>
          </>
        )}
        {simdi && (
          <>
            <dt>{cev("Bu değeri ne yazdı?")}</dt>
            <dd>
              {simdi.satir === null || simdi.adim === ilk
                ? cev(
                    "{0}. adımda ortaya çıktı; ilk görülen değeri budur.",
                    ilk + 1,
                  )
                : cev("{0}. satır çalışınca değişti.", simdi.satir)}{" "}
              {simdi.satir !== null && simdi.adim !== ilk && (
                <code>{p.kod[simdi.satir - 1]?.trim()}</code>
              )}
            </dd>
          </>
        )}
        <dt>{cev("Yaşam süresi")}</dt>
        <dd>
          {son === p.adimlar.length - 1
            ? cev("{0}. adımdan kaydın sonuna kadar", ilk + 1)
            : cev("{0}. adımdan {1}. adıma kadar", ilk + 1, son + 1)}
        </dd>
      </dl>
      {bayt.length > 0 && d.adres !== undefined && (
        <figure className="pb-yer-bayt">
          <figcaption>
            {cev("Bellekteki baytlar (hexadecimal, adres sırasıyla)")}
            {(d.boy ?? 0) > bayt.length &&
              ` ${cev("İlk {0} bayt gösteriliyor.", bayt.length)}`}
          </figcaption>
          <ol>
            {bayt.map((b, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: baytın adresi sırasıdır
              <li key={i}>
                <small>{adresYaz((d.adres ?? 0) + i).slice(-3)}</small>
                {b.toUpperCase()}
              </li>
            ))}
          </ol>
          {t && (d.boy ?? 0) > 1 && (
            <p>
              {cev(
                "En küçük bayt başta durur (little endian); bu yüzden hexadecimal yazılışın tersi gibi görünür.",
              )}
            </p>
          )}
        </figure>
      )}
      {l.length > 1 && (
        <div className="pb-yer-gecmis">
          <h5>{cev("Değer geçmişi")}</h5>
          <ol>
            {gorunen.map((x) => (
              <li key={x.adim}>
                <button
                  type="button"
                  aria-current={x === simdi ? "step" : undefined}
                  onClick={() => p.onAdim(x.adim)}
                >
                  <small>{cev("{0}. adım", x.adim + 1)}</small>
                  <code>{x.deger || "–"}</code>
                </button>
              </li>
            ))}
          </ol>
          {l.length > 6 && (
            <button
              type="button"
              className="pb-metin-dugme"
              onClick={() => setTumu(!tumu)}
            >
              {tumu ? cev("Son altısı") : cev("Hepsi ({0})", l.length)}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
