import { useState } from "react";
import { cev } from "../dil";
import {
  dalgaNoktalari,
  hizliDalga,
  type Nokta,
  type Olculer,
  olc,
  yol,
} from "./dalga";
import { sayiYaz } from "./parcalar";
import type { Bacaklar } from "./tip";
import type { IzNoktasi } from "./useArduino";

const [G, Y, BOLME] = [600, 240, 10];
const KANAL_RENGI = ["var(--accent)", "#e0a030"];
const bacakAdi = (n: number) => (n > 13 ? `A${n - 14}` : `D${n}`);
const sureYaz = (ms: number) =>
  ms < 1000 ? `${sayiYaz(ms)} ms` : `${sayiYaz(ms / 1000)} s`;

/** Zaman eksenli ölçüm: bacak düzeylerinin son saniyeleri ya da PWM, servo ve ses sinyalinin yakından görünüşü (0128). */
export function Osiloskop(p: {
  iz: IzNoktasi[];
  bacaklar: Bacaklar;
  calisiyor: boolean;
}) {
  const [kanal, setKanal] = useState<[number | "", number | ""]>(["", ""]);
  const [zaman, setZaman] = useState(200);
  const [volt, setVolt] = useState(1);
  const [donuk, setDonuk] = useState<{
    iz: IzNoktasi[];
    bacaklar: Bacaklar;
  } | null>(null);
  const { iz, bacaklar } = donuk ?? p;
  const bilinen = [
    ...new Set(iz.flatMap((n) => Object.keys(n.v).map(Number))),
  ].sort((a, b) => a - b);
  const secilen: (number | "")[] = [
    kanal[0] === "" ? (bilinen[0] ?? "") : kanal[0],
    kanal[1],
  ];
  const sure = zaman * BOLME;
  const son = Math.max(sure, iz.at(-1)?.ms ?? 0);
  const bas = son - sure;
  const kanallar = secilen.map((no) => {
    if (no === "") return null;
    const d = hizliDalga(no, bacaklar[no]);
    // 5 ms/bölme ve altında dalganın kendisi, üstünde kaydedilen düzey çizilir.
    const yakin = zaman <= 5;
    let l: Nokta[];
    if (yakin && d)
      l = dalgaNoktalari(d, sure).map((n) => ({ ...n, ms: n.ms + bas }));
    else {
      const hepsi = iz.map((n) => ({
        ms: n.ms,
        v: n.v[no] == null ? null : (n.v[no] as number) * 5,
      }));
      // Ekranın solundaki düzey, pencereden önceki son kayıttan gelir.
      const i = hepsi.filter((n) => n.ms <= bas).length - 1;
      l = hepsi
        .slice(Math.max(0, i))
        .map((n) => ({ ...n, ms: Math.max(bas, n.ms) }));
    }
    return { no, d, yakin, l, o: olc(l, son) };
  });
  // 0 V alttan bir bölme yukarıdadır; dikeyde sekiz bölme vardır.
  const yeri = (v: number) => Y - Y / 8 - (v / volt) * (Y / 8);
  const xi = (ms: number) => ((ms - bas) / sure) * G;
  const olcum = (no: number, d: (typeof kanallar)[0], o: Olculer | null) =>
    !o
      ? cev("{0}: boşta, ölçülecek gerilim yok.", bacakAdi(no))
      : [
          `${bacakAdi(no)}: ${cev("en az {0} V, en çok {1} V, ortalama {2} V", sayiYaz(o.enAz), sayiYaz(o.enCok), sayiYaz(o.ortalama))}`,
          d?.d && !d.yakin
            ? cev(
                "{0} Hz sinyal bu zaman ölçeğinde ortalama düzey olarak görünür; yakından bakmak için 1 ms seç",
                sayiYaz(d.d.f),
              )
            : o.siklik !== null &&
              `${cev("frekans {0} Hz, periyot {1}", sayiYaz(o.siklik), sureYaz(1000 / o.siklik))}, ${cev("görev döngüsü %{0}", Math.round((o.gorev ?? 0) * 100))}`,
        ]
          .filter(Boolean)
          .join("; ");
  const sec = (i: 0 | 1, ad: string) => (
    <label>
      {ad}{" "}
      <select
        className="pb-input"
        value={secilen[i]}
        onChange={(e) => {
          const y: typeof kanal = [...kanal];
          y[i] = e.target.value === "" ? "" : Number(e.target.value);
          setKanal(y);
        }}
      >
        <option value="">{i ? cev("kapalı") : cev("bacak seç")}</option>
        {bilinen.map((n) => (
          <option key={n} value={n}>
            {bacakAdi(n)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <section className="pb-dv-osilo" aria-label={cev("Osiloskop")}>
      <div className="pb-dv-osilo-ayar">
        {sec(0, cev("1. kanal"))}
        {sec(1, cev("2. kanal"))}
        <label>
          {cev("Zaman / bölme")}{" "}
          <select
            className="pb-input"
            value={zaman}
            onChange={(e) => setZaman(Number(e.target.value))}
          >
            {[0.5, 1, 5, 20, 50, 100, 200, 500, 1000].map((n) => (
              <option key={n} value={n}>
                {sureYaz(n)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {cev("Gerilim / bölme")}{" "}
          <select
            className="pb-input"
            value={volt}
            onChange={(e) => setVolt(Number(e.target.value))}
          >
            {[0.5, 1, 2, 5].map((n) => (
              <option key={n} value={n}>{`${sayiYaz(n)} V`}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="pb-button"
          aria-pressed={!!donuk}
          disabled={!iz.length}
          onClick={() =>
            setDonuk(donuk ? null : { iz: p.iz, bacaklar: p.bacaklar })
          }
        >
          {donuk ? cev("Devam et") : cev("Ekranı dondur")}
        </button>
      </div>
      <svg
        viewBox={`0 0 ${G} ${Y}`}
        role="img"
        aria-label={kanallar
          .flatMap((k) => (k ? [olcum(k.no, k, k.o)] : []))
          .join(". ")}
      >
        <clipPath id="pb-osilo-alan">
          <rect width={G} height={Y} />
        </clipPath>
        <path
          className="pb-dv-osilo-izgara"
          d={[
            ...Array.from(
              { length: BOLME + 1 },
              (_, i) => `M${(i * G) / BOLME} 0V${Y}`,
            ),
            ...Array.from({ length: 9 }, (_, i) => `M0 ${(i * Y) / 8}H${G}`),
          ].join("")}
        />
        <path className="pb-dv-osilo-sifir" d={`M0 ${yeri(0)}H${G}`} />
        <text x={4} y={yeri(0) - 4}>
          0 V
        </text>
        <g clipPath="url(#pb-osilo-alan)">
          {kanallar.map(
            (k, i) =>
              k && (
                <path
                  // biome-ignore lint/suspicious/noArrayIndexKey: iki sabit kanal vardır
                  key={i}
                  className="pb-dv-osilo-iz"
                  style={{ stroke: KANAL_RENGI[i] }}
                  strokeDasharray={i ? "7 3" : undefined}
                  d={yol(k.l, son, xi, yeri)}
                />
              ),
          )}
        </g>
      </svg>
      {iz.length ? (
        <ul>
          {kanallar.map(
            (k, i) =>
              k && (
                // biome-ignore lint/suspicious/noArrayIndexKey: iki sabit kanal vardır
                <li key={i} style={{ borderColor: KANAL_RENGI[i] }}>
                  {olcum(k.no, k, k.o)}
                </li>
              ),
          )}
        </ul>
      ) : (
        <p>
          {p.calisiyor
            ? cev("İlk ölçüm bekleniyor.")
            : cev("Ölçüm için programı derleyip çalıştır.")}
        </p>
      )}
      <details>
        <summary>{cev("Osiloskopla üç programı karşılaştır")}</summary>
        <ul>
          <li>
            {cev(
              "delay(500) ile yanıp sönen LED: 200 ms/bölme seç. Çizgi yarım saniye 5 V’ta, yarım saniye 0 V’ta durur; periyot 1 saniyedir. Beklerken kart başka satır çalıştırmaz: 2. kanalda buton bacağını izlersen basışı görürsün, program ise bekleme bitince fark eder.",
            )}
          </li>
          <li>
            {cev(
              "millis() ile yanıp sönen LED: çizgi delay ile aynıdır. Fark çizgide değil, 2. kanaldadır: program beklemediği için butona hemen yanıt verir.",
            )}
          </li>
          <li>
            {cev(
              "analogWrite(9, 128) ile yarı parlak LED: 1 ms/bölme seç. Bacak 2,5 V vermez; saniyede yaklaşık 490 kez 5 V ile 0 V arasında gidip gelir. Zamanın yarısı 5 V olduğu için ortalama 2,5 V’a yakındır. Buna PWM denir.",
            )}
          </li>
        </ul>
      </details>
      <p className="pb-dv-varsayim">
        {cev(
          "Uzun ölçeklerde benzetimin kaydettiği düzeyler çizilir. 5 ms ve altında PWM, servo ve ses sinyali, programın verdiği oran ile Uno’nun sabit frekansından (490 ya da 980 Hz, servo 50 Hz) çizilir; kenar eğimi, gürültü ve kablo etkisi hesaplanmaz.",
        )}
      </p>
    </section>
  );
}
