/**
 * JavaScript projelerinin değerlendiricisi (0.9.5). Öğrencinin kodu yalıtılmış motorda (jslab/motor) çalışır;
 * her sınama kodun sonuna kendi ifadelerini ekler ve değerleri beklenenle karşılaştırır. Motor yalnız
 * değerlendirme işçisinde yüklenir; sayfa ve ağ örneklerinde gerçek bir siteye bağlanılmaz.
 */
import type { QuickJSWASMModule } from "quickjs-emscripten-core";
import { cev } from "../../dil/index.ts";
import { jsHatasi } from "../../jslab/hataAciklama.ts";
import { sonunaKadar } from "../../jslab/motor/motor.ts";
import { ORNEK_SUNUCU } from "../../jslab/sunucu.ts";
import type {
  CaseResult,
  EvalMode,
  EvalReport,
  EvalStatus,
  Problem,
  ProjectContent,
} from "../types.ts";

export interface JsSinama {
  id: string;
  title: string;
  group: string;
  hidden?: boolean;
  requirements: string[];
  html?: string;
  /** Sınama verisini hazırlayan satırlar. */
  hazirlik?: string[];
  /** Ekranda görünen ad, hesaplanacak ifade, beklenen değer. `await` kullanılabilir. */
  bekle: [ad: string, ifade: string, deger: unknown][];
}
export interface JsDegerlendirme {
  sinamalar: JsSinama[];
}

/** Değerlendirmenin baktığı alanlar; proje ve uygulamalı çalışma aynı yolu kullanır. */
export type JsDegerlendirilen = Pick<ProjectContent, "id" | "evaluation"> & {
  requirements: { id: string }[];
};

const ISARET = "\u0001";
const TOPLAM_KARAKTER = 60_000;

/** Değerin karşılaştırılan ve gösterilen yazımı. */
export const yaz = (v: unknown): string =>
  typeof v === "number" || v === undefined
    ? String(v)
    : (JSON.stringify(v) ?? String(v));

const sinamaKodu = (kod: string, s: JsSinama) => `${kod}
;(async () => {
  const __yaz = (v) => typeof v === "number" || v === undefined ? String(v) : (JSON.stringify(v) ?? String(v));
  const __s = (n, t, m) => console.log("${ISARET}" + n + t + m);
  try {
${(s.hazirlik ?? []).join("\n")}
${s.bekle
  .map(
    ([, ifade], n) =>
      `try { __s(${n}, "=", __yaz(await (${ifade}))); } catch (e) { __s(${n}, "!", (e?.name ?? "Hata") + ": " + (e?.message ?? e)); }`,
  )
  .join("\n")}
  } catch (e) { __s("H", "!", (e?.name ?? "Hata") + ": " + (e?.message ?? e)); }
})();`;

