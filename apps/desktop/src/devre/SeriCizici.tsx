import { cev } from "../dil";
import { sayiYaz } from "./parcalar";
import { CIZIM_NOKTASI, seriler } from "./seriCizim";

const EN = 460;
const BOY = 130;
/** Seri çizici: yazılan sayıların son 120 satırı. Ekran okuyucu için son, en az ve en çok değer yazıyla da verilir. */
export function SeriCizici(p: { metin: string }) {
  const l = seriler(p.metin);
  if (!l.length)
    return (
      <p className="pb-dv-varsayim">
        {cev(
          "Çizilecek sayı yok. Programında Serial.println(değer); yaz; her satır grafikte bir noktadır.",
        )}
      </p>
    );
  const hepsi = l.flatMap((s) => s.v.filter((n): n is number => n !== null));
  const [az, cok] = [Math.min(...hepsi), Math.max(...hepsi)];
  const aralik = cok - az || 1;
  const y = (n: number) => 6 + (1 - (n - az) / aralik) * (BOY - 12);
  const x = (i: number) => (i / (CIZIM_NOKTASI - 1)) * EN;
  return (
    <figure className="pb-dv-cizici">
      <div>
        <span>{sayiYaz(cok)}</span>
        <span>{sayiYaz(az)}</span>
      </div>
      <svg
        viewBox={`0 0 ${EN} ${BOY}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {l.map((s, i) => {
          let once = false;
          const d = s.v
            .map((n, j) => {
              if (n === null) {
                once = false;
                return "";
              }
              const r = `${once ? "L" : "M"}${x(j).toFixed(1)} ${y(n).toFixed(1)}`;
              once = true;
              return r;
            })
            .join("");
          // biome-ignore lint/suspicious/noArrayIndexKey: dizinin yeri satırdaki sırasıdır
          return <path key={i} d={d} data-seri={i} />;
        })}
      </svg>
      <figcaption>
        <ul>
          {l.map((s, i) => {
            const v = s.v.filter((n): n is number => n !== null);
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: dizinin yeri satırdaki sırasıdır
              <li key={i} data-seri={i}>
                {cev(
                  "{0}: son {1}, en az {2}, en çok {3}",
                  s.ad || cev("{0}. sayı", i + 1),
                  sayiYaz(v.at(-1) ?? 0),
                  sayiYaz(Math.min(...v)),
                  sayiYaz(Math.max(...v)),
                )}
              </li>
            );
          })}
        </ul>
      </figcaption>
    </figure>
  );
}
