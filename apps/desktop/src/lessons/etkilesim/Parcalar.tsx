import { BAYRAKLAR } from "./asm";
import type { Parca, Rol, TabloParcasi } from "./parca";
import { yazHucre } from "./sql";
import { hex } from "./tip";

/** Vurgu yalnız renkle değil, yazıyla da söylenir. */
const ROL_YAZISI: Record<Rol, string> = {
  kaynak: "Okunan",
  hedef: "Yazılan",
};
const ISARET_YAZISI = {
  etkin: "şimdi",
  gecti: "seçildi",
  elendi: "atlandı",
} as const;
const BAYRAK_ANLAMI: Record<string, string> = {
  CF: "Elde ya da ödünç",
  ZF: "Sonuç sıfır",
  SF: "En üst bit 1",
  OF: "İşaretli taşma",
  AF: "3. bitten elde",
  PF: "1’lerin sayısı çift",
};

function Tablo({ t }: { t: TabloParcasi }) {
  return (
    <table className="pb-et-tablo">
      <caption>{t.ad}</caption>
      <thead>
        <tr>
          {t.s.map((s) => (
            <th key={s} scope="col">
              {s}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {!t.r.length && (
          <tr>
            <td colSpan={Math.max(1, t.s.length)} data-bos>
              {t.bos ?? "Henüz satır yok"}
            </td>
          </tr>
        )}
        {t.r.map((r, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: satır sırası sabit
          <tr key={i} data-durum={t.d?.[i] ?? undefined}>
            {r.map((v, j) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabit
              <td key={j} data-null={v === null || undefined}>
                {yazHucre(v)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Tek({ x }: { x: Parca }) {
  switch (x.t) {
    case "kutu":
      return (
        <div className="pb-et-sira">
          {x.k.map((k) => (
            <div
              key={k.ad}
              className="pb-et-kutu"
              data-u={k.u}
              data-rol={k.rol ?? undefined}
              data-bos={k.v === null || undefined}
            >
              <span>{k.ad}</span>
              <strong>{k.v ?? "yok"}</strong>
              {k.alt && <small>{k.alt}</small>}
              {k.rol && <em>{ROL_YAZISI[k.rol]}</em>}
            </div>
          ))}
        </div>
      );
    case "sira":
      return (
        <figure className="pb-et-grup">
          <figcaption>{x.ad}</figcaption>
          <div className="pb-et-dizi" data-esnek>
            {x.o.map((o, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: eleman yeri sabit
                key={i}
                data-u={o.u}
                data-rol={o.rol ?? undefined}
              >
                {o.v ?? "·"}
                {o.alt && <small>{o.alt}</small>}
                {o.not && <em>{o.not}</em>}
              </span>
            ))}
          </div>
        </figure>
      );
    case "tablo":
      return (
        <div className="pb-et-sira">
          {x.l.map((t) => (
            <Tablo key={t.ad} t={t} />
          ))}
        </div>
      );
    case "bit": {
      const n = x.r[0]?.b.length ?? 8;
      const no = Array.from({ length: n }, (_, i) => n - 1 - i);
      return (
        <table className="pb-et-bit" data-genis={n > 8 || undefined}>
          <caption className="pb-sr">{x.ad}</caption>
          <thead>
            <tr>
              <th scope="col">Bit</th>
              {no.map((i) => (
                <th key={i} scope="col">
                  {i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {x.r.map((r) => (
              <tr key={r.ad} data-tur={r.tur}>
                <th scope="row">{r.ad}</th>
                {no.map((i, j) => (
                  <td
                    key={i}
                    data-etkin={(x.e === i && r.tur !== "elde") || undefined}
                  >
                    {r.b[j] ?? (r.tur === "sonuc" ? "?" : "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    case "yazmac":
      return (
        <div className="pb-et-sira">
          {x.y.map((y) => {
            const parcali = /^[ABCD]X$/.test(y.ad);
            return (
              <div
                key={y.ad}
                className={parcali ? "pb-et-yazmac" : "pb-et-kutu"}
                data-u={y.ad}
                data-rol={(!y.yarim && y.rol) || undefined}
              >
                {parcali ? (
                  <>
                    <b>{y.ad}</b>
                    {(["H", "L"] as const).map((p) => (
                      <span
                        key={p}
                        data-u={y.ad[0] + p}
                        data-rol={(y.yarim === p && y.rol) || undefined}
                      >
                        <small>{y.ad[0] + p}</small>
                        {hex(p === "H" ? y.v >> 8 : y.v & 255, 2)}
                      </span>
                    ))}
                  </>
                ) : (
                  <>
                    <span>{y.ad}</span>
                    <strong>{`${hex(y.v, 4)}h`}</strong>
                  </>
                )}
                {y.rol && (
                  <em>
                    {`${y.yarim ? `${y.ad[0]}${y.yarim}: ` : ""}${ROL_YAZISI[y.rol]}`}
                  </em>
                )}
              </div>
            );
          })}
        </div>
      );
    case "bayrak":
      return (
        <dl className="pb-et-bayrak">
          {(x.ad ?? BAYRAKLAR).map((b) => {
            const v = x.v?.[b];
            return (
              <div key={b} data-etkin={v === 1 || undefined}>
                <dt>
                  {b}
                  <strong>{v === null ? "?" : (v ?? "–")}</strong>
                </dt>
                <dd>{v === null ? "Tanımsız" : BAYRAK_ANLAMI[b]}</dd>
              </div>
            );
          })}
        </dl>
      );
    case "izgara":
      return (
        <figure className="pb-et-grup">
          <figcaption>{x.ad}</figcaption>
          <div className="pb-et-izgara">
            {x.r.map((r, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: satır sırası sabit
              <div key={i}>
                {r.map((v, j) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabit
                    key={j}
                    data-etkin={(x.e?.[0] === i && x.e[1] === j) || undefined}
                  >
                    {v === " " ? "␣" : v}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </figure>
      );
    case "yol":
      return (
        <figure className="pb-et-grup">
          <figcaption>{x.ad}</figcaption>
          <ol className="pb-et-yol">
            {x.o.map((o, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: yol sırası sabit
              <li key={i} data-durum={o.d ?? undefined}>
                <code>{o.m}</code>
                {o.d && <em>{o.yazi ?? ISARET_YAZISI[o.d]}</em>}
              </li>
            ))}
          </ol>
        </figure>
      );
    case "cikti":
      return (
        <div className="pb-et-cikti">
          <span>Program çıktısı</span>
          <pre>{x.v || " "}</pre>
        </div>
      );
    case "not":
      return <p className="pb-et-dipnot">{x.v}</p>;
  }
}

/** Bir adımdaki parçalar, yukarıdan aşağıya. */
export function Parcalar({ l }: { l: Parca[] }) {
  return l.map((x, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: parça sırası konuda sabittir
    <Tek key={i} x={x} />
  ));
}
