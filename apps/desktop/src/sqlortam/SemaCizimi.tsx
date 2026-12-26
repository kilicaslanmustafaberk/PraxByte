import { cev } from "../dil";
import { iliskiler, KUTU, semaYerlesimi } from "./duzen.ts";
import type { TabloBilgisi } from "./motor.ts";

/** Açık veritabanının gerçek yabancı anahtarlarından çizilen ilişki şeması. */
export function SemaCizimi({ tablolar }: { tablolar: TabloBilgisi[] }) {
  const { kutular, en, boy } = semaYerlesimi(tablolar);
  const baglar = iliskiler(tablolar);
  if (!kutular.length) return <p>{cev("Gösterilecek tablo yok.")}</p>;
  return (
    <>
      <p>
        {cev(
          "Çizgi, yabancı anahtarı (FK) işaret ettiği tabloya bağlar. Bir tabloyu öbürüyle JOIN ederken bu sütunları eşleştirirsin.",
        )}
      </p>
      <section
        className="pb-so-sema"
        aria-label={cev("Tablo ilişkileri")}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: geniş şema klavyeyle de kaydırılabilsin
        tabIndex={0}
      >
        {/* Aynı bilgi altta liste olarak da yazar. */}
        <svg
          width={en}
          height={boy}
          viewBox={`0 0 ${en} ${boy}`}
          aria-hidden="true"
        >
          {baglar.map((b) => {
            const a = kutular.find((k) => k.ad === b.tablo);
            const h = kutular.find((k) => k.ad === b.hedef);
            if (!a || !h) return null;
            const yer = (k: typeof a, ad: string) =>
              k.y +
              KUTU.bas +
              (Math.max(
                0,
                k.sutunlar.findIndex((s) => s.ad === ad),
              ) +
                0.5) *
                KUTU.satir;
            const [y1, y2] = [yer(a, b.sutun), yer(h, b.hedefSutun)];
            const sagda = a.x > h.x;
            const x1 = sagda ? a.x : a.x + KUTU.en;
            const x2 = h.x + KUTU.en;
            // Aynı sütundaki ya da kendine bağlanan tabloda çizgi sağdan dolaşır.
            const orta = sagda ? x1 - 24 : Math.max(x1, x2) + 16;
            return (
              <g key={`${b.tablo}.${b.sutun}`} className="pb-so-bag">
                <path d={`M${x1} ${y1}H${orta}V${y2}H${x2}`} />
                <circle cx={x2} cy={y2} r={4} />
              </g>
            );
          })}
          {kutular.map((k) => (
            <g key={k.ad} transform={`translate(${k.x} ${k.y})`}>
              <rect
                className="pb-so-kutu"
                width={KUTU.en}
                height={k.boy}
                rx={6}
              />
              <text className="pb-so-tablo-adi" x={10} y={19}>
                {k.ad}
              </text>
              {k.sutunlar.map((s, n) => (
                <text
                  key={s.ad}
                  x={10}
                  y={KUTU.bas + n * KUTU.satir + 16}
                  data-tur={s.tur}
                >
                  <tspan className="pb-so-tur">{s.tur}</tspan>
                  <tspan x={38}>{s.ad}</tspan>
                </text>
              ))}
            </g>
          ))}
        </svg>
      </section>
      {baglar.length ? (
        <ul>
          {baglar.map((b) => (
            <li key={`${b.tablo}.${b.sutun}`}>
              <code>
                {b.tablo}.{b.sutun}
              </code>
              {" → "}
              <code>
                {b.hedef}.{b.hedefSutun}
              </code>
            </li>
          ))}
        </ul>
      ) : (
        <p>{cev("Bu veritabanında tablolar arasında yabancı anahtar yok.")}</p>
      )}
    </>
  );
}
