import { useEffect, useState } from "react";
import { cev } from "../dil";
import { CATALOG } from "./catalog";
import { ExerciseCard, type YanitKaydi } from "./Exercises";
import { kodDili } from "./kodRengi";
import type { PratikSorusu } from "./pratikPlani";
import { soruOzeti } from "./soru";
import type { ExerciseGenerator } from "./types";

type Durum =
  | { tur: "yukleniyor" }
  | { tur: "hazir"; gen: ExerciseGenerator }
  | { tur: "degisti"; gen: ExerciseGenerator | null }
  | { tur: "hata" };

/**
 * Dersin dışında gösterilen tek soru (yanlışlar ve pratik). Soru, saklanan sürüm ve özetle aynı
 * değilse eskisi gibi gösterilmez; bunun yerine içeriğin değiştiği söylenir.
 */
export default function SoruKarti(props: {
  soru: PratikSorusu;
  /** Kayıttaki soru özeti; yoksa yalnız üreteç sürümü denetlenir. */
  ozet?: string | null;
  tekrar: boolean;
  sabit?: boolean;
  /** Pratikte bu soru daha önce yanıtlandı; öne çıkan düğme “Sonraki soru”dur. */
  yanitlandi?: boolean;
  onAttempt: (soru: PratikSorusu, y: YanitKaydi) => void;
}) {
  const { ders, soru, surum, seed } = props.soru;
  const [durum, setDurum] = useState<Durum>({ tur: "yukleniyor" });
  // Kart açıkken yeni yanıt özeti günceller; açılıştaki kayıt esas alınır.
  const [ozet] = useState(props.ozet);
  useEffect(() => {
    let canli = true;
    const m = CATALOG.find((l) => l.id === ders);
    if (!m) {
      setDurum({ tur: "degisti", gen: null });
      return;
    }
    m.load().then(
      (c) => {
        if (!canli) return;
        const gen = c.exercises.find((g) => g.id === soru);
        const ayni =
          gen?.version === surum &&
          (!ozet || soruOzeti(gen.make(seed)) === ozet);
        setDurum(
          gen && ayni
            ? { tur: "hazir", gen }
            : { tur: "degisti", gen: gen ?? null },
        );
      },
      () => canli && setDurum({ tur: "hata" }),
    );
    return () => {
      canli = false;
    };
  }, [ders, soru, surum, seed, ozet]);

  if (durum.tur === "yukleniyor")
    return (
      <p className="pb-lesson-summary pb-bekle" role="status">
        {cev("Soru hazırlanıyor…")}
      </p>
    );
  if (durum.tur === "hata")
    return (
      <p className="pb-notice pb-notice-warn" role="alert">
        {cev("Ders içeriği yüklenemedi.")}
      </p>
    );
  const kart = (gen: ExerciseGenerator, ilkTohum: number, tekrar: boolean) => (
    <ExerciseCard
      gen={gen}
      ders={ders}
      initialSeed={ilkTohum}
      fromReview={tekrar}
      sabit={props.sabit}
      dil={kodDili(ders)}
      yanitlandi={props.yanitlandi}
      onAttempt={(y) =>
        props.onAttempt({ ders, soru, surum: gen.version, seed: y.seed }, y)
      }
    />
  );
  if (durum.tur === "degisti")
    return (
      <>
        <p className="pb-notice" role="note">
          {cev(
            "Bu sorunun içeriği güncellendi; yanlış yaptığın eski hâli artık gösterilemiyor.",
          )}
          {durum.gen && cev(" Aşağıda aynı konunun güncel sorusu var.")}
        </p>
        {durum.gen && kart(durum.gen, 0, false)}
      </>
    );
  return kart(durum.gen, seed, props.tekrar);
}
