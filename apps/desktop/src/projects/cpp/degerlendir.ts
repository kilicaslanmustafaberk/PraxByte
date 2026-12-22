/**
 * C++ proje değerlendirmesi (0.7.7C). Derleme ve çalıştırmayı kendisi yapmaz; dışarıdan verilen
 * çalıştırıcıyı kullanır: üründe C++ laboratuvarı servisi, sınamada sahte ya da güvenilir
 * örnek çalıştırıcı. Aynı anda tek değerlendirme yürür; yenisi başlayınca eskisi iptal edilir ve
 * sonucu atılır (`runner.ts` ile aynı kural).
 *
 * Sonuç yalnız denenen durumları anlatır. `insan` listesindeki ölçütler hiçbir zaman otomatik
 * geçti sayılmaz ve ileti bunu her zaman söyler.
 */
import { cikisKodu, coktu } from "../../cpplab/bicim.ts";
import { aciklama } from "../../cpplab/hataRehberi.ts";
import { tuzakAciklamasi, tuzakBasligi } from "../../cpplab/tuzak.ts";
import type { CalismaSonucu, DerlemeSonucu } from "../../cpplab/types.ts";
import type {
  CaseResult,
  EvalMode,
  EvalReport,
  EvalStatus,
  Problem,
} from "../types.ts";
import { type Fark, ilkFark, satirFarklari } from "./karsilastir.ts";
import type { CppDegerlendirme, InsanOlcutu, Senaryo } from "./senaryolar.ts";

export interface CppCalistirici {
  derle(): Promise<DerlemeSonucu>;
  /** Son başarılı derlemeyi bu girdiyle çalıştırır. */
  calistir(girdi: string): Promise<CalismaSonucu>;
  /** Süren derlemeyi ya da çalışmayı durdurur. */
  iptal(): void;
}

/** Durumun neden kaldığı; ekranda ayrı adla gösterilir. */
export type KalmaTuru = "cikti" | "kod" | "calisma" | "sure" | "sinir";

export interface CppCaseResult extends CaseResult {
  /** Yalnız kalan durumda. */
  tur?: KalmaTuru;
  /** Yalnız görünür senaryolarda ve çıktı farklıysa. */
  fark?: Fark;
  girdi?: string;
  /** Satırlar tek tek işaretlidir; `null`: metin serbest. */
  beklenen?: ReturnType<typeof satirFarklari>["beklenen"] | null;
  gercek?: ReturnType<typeof satirFarklari>["gercek"];
  /** Gösterilmeyen fazla satır sayısı. */
  kesilen?: number;
  ipuclari: string[];
}

export interface CppEvalReport extends Omit<EvalReport, "cases"> {
  cases: CppCaseResult[];
  insan: InsanOlcutu[];
}

/** Bu kadar senaryo süreyi aşarsa kalanlar denenmez. */
export const SURE_ASIMI_EN_COK = 2;

const DURUM: Record<string, string> = {
  zamanAsimi:
    "Program süresinde bitmedi ve durduruldu. Bitmeyen bir döngü ya da fazladan girdi bekleyen bir okuma olabilir.",
  cpuSiniri:
    "Program işlemci süresi sınırını aştı ve durduruldu. Bitmeyen bir döngü olabilir.",
  bellekSiniri: "Program bellek sınırını aştı ve durduruldu.",
  ciktiSiniri:
    "Program çok fazla çıktı yazdı ve durduruldu. Çıktı yazan bir döngü bitmiyor olabilir.",
  diskSiniri: "Program disk sınırını aştı ve durduruldu.",
};

function senaryoSonucu(s: Senaryo, c: CalismaSonucu): CppCaseResult {
  let mesaj: string | null = null;
  let tur: KalmaTuru | undefined;
  const fark = ilkFark(s, c.stdout, c.stderr);
  if (c.tuzak) {
    tur = "calisma";
    mesaj = `Program durduruldu: ${tuzakBasligi(c.tuzak, c.stderr)}. ${tuzakAciklamasi(c.tuzak, c.stderr).oneri}`;
  } else if (c.durum !== "bitti") {
    tur =
      c.durum === "zamanAsimi" || c.durum === "cpuSiniri" ? "sure" : "sinir";
    mesaj = DURUM[c.durum] ?? `Program durduruldu (${c.durum}).`;
  } else if (coktu(c.cikis)) {
    tur = "calisma";
    mesaj =
      "Program çalışırken çöktü. Dizi sınırı, sıfıra bölme ve yakalanmayan istisnaları denetle.";
  } else if (fark) {
    tur = "cikti";
    mesaj = s.gizli
      ? "Bu durumda çıktı beklenenden farklı."
      : `${fark.satir}. satır: ${fark.neden}`;
  } else if (c.cikis !== s.cikis) {
    tur = "kod";
    mesaj = `Çıktı doğru, ancak program ${s.cikis} yerine ${cikisKodu(c.cikis)} koduyla bitti.`;
  }
  const passed = mesaj === null;
  return {
    id: s.id,
    title: s.baslik,
    group: s.tur,
    hidden: s.gizli,
    passed,
    failures: passed
      ? []
      : (s.gereksinimler.length ? s.gereksinimler : [""]).map(
          (requirement) => ({
            requirement,
            message: mesaj ?? "",
          }),
        ),
    error: null,
    steps: 0,
    ipuclari: passed ? [] : s.ipuclari,
    ...(tur ? { tur } : {}),
    ...(s.gizli
      ? {}
      : {
          girdi: s.girdi,
          ...satirFarklari(s, c.stdout),
          ...(s.cikti === null ? { beklenen: null } : {}),
          ...(fark ? { fark } : {}),
        }),
  };
}

