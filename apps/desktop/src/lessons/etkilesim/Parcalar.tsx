import { cev, cevAd } from "../../dil";
import { BAYRAKLAR } from "./asm";
import type { Cizgi, Parca, Rol, TabloParcasi } from "./parca";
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
  bilinmez: "bilinmiyor",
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
          {t.g && <th scope="col">{cev("Grup")}</th>}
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
            <td colSpan={Math.max(1, t.s.length + (t.g ? 1 : 0))} data-bos>
              {t.bos ?? cev("Henüz satır yok")}
            </td>
          </tr>
        )}
        {t.r.map((r, i) => (
          <tr
            // biome-ignore lint/suspicious/noArrayIndexKey: satır sırası sabit
            key={i}
            data-durum={t.d?.[i] ?? undefined}
            data-grup={t.g?.[i] ?? undefined}
          >
            {t.g && (
              <th scope="row" className="pb-et-grupno">
                {t.g[i] === null || t.g[i] === undefined
                  ? "–"
                  : `${(t.g[i] ?? 0) + 1}. grup`}
              </th>
            )}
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

const SATIR = 30;
/** Satır yükseklikleri sabit olduğu için çizgilerin yeri ölçülmeden, satır sırasından bulunur. */
function Esle({ x }: { x: Extract<Parca, { t: "esle" }> }) {
  const y = (i: number) => (i + 2.5) * SATIR;
  const n = Math.max(x.sol.r.length, x.sag.r.length) + 2;
  const esli = x.c.filter((c) => c.a !== null && c.b !== null).length;
  const tek = x.c.length - esli;
  /** Belirgin çizgi ve yazılı uç üstte çizilir. */
  const oncelik = (c: Cizgi) =>
    (c.e ? 1 : 0) + (c.a === null || c.b === null ? 2 : 0);
  return (
    <div className="pb-et-esle">
      <Tablo t={x.sol} />
      <svg
        viewBox={`0 0 120 ${n * SATIR}`}
        style={{ height: `calc(${n} * var(--satir))` }}
        role="img"
        aria-label={`${cev("{0} bağlantı çizgisi", esli)}${tek ? cev(", {0} satırın eşi yok", tek) : ""}.`}
      >
        <defs>
          <marker
            id="pb-et-esle-ok"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="9"
            markerHeight="9"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" />
          </marker>
        </defs>
        {[...x.c]
          .sort((p, q) => oncelik(p) - oncelik(q))
          .map((c) => {
            const k = `${c.a}-${c.b}`;
            if (c.a !== null && c.b !== null)
              return (
                <path
                  key={k}
                  data-etkin={c.e || undefined}
                  d={`M4 ${y(c.a)}C50 ${y(c.a)} 66 ${y(c.b)} 114 ${y(c.b)}`}
                />
              );
            const sol = c.a !== null;
            const yy = y((sol ? c.a : c.b) ?? 0);
            return (
              <g key={k} data-tek data-etkin={c.e || undefined}>
                <path d={sol ? `M4 ${yy}H34` : `M116 ${yy}H86`} />
                <text x={sol ? 38 : 82} y={yy} data-sag={!sol || undefined}>
                  {cev("eşi yok")}
                </text>
              </g>
            );
          })}
      </svg>
      <Tablo t={x.sag} />
    </div>
  );
}

/** İşlemler solda, kaynaklar sağda: düz çizgi tutulan, kesik çizgi beklenen kilittir. */
function Bekle({ x }: { x: Extract<Parca, { t: "bekle" }> }) {
  const y = (n: number) => 58 + n * 140;
  // Tutulan kilidin oku dışta, beklenenin oku içte kalır; oklar üst üste binmez.
  const kay = (n: number, tut: boolean) => y(n) + (tut === !n ? -14 : 14);
  return (
    <figure className="pb-et-grup">
      <figcaption>{x.ad}</figcaption>
      <svg
        className="pb-et-akis pb-et-bekle"
        data-ok
        viewBox="0 0 760 256"
        role="img"
        aria-label={`${x.ok.map((o) => `${x.islem[o.i]?.ad} ${x.kaynak[o.k]} kilidini ${o.tur}`).join(". ") || "Hiçbir kilit tutulmuyor"}.${x.dongu ? " Bekleme döngüsü var." : ""}`}
      >
        <defs>
          <marker
            id="pb-et-ok"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="14"
            markerHeight="14"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" />
          </marker>
        </defs>
        {x.ok.map((o) => {
          const tut = o.tur === "tutuyor";
          // Kilidi tutan işleme kaynaktan, istenen kilide işlemden ok çıkar.
          const [p, q] = [kay(o.i, tut), kay(o.k, tut)];
          return (
            <g key={`${o.i}${o.k}${o.tur}`} data-bekle={!tut || undefined}>
              <path d={tut ? `M520 ${q}L244 ${p}` : `M240 ${p}L516 ${q}`} />
              <text
                data-yol
                data-etkin={!tut || undefined}
                x={tut ? 380 : 310}
                y={tut ? p + (o.i ? 18 : -16) : p + (q - p) * 0.25}
              >
                {o.tur}
              </text>
            </g>
          );
        })}
        {x.islem.map((s, i) => (
          <g key={s.ad} data-etkin={s.d === "etkin" || undefined}>
            <rect x="20" y={y(i) - 36} width="220" height="72" rx="36" />
            <text x="130" y={y(i) - 11}>
              {s.ad}
            </text>
            <text data-yol x="130" y={y(i) + 14}>
              {s.v}
            </text>
          </g>
        ))}
        {x.kaynak.map((k, i) => (
          <g key={k}>
            <rect x="520" y={y(i) - 32} width="220" height="64" rx="6" />
            <text x="630" y={y(i) + 1}>
              {k}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

function Agac({ x }: { x: Extract<Parca, { t: "agac" }> }) {
  const kat = Math.max(...x.o.map((o) => o.y)) + 1;
  const yatay = (o: { x: number }) => o.x * 7.6;
  const dikey = (o: { y: number }) => 32 + o.y * 92;
  return (
    <figure className="pb-et-grup">
      <figcaption>{x.ad}</figcaption>
      <svg
        className="pb-et-akis pb-et-agac"
        viewBox={`0 0 760 ${kat * 92 - 14}`}
        role="img"
        aria-label={`${x.ad}. ${x.o.map((o) => `${o.v}${o.d ? `: ${cevAd(ISARET_YAZISI[o.d])}` : ""}`).join(", ")}.`}
      >
        {x.o.map((o, i) => {
          const u = o.ust === undefined ? undefined : x.o[o.ust];
          return (
            u && (
              <path
                // biome-ignore lint/suspicious/noArrayIndexKey: düğüm sırası sabit
                key={i}
                data-etkin={(o.d && o.d !== "elendi" && u.d) || undefined}
                d={`M${yatay(u)} ${dikey(u)}L${yatay(o)} ${dikey(o)}`}
              />
            )
          );
        })}
        {x.o.map((o, i) => {
          const w = o.w ?? 84;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: düğüm sırası sabit
            <g key={i} data-durum={o.d ?? undefined}>
              <rect
                x={yatay(o) - w / 2}
                y={dikey(o) - 26}
                width={w}
                height="52"
                rx={o.w ? 6 : 26}
              />
              <text x={yatay(o)} y={o.alt ? dikey(o) - 8 : dikey(o) + 1}>
                {o.v}
              </text>
              {o.alt && (
                <text data-yol x={yatay(o)} y={dikey(o) + 13}>
                  {o.alt}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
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
              <strong>{k.v ?? cev("yok")}</strong>
              {k.alt && <small>{k.alt}</small>}
              {k.rol && <em>{cevAd(ROL_YAZISI[k.rol])}</em>}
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
                data-soluk={o.soluk || undefined}
              >
                {o.v === " " ? "␣" : (o.v ?? "·")}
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
    case "esle":
      return <Esle x={x} />;
    case "bekle":
      return <Bekle x={x} />;
    case "agac":
      return <Agac x={x} />;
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
                    {`${y.yarim ? `${y.ad[0]}${y.yarim}: ` : ""}${cevAd(ROL_YAZISI[y.rol])}`}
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
                <dd>
                  {cevAd(v === null ? "Tanımsız" : (BAYRAK_ANLAMI[b] ?? b))}
                </dd>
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
                    data-gezildi={
                      x.z?.some(([a, b]) => a === i && b === j) || undefined
                    }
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
                {o.d && <em>{o.yazi ?? cevAd(ISARET_YAZISI[o.d])}</em>}
              </li>
            ))}
          </ol>
        </figure>
      );
    case "yigin":
      return (
        <figure className="pb-et-grup">
          <figcaption>{x.ad}</figcaption>
          <ol className="pb-et-cagri">
            {!x.o.length && <li data-bos>{cevAd("Boş")}</li>}
            {x.o.map((o, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: alttaki kaydın yeri sabittir
              <li key={x.o.length - i} data-durum={o.d ?? undefined}>
                <code>{o.ad}</code>
                <span>{o.v}</span>
              </li>
            ))}
          </ol>
        </figure>
      );
    case "bag":
      return (
        <figure className="pb-et-grup">
          <figcaption>{x.ad}</figcaption>
          <ol className="pb-et-bag">
            {x.o.map((o) => (
              <li key={o.ad}>
                <div className="pb-et-kutu" data-rol={o.rol ?? undefined}>
                  <span>{o.ad}</span>
                  <strong>{o.v ?? cev("yok")}</strong>
                  {o.rol && <em>{cevAd(ROL_YAZISI[o.rol])}</em>}
                </div>
                {o.ok !== undefined && (
                  <span className="pb-et-ok">
                    <small>{o.ok}</small>
                    <span aria-hidden="true">→</span>
                  </span>
                )}
              </li>
            ))}
            {x.son && <li className="pb-et-bagson">{x.son}</li>}
          </ol>
        </figure>
      );
    case "sema":
      return (
        <figure className="pb-et-grup">
          <figcaption>{x.ad}</figcaption>
          <div className="pb-et-sira">
            {x.l.map((t) => (
              <div
                key={t.ad}
                className="pb-et-sema"
                data-etkin={t.e || undefined}
              >
                <strong>{t.ad}</strong>
                <ul>
                  {t.s.map((s) => (
                    <li key={s.ad} data-anahtar={s.a}>
                      {s.ad}
                      {s.a && <em>{s.a}</em>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {x.b.length > 0 && (
            <ul className="pb-et-semabag" aria-label={cev("Bağlantılar")}>
              {x.b.map((b) => (
                <li key={b}>
                  <code>{b}</code>
                </li>
              ))}
            </ul>
          )}
        </figure>
      );
    case "cikti":
      return (
        <div className="pb-et-cikti">
          <span>{cev("Program çıktısı")}</span>
          <pre>{x.v || " "}</pre>
        </div>
      );
    case "cubuk": {
      const enCok = Math.max(1, ...x.o.map((o) => o.v));
      return (
        <figure className="pb-et-grup pb-et-cubuk">
          <figcaption>{x.ad}</figcaption>
          <ul>
            {x.o.map((o) => (
              <li key={o.ad} data-etkin={o.e || undefined}>
                <span>{o.ad}</span>
                <i aria-hidden="true">
                  <b style={{ width: `${(o.v / enCok) * 100}%` }} />
                </i>
                <strong>{o.v}</strong>
              </li>
            ))}
          </ul>
        </figure>
      );
    }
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
