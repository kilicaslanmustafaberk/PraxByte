import { cev } from "../dil";
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { iliskiler, katmanlar, type Veritabani } from "./veritabanlari.ts";

const EN = 158;
const BASLIK = 30;
const SATIR = 22;
const BOSLUK_X = 76;
const BOSLUK_Y = 28;
const PAY = 16;

/** Tabloların kutuları ile yabancı anahtar çizgileri; altında aynı bilgi yazıyla durur. */
export function Sema(props: {
  vt: Veritabani;
  secili: string | null;
  onSec: (tablo: string) => void;
}) {
  const { vt, secili } = props;
  const k = katmanlar(vt.tablolar);
  const boy = (t: Tablo) => BASLIK + t.sutunlar.length * SATIR + 6;
  const yuksek = Math.max(
    ...k.map((x) => x.reduce((a, t) => a + boy(t) + BOSLUK_Y, -BOSLUK_Y)),
  );
  const yer = new Map<string, { x: number; y: number; t: Tablo }>();
  k.forEach((kat, i) => {
    const top = kat.reduce((a, t) => a + boy(t) + BOSLUK_Y, -BOSLUK_Y);
    let y = PAY + (yuksek - top) / 2;
    for (const t of kat) {
      yer.set(t.ad, { x: PAY + i * (EN + BOSLUK_X), y, t });
      y += boy(t) + BOSLUK_Y;
    }
  });
  const satirY = (ad: string, s: string) => {
    const p = yer.get(ad);
    if (!p) return 0;
    const n = p.t.sutunlar.findIndex((x) => x.ad === s);
    return p.y + BASLIK + n * SATIR + SATIR / 2;
  };
  const il = iliskiler(vt.tablolar);
  // Aynı aralıktan geçen çizgiler karışmasın diye her ana tablo sütunu ayrı dikey şerit alır.
  const seritler = new Map<number, string[]>();
  const serit = (x: number, ad: string) => {
    const l = seritler.get(x) ?? [];
    if (!l.includes(ad)) l.push(ad);
    seritler.set(x, l);
    return x - 27 - l.indexOf(ad) * 10;
  };
  const en = PAY * 2 + k.length * (EN + BOSLUK_X) - BOSLUK_X + 30;
  return (
    <div className="pb-sg-sema">
      <div className="pb-sql-kaydir">
        <svg
          viewBox={`0 0 ${en} ${yuksek + PAY * 2}`}
          style={{ width: en }}
          role="img"
          aria-label={cev(
            "{0} veritabanının ilişki şeması. Ayrıntılar aşağıdaki listede.",
            vt.ad,
          )}
        >
          {il.map((x) => {
            const a = yer.get(x.ana);
            const c = yer.get(x.cocuk);
            if (!a || !c) return null;
            const kendi = x.ana === x.cocuk;
            const x1 = a.x + EN;
            const y1 = satirY(x.ana, x.pk);
            const x2 = kendi ? c.x + EN : c.x;
            const y2 = satirY(x.cocuk, x.fk);
            const orta = kendi ? x1 + 26 : serit(x2, x.ana);
            return (
              <g
                key={`${x.cocuk}.${x.fk}`}
                className="pb-sg-cizgi"
                data-secili={
                  secili === x.ana || secili === x.cocuk || undefined
                }
              >
                <path d={`M${x1} ${y1} H${orta} V${y2} H${x2}`} />
                <text x={x1 + 5} y={y1 - 4}>
                  1
                </text>
                <text
                  x={kendi ? x2 + 5 : x2 - 5}
                  y={y2 - 4}
                  textAnchor={kendi ? "start" : "end"}
                >
                  {cev("çok")}
                </text>
              </g>
            );
          })}
          {[...yer.values()].map(({ x, y, t }) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: fare kısayolu; aynı seçim soldaki düğmelerde klavyeyle yapılır
            <g
              key={t.ad}
              className="pb-sg-kutu"
              data-secili={secili === t.ad || undefined}
              onClick={() => props.onSec(t.ad)}
            >
              <rect x={x} y={y} width={EN} height={boy(t)} rx={6} />
              <text x={x + 10} y={y + 20} className="pb-sg-kutu-ad">
                {t.ad}
              </text>
              {t.sutunlar.map((s, n) => (
                <text
                  key={s.ad}
                  x={x + 10}
                  y={y + BASLIK + n * SATIR + 15}
                  data-tur={s.anahtar}
                >
                  {`${s.anahtar ? `${s.anahtar} ` : ""}${s.ad}`}
                </text>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <h3>{cev("İlişkiler")}</h3>
      <ul>
        {il.map((x) => (
          <li key={`${x.cocuk}.${x.fk}`}>
            <code>{`${x.cocuk}.${x.fk}`}</code> {cev("sütunu")}{" "}
            <code>{`${x.ana}.${x.pk}`}</code> {cev("değerini gösterir.")}{" "}
            {x.ana === x.cocuk
              ? cev("Tablo kendisine bağlıdır.")
              : cev(
                  "Bir {0} satırına birden çok {1} satırı bağlanabilir (1-çok).",
                  x.ana,
                  x.cocuk,
                )}
            {x.bos ? cev(" Boş (NULL) kalabilir.") : ""}
          </li>
        ))}
        {vt.araTablolar.map(([ara, a, b]) => (
          <li key={ara}>
            <code>{a}</code> {cev("ile")} <code>{b}</code>{" "}
            {cev("arasında çok-çok ilişki vardır; bunu")} <code>{ara}</code>{" "}
            {cev("ara tablosu kurar.")}
          </li>
        ))}
      </ul>
    </div>
  );
}
