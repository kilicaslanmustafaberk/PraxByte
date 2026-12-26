import { useCallback, useEffect, useRef, useState } from "react";
import { cev } from "../dil";
import { CATALOG } from "../lessons/catalog";
import { dizinYukle } from "../lessons/dizin";
import type { OgrenmeDurumu } from "../lessons/durum";
import { ExerciseCard } from "../lessons/Exercises";
import { kodDili } from "../lessons/kodRengi";
import type { Ogrenme } from "../lessons/ogrenme";
import {
  type Aday,
  havuz,
  type PratikSorusu,
  siradaki,
} from "../lessons/pratikPlani";
import type { Exercise, ExerciseGenerator } from "../lessons/types";
import type { EgitimBolumu } from "../session";

/** Öğrencinin gerçekten çalıştığı dersler: yalnız açılan ders sayılmaz. */
export function ogrenilenler(d: OgrenmeDurumu): Set<string> {
  return new Set([
    ...d.progress.filter((p) => p.completed).map((p) => p.lessonId),
    ...d.activity.filter((a) => a.seen).map((a) => a.lessonId),
    ...d.history.map((h) => h.lessonId),
  ]);
}

/** Ana sayfaya sığan kısa sorular; tablolu ve uzun olanlar Pratik ekranında sorulur. */
const kisa = (e: Exercise) =>
  !e.tablo &&
  !e.tablolar &&
  !e.sonuc &&
  e.code.length <= 12 &&
  e.prompt.length <= 240 &&
  ((e.kind === "choice" && e.questions.length === 1) ||
    (e.kind === "predict" && e.fields.length <= 2));

const EN_COK_DENEME = 12;
interface Secilen {
  soru: PratikSorusu;
  gen: ExerciseGenerator;
  ders: string;
}

/** Ana sayfadaki tek soruluk pratik (0.9.1). Yalnız öğrenilen konulardan sorar. */
export function HizliPratik(props: {
  dil: string;
  durum: OgrenmeDurumu;
  deneme: Ogrenme["deneme"];
  onBolum: (b: EgitimBolumu) => void;
}) {
  const [secilen, setSecilen] = useState<Secilen | null | "yok">(null);
  const sorulan = useRef<PratikSorusu[]>([]);
  // Yanıt kaydı durumu değiştirir; ekrandaki soru bu yüzden yenilenmez.
  const ilkDurum = useRef(props.durum);
  const { dil } = props;
  const sec = useCallback(async () => {
    const dizin = await dizinYukle();
    const d = ilkDurum.current;
    const secim = (dersDili: string) => ({
      dil: dersDili,
      moduller: [],
      zorluk: "" as const,
      turler: ["choice" as const, "predict" as const],
      adet: 0,
      kaynak: "calisilan" as const,
    });
    const ogrenilen = ogrenilenler(d);
    const bul = (dersDili: string) =>
      havuz(dizin, CATALOG, secim(dersDili), d.history, ogrenilen);
    // Açık eğitimde uygun soru yoksa öğrencinin çalıştığı başka bir eğitimden sorulur.
    const adaylar =
      [dil, ...new Set(CATALOG.map((l) => l.course.id))]
        .map(bul)
        .find((x) => x.length) ?? [];
    // Zor sorular uzun okunur; ancak başka kısa soru yoksa sorulur.
    const zor = (a: Aday) => a.zorluk === "Zor";
    for (const liste of [adaylar.filter((a) => !zor(a)), adaylar.filter(zor)])
      for (let i = 0; liste.length && i < EN_COK_DENEME; i++) {
        const soru = siradaki(liste, sorulan.current, Math.random);
        if (!soru) break;
        sorulan.current.push(soru);
        const meta = CATALOG.find((l) => l.id === soru.ders);
        const gen = (await meta?.load())?.exercises.find(
          (g) => g.id === soru.soru,
        );
        if (meta && gen && kisa(gen.make(soru.seed)))
          return { soru, gen, ders: meta.title };
      }
    return "yok" as const;
  }, [dil]);
  useEffect(() => {
    let canli = true;
    sec().then(
      (s) => canli && setSecilen(s),
      () => canli && setSecilen("yok"),
    );
    return () => {
      canli = false;
    };
  }, [sec]);
  const baska = () => void sec().then(setSecilen, () => setSecilen("yok"));
  const yanlis = props.durum.history.filter((h) => !h.lastOk).length;
  return (
    <section className="pb-ana-pratik" aria-labelledby="pb-pratik-baslik">
      <h2 id="pb-pratik-baslik">{cev("Hızlı pratik")}</h2>
      {secilen === null && (
        <p className="pb-muted pb-bekle" role="status">
          {cev("Soru hazırlanıyor…")}
        </p>
      )}
      {secilen === "yok" && (
        <p className="pb-muted">
          {ogrenilenler(props.durum).size > 0
            ? cev(
                "Çalıştığın derslerin soruları buraya sığmıyor. Pratik ekranında çözebilirsin.",
              )
            : cev(
                "Bir dersi tamamlayınca o dersten kısa bir soru burada görünür.",
              )}
        </p>
      )}
      {secilen && secilen !== "yok" && (
        <>
          <p className="pb-muted">{cev("Konu: {0}", secilen.ders)}</p>
          <ExerciseCard
            key={`${secilen.soru.soru}-${secilen.soru.seed}`}
            gen={secilen.gen}
            initialSeed={secilen.soru.seed}
            fromReview={false}
            dil={kodDili(secilen.soru.ders)}
            sabit
            onAttempt={(y) =>
              props.deneme({
                lessonId: secilen.soru.ders,
                exerciseId: secilen.soru.soru,
                generator: secilen.gen.version,
                ...y,
              })
            }
          />
        </>
      )}
      <div className="pb-actions">
        {secilen && secilen !== "yok" && (
          <button type="button" className="pb-button" onClick={baska}>
            {cev("Başka soru")}
          </button>
        )}
        <button
          type="button"
          className="pb-button"
          onClick={() => props.onBolum("pratik")}
        >
          {cev("Karışık pratik")}
        </button>
        {yanlis > 0 && (
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onBolum("yanlislar")}
          >
            {cev("Yanlışlarım ({0})", yanlis)}
          </button>
        )}
      </div>
    </section>
  );
}