function sorunlar(d: DerlemeSonucu): Problem[] {
  return d.tanilar.map((t) => ({
    line: t.satir ?? 1,
    severity:
      t.tur === "hata" ? "error" : t.tur === "uyari" ? "warning" : "info",
    message: aciklama(t.ileti) ?? t.ileti,
    // Açıklama özgün iletinin yerini almaz; ikisi birlikte gösterilir.
    ...(aciklama(t.ileti) ? { original: t.ileti } : {}),
  }));
}

export class CppDegerlendirici {
  private no = 0;
  private suren: CppCalistirici | null = null;

  cancel() {
    this.no += 1;
    this.suren?.iptal();
    this.suren = null;
  }

  async run(
    projectId: string,
    tanim: CppDegerlendirme,
    calistirici: CppCalistirici,
    mode: EvalMode,
    ilerleme?: (biten: number, toplam: number) => void,
  ): Promise<CppEvalReport> {
    this.cancel();
    const runId = this.no;
    this.suren = calistirici;
    const t0 = performance.now();
    const cases: CppCaseResult[] = [];
    let problems: Problem[] = [];
    const eski = () => runId !== this.no;
    const secilen =
      mode === "syntax"
        ? []
        : tanim.senaryolar.filter((s) => mode === "full" || !s.gizli);
    const rapor = (status: EvalStatus, message: string): CppEvalReport => {
      if (!eski()) this.suren = null;
      const passed = cases.filter((c) => c.passed).length;
      // Yarım kalan değerlendirmede gereksinim sonucu verilmez; eksik kanıt geçti görünmesin.
      const tam =
        cases.length === secilen.length &&
        (status === "passed" || status === "failed");
      const ids = tam ? new Set(secilen.flatMap((s) => s.gereksinimler)) : [];
      return {
        runId,
        projectId,
        mode,
        status,
        problems,
        cases,
        requirements: [...ids].sort().map((id) => ({
          id,
          passed: secilen.every(
            (s, i) => !s.gereksinimler.includes(id) || cases[i]?.passed,
          ),
        })),
        passed,
        total: secilen.length,
        ms: performance.now() - t0,
        message,
        insan: tanim.insan,
      };
    };
    const durduruldu = () => {
      cases.length = 0;
      return rapor("cancelled", "Değerlendirme durduruldu.");
    };
    try {
      const d = await calistirici.derle();
      if (eski() || d.durum === "iptal") return durduruldu();
      problems = sorunlar(d);
      if (!d.basarili)
        return d.durum === "bitti"
          ? rapor(
              "error",
              "Program derlenmedi. Önce derleme hatalarını düzelt.",
            )
          : rapor("limit", "Derleme sınırı aşıldı; değerlendirme yapılmadı.");
      if (mode === "syntax")
        return rapor("passed", "Program derlendi. Davranışı henüz sınanmadı.");
      let asim = 0;
      for (const s of secilen) {
        ilerleme?.(cases.length, secilen.length);
        const c = await calistirici.calistir(s.girdi);
        if (eski() || c.durum === "iptal") return durduruldu();
        cases.push(senaryoSonucu(s, c));
        if (c.durum === "zamanAsimi" || c.durum === "cpuSiniri") asim += 1;
        if (asim >= SURE_ASIMI_EN_COK && cases.length < secilen.length)
          return rapor(
            "timeout",
            `Program ${asim} durumda süresinde bitmedi; kalan durumlar denenmedi.`,
          );
      }
      ilerleme?.(cases.length, secilen.length);
      const kalan = cases.filter((c) => !c.passed).length;
      if (kalan)
        return rapor(
          "failed",
          `${secilen.length} durumdan ${kalan} tanesi beklenen sonucu vermedi.`,
        );
      const insan = tanim.insan.length
        ? ` ${tanim.insan.length} ölçüt otomatik doğrulanamaz; kodunu okuyarak sen denetle.`
        : "";
      return rapor(
        "passed",
        `Denenen ${secilen.length} durumun hepsi doğru. Bu, programın her girdide doğru olduğunu kanıtlamaz.${insan}`,
      );
    } catch (e) {
      if (eski()) return durduruldu();
      const m =
        e && typeof e === "object" && "mesaj" in e ? String(e.mesaj) : "";
      return rapor("error", m || "Değerlendirme yapılamadı. Yeniden dene.");
    }
  }
}
