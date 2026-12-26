/** Arduino projesinin denetimi: ölçülen değerleri senaryonun beklentisiyle karşılaştırır (0.9.8). */
import type { DevreKosusu } from "../../devre/kosu.ts";
import { cev } from "../../dil/index.ts";
import type { CaseResult } from "../types.ts";
import type { ArduinoSenaryosu, Kontrol } from "./tanim.ts";

/** Bu akımın altındaki LED gözle yanıyor görünmez. */
const YANIK_AMPER = 0.001;

export function olc(k: DevreKosusu, x: Kontrol): number | undefined {
  const a = k.an(x.ms);
  if (!a) return undefined;
  if (typeof x.yer === "string")
    return Math.abs(a.cozum.parcalar[x.yer]?.akim ?? 0) > YANIK_AMPER ? 1 : 0;
  const b = a.bacaklar[x.yer];
  if (x.alan === "aci") return b?.aci;
  if (x.alan === "ses") return b?.ses ?? 0;
  if (x.alan === "parlaklik")
    return b?.kip === "cikis" ? Math.round(b.oran * 100) : 0;
  return b?.kip === "cikis" && b.oran > 0 ? 1 : 0;
}
const uyar = (d: number | undefined, b: Kontrol["deger"]) =>
  d !== undefined && (Array.isArray(b) ? d >= b[0] && d <= b[1] : d === b);

function olculen(x: Kontrol, d: number | undefined): string {
  if (d === undefined)
    return x.alan === "aci"
      ? cev("Bu bacağa servo bağlanmadı (attach yok).")
      : cev("Program bu ana ulaşmadı.");
  if (x.alan === "yanik") return d ? cev("Yanıyordu.") : cev("Yanmıyordu.");
  if (x.alan === "aci") return cev("Ölçülen açı {0} derece.", d);
  if (x.alan === "ses")
    return d ? cev("Zil {0} Hz çalıyordu.", d) : cev("Zil susuyordu.");
  return cev("Ölçülen parlaklık %{0}.", d);
}

export function arduinoSonucu(
  s: ArduinoSenaryosu,
  k: DevreKosusu,
  tuzak: string | null,
): CaseResult {
  const failures: CaseResult["failures"] = [];
  const ekle = (requirement: string, message: string) =>
    failures.push({
      requirement,
      // Gizli senaryoda yalnız hangi davranışın kaldığı söylenir.
      message,
    });
  if (tuzak)
    ekle(s.kontroller?.[0]?.gereksinim ?? s.seri?.[0]?.gereksinim ?? "", tuzak);
  else {
    for (const x of s.kontroller ?? []) {
      const d = olc(k, x);
      if (uyar(d, x.deger)) continue;
      ekle(
        x.gereksinim,
        s.gizli
          ? cev("{0}.", x.ad)
          : cev("{0} saniyede: {1}. {2}", saniye(x.ms), x.ad, olculen(x, d)),
      );
    }
    let yer = 0;
    for (const x of s.seri ?? []) {
      const i = k.seri.indexOf(x.metin, yer);
      if (i >= 0) yer = i + x.metin.length;
      else
        ekle(
          x.gereksinim,
          k.seriYok
            ? cev(
                "Seri monitöre yazmadan önce setup içinde Serial.begin(9600) çağrılmalı.",
              )
            : s.gizli
              ? cev("Seri monitörde beklenen satır yok.")
              : cev("Seri monitörde “{0}” satırı beklenirdi.", x.metin),
        );
    }
    for (const x of s.seriYok ?? [])
      if (k.seri.includes(x.metin)) ekle(x.gereksinim, x.neden);
    const y = s.yumusak;
    if (y)
      for (const no of y.yerler) {
        let onceki: number | undefined;
        for (const a of k.izler) {
          const aci = a.bacaklar[no]?.aci;
          if (
            a.ms > y.sonra &&
            onceki !== undefined &&
            aci !== undefined &&
            Math.abs(aci - onceki) > y.enCok
          ) {
            ekle(
              y.gereksinim,
              cev(
                "{0} numaralı bacaktaki servo bir anda {1} dereceden {2} dereceye atladı. Açı küçük adımlarla değişmeli.",
                no,
                onceki,
                aci,
              ),
            );
            break;
          }
          onceki = aci;
        }
      }
  }
  return {
    id: s.id,
    title: s.baslik,
    group: s.grup,
    hidden: s.gizli,
    passed: failures.length === 0,
    failures,
    error: null,
    steps: k.esitleme,
    ...(s.gizli
      ? {}
      : {
          shown: [
            { label: cev("Ne oluyor"), value: s.olan },
            {
              label: cev("Benzetim süresi"),
              value: cev("{0} saniye", saniye(s.sure)),
            },
            ...(k.seri
              ? [
                  {
                    label: cev("Seri monitör"),
                    value: k.seri.slice(0, 1500),
                  },
                ]
              : []),
          ],
        }),
  };
}
const saniye = (ms: number) =>
  (ms / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 2 });