export function evaluateJs(
  motor: QuickJSWASMModule,
  project: JsDegerlendirilen,
  kod: string,
  mode: EvalMode,
  runId: number,
): EvalReport {
  const basla = performance.now();
  const { sinamalar } = project.evaluation as JsDegerlendirme;
  const satirSayisi = kod.split("\n").length;
  const rapor = (
    status: EvalStatus,
    message: string,
    ek: Partial<EvalReport> = {},
  ): EvalReport => ({
    runId,
    projectId: project.id,
    mode,
    status,
    problems: [],
    cases: [],
    requirements: [],
    passed: 0,
    total: 0,
    ms: performance.now() - basla,
    message,
    ...ek,
  });
  const sorun = (h: {
    ad: string;
    ileti: string;
    satir: number | null;
  }): Problem => {
    const ozgun = `${h.ad}: ${h.ileti}`;
    const a = jsHatasi(ozgun);
    return {
      line: h.satir && h.satir <= satirSayisi ? h.satir : 0,
      severity: "error",
      message: a ? `${a.ad}. ${a.anlam}` : ozgun,
      ...(a ? { original: ozgun } : {}),
    };
  };
  if (kod.length > TOPLAM_KARAKTER)
    return rapor(
      "limit",
      cev("Kod çok uzun; en çok 60.000 karakter olabilir."),
    );

  // Önce kod kendi başına çalışır: yazım hatası ve en dış düzeydeki hata burada bulunur.
  const html = sinamalar.find((s) => s.html)?.html;
  const ilk = sonunaKadar(motor, { kod, html, sunucu: ORNEK_SUNUCU });
  if (ilk.hata)
    return rapor(
      "error",
      ilk.hata.yazim
        ? cev("Kodda yazım hatası var; sınamalar çalıştırılmadı.")
        : cev("Kod çalışırken durdu; sınamalar çalıştırılmadı."),
      { problems: [sorun(ilk.hata)] },
    );
  if (ilk.bitis !== "bitti")
    return rapor(
      "timeout",
      cev("Kod kendiliğinden bitmedi. Sonsuz döngü olup olmadığını denetle."),
    );
  if (mode === "syntax")
    return rapor("passed", cev("Kod okunuyor ve hatasız başlıyor."));

  const cases: CaseResult[] = [];
  for (const s of sinamalar) {
    const gizli = s.hidden === true;
    if (gizli && mode === "examples") continue;
    const r = sonunaKadar(motor, {
      kod: sinamaKodu(kod, s),
      html: s.html,
      sunucu: ORNEK_SUNUCU,
    });
    const olan = new Map(
      r.satirlar
        .filter((x) => x.tur === "log" && x.metin.startsWith(ISARET))
        .map((x) => {
          const [, n, t, m] = /^.(\d+|H)([=!])([\s\S]*)$/.exec(x.metin) ?? [];
          return [n, { tamam: t === "=", metin: m ?? "" }] as const;
        }),
    );
    const failures: CaseResult["failures"] = [];
    const ekle = (message: string) => {
      for (const requirement of s.requirements)
        failures.push({ requirement, message });
    };
    const h = olan.get("H");
    if (r.bitis === "sure") ekle(cev("Süre doldu; kod bu sınamada bitmedi."));
    else if (r.bitis === "bellek")
      ekle(cev("Kod bu sınamada çok fazla bellek kullandı."));
    else if (h) ekle(gizli ? cev("Beklenmeyen hata oluştu.") : h.metin);
    else
      s.bekle.forEach(([ad, , deger], n) => {
        const o = olan.get(String(n));
        if (o?.tamam && o.metin === yaz(deger)) return;
        ekle(
          gizli
            ? cev("{0}: beklenen sonuç çıkmadı.", ad)
            : cev(
                "{0}: beklenen {1}, çıkan {2}.",
                ad,
                yaz(deger),
                o?.metin ?? cev("yok"),
              ),
        );
      });
    cases.push({
      id: s.id,
      title: s.title,
      group: s.group,
      hidden: gizli,
      passed: failures.length === 0,
      failures,
      error: null,
      steps: 0,
      ...(gizli
        ? {}
        : {
            shown: s.bekle.map(([ad], n) => ({
              label: ad,
              value: olan.get(String(n))?.metin ?? "yok",
            })),
          }),
    });
  }
  const passed = cases.filter((c) => c.passed).length;
  const requirements = project.requirements.flatMap(({ id }) => {
    const l = cases.filter((_, i) =>
      sinamalar
        .filter((s) => mode === "full" || !s.hidden)
        [i]?.requirements.includes(id),
    );
    return l.length ? [{ id, passed: l.every((c) => c.passed) }] : [];
  });
  const hepsi = passed === cases.length;
  return rapor(
    hepsi ? "passed" : "failed",
    hepsi
      ? mode === "full"
        ? cev("Bütün sınamalar geçti.")
        : cev("Örnekler geçti. Şimdi projeyi değerlendir.")
      : cev("{0} sınamadan {1} tanesi geçti.", cases.length, passed),
    { cases, requirements, passed, total: cases.length },
  );
}
