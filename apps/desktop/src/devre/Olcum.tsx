import { useState } from "react";
import { getSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { El3B } from "./El3B";
import { KART_BILGISI } from "./kartBilgisi";
import { akimYaz, buyukSayi, COKLU_LED, PARCALAR, sayiYaz } from "./parcalar";
import type { Bacaklar, Cozum, Parca } from "./tip";
import type { ArduinoDurumu } from "./useArduino";

const DOGRUSAL = new Set(["direnc", "pot", "ldr"]);

/** Seçili parçanın gerilim, akım, güç ve uygunsa direnç değerleri; hesabın varsayımı da yazılır. */
export function ParcaOlcumu(p: { p: Parca; cozum: Cozum | null }) {
  const { p: x, cozum } = p;
  if (x.tur === "arduino") return null;
  const s = cozum?.parcalar[x.id];
  if (!s)
    return (
      <p className="pb-dv-varsayim">
        {cev("Gerilim, akım ve güç değerleri devre çalışırken görünür.")}
      </p>
    );
  // Pil akımı dışarı verir; ekranda verdiği akım artı yazılır.
  const akim = x.tur === "pil" ? -s.akim : s.akim;
  const renkler = COKLU_LED[x.tur];
  const guc = renkler
    ? renkler.reduce((t, [u]) => {
        const r = cozum?.parcalar[`${x.id}.${u}`];
        return t + (r ? r.akim * r.gerilim : 0);
      }, 0)
    : Math.abs(s.akim * s.gerilim);
  return (
    <>
      <dl className="pb-dv-olcumler">
        <div>
          <dt>{cev("Gerilim")}</dt>
          <dd>{`${sayiYaz(s.gerilim)} V`}</dd>
        </div>
        <div>
          <dt>{cev("Akım")}</dt>
          <dd>{akimYaz(akim)}</dd>
        </div>
        <div>
          <dt>{cev("Güç")}</dt>
          <dd>{guc < 1 ? `${sayiYaz(guc * 1000)} mW` : `${sayiYaz(guc)} W`}</dd>
        </div>
        {DOGRUSAL.has(x.tur) && x.tur !== "pot" && Math.abs(s.akim) > 1e-9 && (
          <div>
            <dt>{cev("Direnç")}</dt>
            <dd>{`${buyukSayi(Math.round(Math.abs(s.gerilim / s.akim)))}Ω`}</dd>
          </div>
        )}
      </dl>
      <p className="pb-dv-varsayim">
        {DOGRUSAL.has(x.tur)
          ? cev(
              "Direnç doğrusaldır: V = I × R. Hesapta sıcaklık ve üretim sapması yoktur.",
            )
          : x.tur === "led" || renkler
            ? cev(
                "Basitleştirilmiş model: LED eşik geriliminin altında kapalı, üstünde sabit gerilim ve 10 Ω kabul edilir. Gerçek LED’in akımı eğri biçimde artar; direnci tek bir sayı değildir.",
              )
            : x.tur === "diyot" || x.tur === "transistor"
              ? cev(
                  "Basitleştirilmiş model: eşik 0,7 V, transistör kazancı 100 kabul edilir. Gerçek parçada ikisi de akımla ve sıcaklıkla değişir.",
                )
              : x.tur === "motor"
                ? cev(
                    "Basitleştirilmiş model: motor 30 Ω’luk sabit bir yüktür ve hızı gerilimle orantılıdır. Gerçek motor kalkışta daha çok akım çeker, yüke göre yavaşlar.",
                  )
                : x.tur === "role"
                  ? cev(
                      "Basitleştirilmiş model: bobin 70 Ω’dur ve 3,5 V’un üstünde çeker. Çekme süresi ve kontak sıçraması yoktur.",
                    )
                  : x.tur === "pil"
                    ? cev("Pilin iç direnci 0,5 Ω kabul edilir; pil tükenmez.")
                    : cev(
                        "Değerler benzetimin hesabıdır, gerçek bir ölçüm değildir.",
                      )}
      </p>
    </>
  );
}

/** Bileşen kartı: görev, uçların anlamı ve sık yapılan bağlantı hataları. */
export function BilesenKarti(p: { p: Parca; onDers: (id: string) => void }) {
  const b = PARCALAR[p.p.tur];
  const k = KART_BILGISI[p.p.tur];
  return (
    <details className="pb-dv-kart-bilgi">
      <summary>{cev("Bu parça nasıl bağlanır?")}</summary>
      <p>{k.gorev}</p>
      {p.p.tur !== "arduino" && (
        <>
          <h3>{cev("Uçları")}</h3>
          <dl>
            {b.uclar.map((u) => (
              <div key={u.ad}>
                <dt>{u.ad}</dt>
                <dd>{u.uzun}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <h3>{cev("Sık yapılan bağlantı hataları")}</h3>
      <ul>
        {k.hatalar.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      {k.ders && (
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => p.onDers(k.ders as string)}
        >
          {cev("Bu konunun dersini aç")}
        </button>
      )}
    </details>
  );
}

const bacakAdi = (no: number) => (no > 13 ? `A${no - 14}` : `${no}`);
/** Programın o andaki hâli: setup ya da kaçıncı loop, çalışan satır, delay payı. */
export function ProgramDurumu(p: {
  d: ArduinoDurumu;
  onSatir: (n: number) => void;
}) {
  const { d } = p;
  if (!d.ms && !d.satir) return null;
  const pay = d.ms > 0 ? Math.round((100 * d.bekleme) / d.ms) : 0;
  return (
    <dl className="pb-dv-program">
      <div>
        <dt>{cev("Bölüm")}</dt>
        <dd>
          {d.tur
            ? cev("loop, {0}. tur", d.tur.toLocaleString("tr-TR"))
            : "setup"}
        </dd>
      </div>
      <div>
        <dt>{cev("Sanal süre")}</dt>
        <dd>{`${sayiYaz(d.ms / 1000)} sn`}</dd>
      </div>
      {d.satir > 0 && (
        <div>
          <dt>{cev("Son kart işlemi")}</dt>
          <dd>
            <button
              type="button"
              className="pb-metin-dugme"
              onClick={() => p.onSatir(d.satir)}
            >
              {cev("{0}. satır", d.satir)}
            </button>
          </dd>
        </div>
      )}
      <div>
        <dt>{cev("delay içinde geçen")}</dt>
        <dd>{`%${pay}`}</dd>
      </div>
    </dl>
  );
}

const EN = 460;
const BOY = 26;
/** Bacakların son on saniyesi. Her satır bir bacaktır; çizgi yukarıdaysa HIGH, aşağıdaysa LOW. */
export function ZamanCizelgesi(p: { d: ArduinoDurumu }) {
  const { d } = p;
  const bacaklar = Object.keys(d.bacaklar)
    .map(Number)
    .filter((n) => d.bacaklar[n]);
  if (!bacaklar.length || d.iz.length < 2) return null;
  const son = Math.max(d.ms, 10_000);
  const x = (ms: number) => ((ms - (son - 10_000)) / 10_000) * EN;
  const yol = (no: number) => {
    let r = "";
    let onceki: number | null = null;
    for (const n of d.iz) {
      const v = n.v[no];
      if (v === undefined) continue;
      if (v === null) {
        onceki = null;
        continue;
      }
      const y = BOY - 4 - Math.min(1, Math.max(0, v)) * (BOY - 8);
      const xx = Math.max(0, x(n.ms));
      r += onceki === null ? `M${xx} ${y}` : `H${xx}V${y}`;
      onceki = y;
    }
    return onceki === null ? r : `${r}H${x(d.ms)}`;
  };
  return (
    <details className="pb-dv-zaman" open>
      <summary>{cev("Bacaklar ve son 10 saniye")}</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">{cev("Bacak")}</th>
            <th scope="col">{cev("Kip")}</th>
            <th scope="col">{cev("Değer")}</th>
            <th scope="col">{cev("Zaman")}</th>
          </tr>
        </thead>
        <tbody>
          {bacaklar.map((no) => {
            const b = d.bacaklar[no] as NonNullable<Bacaklar[number]>;
            const v = d.iz.at(-1)?.v[no];
            return (
              <tr key={no}>
                <th scope="row">{bacakAdi(no)}</th>
                <td>
                  {b.kip === "cikis"
                    ? cev("çıkış")
                    : b.kip === "cekmeli"
                      ? cev("giriş, çekmeli")
                      : cev("giriş")}
                </td>
                <td>
                  {b.aci !== undefined
                    ? cev("servo {0}°", b.aci)
                    : b.ses
                      ? `${b.ses} Hz`
                      : b.kip === "cikis"
                        ? b.oran > 0 && b.oran < 1
                          ? cev("PWM %{0}", Math.round(b.oran * 100))
                          : b.oran
                            ? "HIGH"
                            : "LOW"
                        : v === null || v === undefined
                          ? cev("boşta")
                          : no > 13
                            ? cev(
                                "{0} ({1} V)",
                                Math.round(v * 1023),
                                sayiYaz(v * 5),
                              )
                            : v > 0.5
                              ? "HIGH"
                              : "LOW"}
                </td>
                <td>
                  <svg
                    viewBox={`0 0 ${EN} ${BOY}`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d={yol(no)} />
                  </svg>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="pb-dv-varsayim">
        {cev(
          "delay sürerken program başka satıra geçmez; o sırada basılan düğme fark edilmez. millis ile yazılan programda loop durmadan döner ve bu pay sıfıra yaklaşır.",
        )}
      </p>
    </details>
  );
}

/** Kapanma oranlarına en yakın tutuş; hareket sürerken ad verilmez. */
export function tutusAdi(bas: number, parmak: number): string | null {
  const l: [string, number, number][] = [
    [cev("açık el"), 0, 0],
    [cev("yumruk"), 1, 1],
    [cev("kıskaç: başparmak ile parmaklar buluşur"), 0.53, 0.5],
    [cev("işaret: başparmak yukarıda"), 0, 1],
    [cev("başparmak kapalı, parmaklar açık"), 1, 0],
  ];
  return (
    l.find(
      ([, b, p]) => Math.abs(b - bas) < 0.08 && Math.abs(p - parmak) < 0.08,
    )?.[0] ?? null
  );
}
/** Servonun açısı, kapanma çubuğu ve sayısı. */
function AciCubugu(p: { ad: string; aci: number | null; kapanma: number }) {
  return (
    <div className="pb-dv-aci">
      <span>{p.ad}</span>
      <span className="pb-dv-aci-cubuk" aria-hidden="true">
        <span style={{ width: `${Math.round(p.kapanma * 100)}%` }} />
      </span>
      <span>{p.aci === null ? "–" : `${Math.round(p.aci)}°`}</span>
    </div>
  );
}

/**
 * İki servolu robot el (0.9.8): ilk servo başparmağı, ikincisi öteki dört parmağı çeker. Eğitim amaçlı mekanik
 * benzetimdir; açı ile kapanma arasında doğrusal ilişki varsayılır.
 */
export function RobotEl(p: {
  parcalar: Parca[];
  acilar: (number | null)[];
  /** Başparmak servosu karşı yöne bakar: 180° açık, 0° kapalıdır. */
  basTers: boolean;
}) {
  const [ters, setTers] = useState(p.basTers);
  // Hafif düzeyde çizim yalnız istenince başlar; açı çubukları ve tutuş adı her düzeyde görünür.
  const [goster, setGoster] = useState(
    () => getSettings().accessibility.duzey !== "hafif",
  );
  /** Elle kumanda: program çalışmadan da servo açıları denenir; programın verdiği açıyı değiştirmez. */
  const [elle, setElle] = useState<[number, number] | null>(null);
  const [bas = null, dort = null] = elle ?? p.acilar;
  const oran = (a: number | null) => Math.min(1, Math.max(0, (a ?? 0) / 180));
  const kapanma = (l: readonly [number, number]): [number, number] => [
    ters ? 1 - oran(l[0]) : oran(l[0]),
    oran(l[1]),
  ];
  const b = bas === null ? 0 : ters ? 1 - oran(bas) : oran(bas);
  const d = oran(dort);
  const acilar: [number, number] = [bas ?? (ters ? 180 : 0), dort ?? 0];
  const tutus = (x: number, y: number) =>
    setElle([Math.round(ters ? 180 - x : x), y]);
  return (
    <figure className="pb-dv-el">
      {goster ? (
        <El3B
          acilar={acilar}
          kapanma={kapanma}
          ad={cev(
            "Üç boyutlu robot el: başparmak %{0}, dört parmak %{1} kapalı. Ok tuşlarıyla döndür, artı ve eksiyle yaklaştır.",
            Math.round(b * 100),
            Math.round(d * 100),
          )}
        />
      ) : (
        <button
          type="button"
          className="pb-button"
          onClick={() => setGoster(true)}
        >
          {cev("Üç boyutlu eli göster")}
        </button>
      )}
      <figcaption>
        <AciCubugu ad={cev("Başparmak")} aci={bas} kapanma={b} />
        <AciCubugu ad={cev("Dört parmak")} aci={dort} kapanma={d} />
        <p role="status">
          {bas !== null && dort !== null && tutusAdi(b, d)
            ? cev("Tutuş: {0}", tutusAdi(b, d) ?? "")
            : ""}
        </p>
        <p>
          {cev(
            "{0}: başparmak, açı {1}, kapanma %{2}",
            p.parcalar[0]?.id ?? "",
            bas === null ? cev("yok") : `${Math.round(bas)}°`,
            Math.round(b * 100),
          )}
        </p>
        <p>
          {cev(
            "{0}: dört parmak, açı {1}, kapanma %{2}",
            p.parcalar[1]?.id ?? "",
            dort === null ? cev("yok") : `${Math.round(dort)}°`,
            Math.round(d * 100),
          )}
        </p>
        <div className="pb-el3b-elle">
          <label>
            <input
              type="checkbox"
              checked={!!elle}
              onChange={(e) => setElle(e.target.checked ? acilar : null)}
            />
            {cev("Servoları elle dene (programdan bağımsız)")}
          </label>
          {elle &&
            (
              [cev("Başparmak servosu"), cev("Dört parmak servosu")] as const
            ).map((ad, i) => (
              <label key={ad}>
                {ad}: {elle[i]}°
                <input
                  type="range"
                  min={0}
                  max={180}
                  value={elle[i]}
                  onChange={(e) => {
                    const y: [number, number] = [...elle];
                    y[i as 0 | 1] = Number(e.target.value);
                    setElle(y);
                  }}
                />
              </label>
            ))}
          <div>
            {(
              [
                [cev("Açık el"), 0, 0],
                [cev("Yumruk"), 180, 180],
                [cev("Kıskaç"), 100, 90],
                [cev("Bardak"), 110, 130],
                [cev("Başparmak yukarı"), 0, 180],
              ] as const
            ).map(([ad, x, y]) => (
              <button
                key={ad}
                type="button"
                className="pb-button"
                onClick={() => tutus(x, y)}
              >
                {ad}
              </button>
            ))}
          </div>
          {elle && (
            <p>
              {cev("Aynı duruş için program:")}{" "}
              <code>{`basparmak.write(${elle[0]}); parmaklar.write(${elle[1]});`}</code>
            </p>
          )}
        </div>
        <label>
          <input
            type="checkbox"
            checked={ters}
            onChange={(e) => setTers(e.target.checked)}
          />
          {cev("Başparmak servosu karşı yöne takılı (180° açık)")}
        </label>
        <p className="pb-dv-varsayim">
          {cev(
            "Eğitim amaçlı, temsilî bir modeldir; ölçüler gerçek bir elden ya da protezden alınmadı. Turuncu ip başparmağı, yeşil ip dört parmağı birlikte çeker: iki servo beş parmağı ayrı ayrı oynatamaz. 0° açık, 180° kapalı sayılır; sürtünme, ip esnemesi, yük ve parmakların birbirine çarpması hesaplanmaz.",
          )}
        </p>
      </figcaption>
    </figure>
  );
}
