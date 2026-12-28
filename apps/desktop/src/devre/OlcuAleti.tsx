import { useState } from "react";
import { cev } from "../dil";
import { akimOlc, direncOlc } from "./cozucu";
import { akimYaz, buyukSayi, sayiYaz } from "./parcalar";
import type { Bacaklar, Cozum, Devre } from "./tip";

type Kip = "gerilim" | "akim" | "direnc" | "sureklilik" | "mantik";
const KIPLER: [Kip, string][] = [
  ["gerilim", cev("Gerilim (V)")],
  ["akim", cev("Akım (A), kablonun yerine girerek")],
  ["direnc", cev("Direnç (Ω)")],
  ["sureklilik", cev("Süreklilik (kablo sağlam mı?)")],
  ["mantik", cev("Mantık probu (HIGH / LOW)")],
];
/** Arduino Uno'nun eşikleri: 3 V üstü HIGH, 1,5 V altı LOW okunur. */
const HIGH_ESIGI = 3;
const LOW_ESIGI = 1.5;

/** Ölçü aletinin gösterdiği cümle; `uclar` seçilen bir ya da iki uçtur. */
export function olcuSonucu(
  kip: Kip,
  devre: Devre,
  cozum: Cozum | null,
  bacaklar: Bacaklar,
  uclar: [string, string | undefined],
  ucAdi: (id: string) => string,
): string {
  const [a, b] = uclar;
  if (kip === "mantik") {
    if (!cozum) return cev("Mantık düzeyini görmek için devreyi çalıştır.");
    if (cozum.bosta.has(a))
      return cev(
        "{0}: boşta. Hiçbir kaynağa bağlı değil; kart bu ucu rastgele okur.",
        ucAdi(a),
      );
    const v = cozum.uclar[a] ?? 0;
    return cev(
      "{0}: {1} V, {2}.",
      ucAdi(a),
      sayiYaz(v),
      v >= HIGH_ESIGI
        ? cev("HIGH okunur")
        : v <= LOW_ESIGI
          ? cev("LOW okunur")
          : cev("belirsiz bölge: HIGH de LOW da okunabilir"),
    );
  }
  if (!b) return cev("İlk uç: {0}. Şimdi ikinci uca bas.", ucAdi(a));
  if (kip === "gerilim")
    return cozum
      ? cev(
          "{0} ile {1} arasında {2} V var.",
          ucAdi(a),
          ucAdi(b),
          sayiYaz((cozum.uclar[a] ?? 0) - (cozum.uclar[b] ?? 0)),
        )
      : cev("Gerilimi ölçmek için önce devreyi çalıştır.");
  if (kip === "akim") {
    if (!cozum) return cev("Akımı ölçmek için önce devreyi çalıştır.");
    const i = akimOlc(devre, a, b, bacaklar);
    return i === null
      ? cev(
          "Bu iki uç arasında doğrudan kablo yok. Ampermetre bir kablonun yerine girer; aynı kablonun iki ucunu seç.",
        )
      : cev(
          "{0} ucundan {1} ucuna {2} geçiyor.",
          ucAdi(a),
          ucAdi(b),
          akimYaz(i),
        );
  }
  const r = direncOlc(devre, a, b);
  if (kip === "sureklilik")
    return r < 50
      ? cev("Bağlı: iki uç arasında kesintisiz yol var (gerçek alet öter).")
      : Number.isFinite(r)
        ? cev(
            "Ötmez: arada {0}Ω var. Süreklilik yalnız 50 Ω’un altında yol sayar.",
            buyukSayi(Math.round(r)),
          )
        : cev("Kopuk: iki uç arasında yol yok.");
  return Number.isFinite(r)
    ? cev("İki uç arasındaki direnç: {0}Ω", buyukSayi(Math.round(r)))
    : cev("İki uç arasında kesintisiz bir yol yok (açık devre).");
}

/** Çok amaçlı ölçü aleti (0.9.9): gerçek aletteki gibi kip seçilir, sonra uçlara değdirilir. */
export function OlcuAleti(p: {
  devre: Devre;
  cozum: Cozum | null;
  bacaklar: Bacaklar;
  olcu: string[];
  ucAdi: (id: string) => string;
}) {
  const [kip, setKip] = useState<Kip>("gerilim");
  // Mantık probu tek uca bakar; son basılan uç geçerlidir.
  const [a, b] =
    kip === "mantik" ? [p.olcu.at(-1), undefined] : [p.olcu[0], p.olcu[1]];
  return (
    <div className="pb-dv-olcu">
      <label>
        {cev("Ölç")}{" "}
        <select
          className="pb-input"
          value={kip}
          onChange={(e) => setKip(e.target.value as Kip)}
        >
          {KIPLER.map(([k, ad]) => (
            <option key={k} value={k}>
              {ad}
            </option>
          ))}
        </select>
      </label>
      <p role="status">
        {a === undefined
          ? kip === "mantik"
            ? cev("Düzeyini görmek istediğin uca bas.")
            : cev("Ölçmek istediğin iki uca sırayla bas.")
          : olcuSonucu(kip, p.devre, p.cozum, p.bacaklar, [a, b], p.ucAdi)}
      </p>
      {(kip === "direnc" || kip === "sureklilik") && (
        <p className="pb-dv-varsayim">
          {cev(
            "Direnç, kaynaklar çıkarılmış gibi ve 0,2 V ile hesaplanır; bu gerilimde LED ve diyot akım geçirmez.",
          )}
        </p>
      )}
      {kip === "akim" && (
        <p className="pb-dv-varsayim">
          {cev(
            "Gerçek ampermetrenin iç direnci çok küçüktür. Pilin iki ucuna doğrudan değdirirsen kısa devre olur; burada alet yalnız kablonun yerine girer.",
          )}
        </p>
      )}
    </div>
  );
}
