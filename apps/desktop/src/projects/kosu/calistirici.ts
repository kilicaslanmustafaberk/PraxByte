/**
 * Python, C ve Arduino projelerinin uygulama içindeki değerlendiricisi (0.9.8). `runner.ts` ile aynı sözleşmeyi
 * uygular; çalışma alanı hangisini kullandığını bilmez. Python kendi işçisinde, C ve Arduino programı
 * C++ laboratuvarının yalıtılmış ortamında çalışır.
 */
import { CppServisi } from "../../cpplab/api";
import { tuzakAciklamasi, tuzakBasligi } from "../../cpplab/tuzak";
import type { CalismaSonucu, DerlemeSonucu } from "../../cpplab/types";
import { arduinoProgrami } from "../../devre/arduinoKaynak";
import { DevreKosusu } from "../../devre/kosu";
import { sahne } from "../../devre/sahneler";
import { cev } from "../../dil";
import type { SessionKey } from "../../profile/api";
import { type PyKosu, pythonCalistir } from "../../pylab/calistir";
import type { PySonucu } from "../../pylab/tip";
import { loadProject } from "../catalog";
import {
  type CppCalistirici,
  CppDegerlendirici,
  type CppEvalReport,
  derlemeSorunlari,
} from "../cpp/degerlendir";
import type { Runner } from "../runner";
import type { CaseResult, EvalMode, EvalReport, EvalStatus } from "../types";
import { arduinoSonucu } from "./arduinoDenetim";
import { pyCalistirici } from "./py";
import type {
  ArduinoDegerlendirme,
  KosuDegerlendirme,
  MetinDegerlendirme,
} from "./tanim";

/** Metin karşılaştırmasının ayrıntısını proje ekranının ortak sınama biçimine çevirir. */
export function ortakBicim(r: CppEvalReport): EvalReport {
  return {
    ...r,
    cases: r.cases.map(
      (c): CaseResult => ({
        ...c,
        ...(c.hidden
          ? {}
          : {
              shown: [
                {
                  label: cev("Girdi"),
                  value: c.girdi?.trimEnd() || cev("(boş)"),
                },
                {
                  label: cev("Beklenen çıktı"),
                  value: c.beklenen?.map((x) => x.metin).join("\n") ?? "",
                },
                {
                  label: cev("Programının çıktısı"),
                  value:
                    c.gercek?.map((x) => x.metin).join("\n") || cev("(boş)"),
                },
                ...(c.ipuclari[0]
                  ? [{ label: cev("İpucu"), value: c.ipuclari[0] }]
                  : []),
              ],
            }),
      }),
    ),
  };
}

export function createKosuRunner(session: SessionKey): Runner {
  const metin = new CppDegerlendirici();
  let servis: CppServisi | null = null;
  let istek: number | null = null;
  let no = 0;
  const pyler = new Set<PyKosu>();
  const derleyici = async () => {
    if (servis) return servis;
    const s = new CppServisi();
    await s.ac(session, (o) => {
      istek = o.tur === "bitti" ? null : o.istek;
    });
    servis = s;
    return s;
  };
  const birak = () => {
    const s = servis;
    servis = null;
    istek = null;
    void s?.kapat().catch(() => {});
  };
  const cancel = () => {
    no += 1;
    metin.cancel();
    for (const k of pyler) k.durdur();
    pyler.clear();
    if (istek !== null) void servis?.iptal(istek).catch(() => {});
  };

  /** Python programını yeni bir işçide çalıştırır; hazır satırlar bitince program girdi sonunu görür. */
  const py = (i: {
    kod: string;
    girdi: string[];
    dosyalar: Record<string, string>;
  }) =>
    new Promise<{ sonuc: PySonucu; cikti: string }>((coz) => {
      let cikti = "";
      const k = pythonCalistir(
        { ...i, ad: "proje.py", moduller: {}, izle: false },
        (x) => {
          if (x.t === "yaz")
            for (const [tur, m] of x.parcalar) cikti += tur === "log" ? m : "";
          else if (x.t === "sor") k.yanitla(null);
          else if (x.t === "son" || x.t === "acilmadi") {
            pyler.delete(k);
            coz({
              cikti,
              sonuc:
                x.t === "son"
                  ? x.sonuc
                  : {
                      bitis: "acilmadi",
                      hata: null,
                      degiskenler: [],
                      dosyalar: {},
                    },
            });
          }
        },
      );
      pyler.add(k);
    });

  const cCalistirici = async (kod: string): Promise<CppCalistirici> => {
    const s = await derleyici();
    return {
      derle: () => s.cDerle(kod),
      calistir: (g) => s.calistir(g),
      iptal: () => {
        if (istek !== null) void s.iptal(istek).catch(() => {});
      },
    };
  };

  /** Arduino taslağını bir senaryoyla çalıştırır. */
  const arduinoKos = async (
    s: CppServisi,
    tanim: ArduinoDegerlendirme,
    x: ArduinoDegerlendirme["senaryolar"][number],
  ): Promise<{ kosu: DevreKosusu; son: CalismaSonucu }> => {
    const devre = sahne(tanim.sahne)?.devre;
    if (!devre) throw new Error(tanim.sahne);
    const metin = new TextDecoder();
    // Kapatma isteği programın son satırından sonra gider; geç kalan yazma hatası sonucu değiştirmez.
    const gonder = (m: string | null) => {
      if (istek === null) return void setTimeout(gonder, 5, m);
      void s.girdiGonder(istek, m).catch(() => {});
    };
    const kosu = new DevreKosusu(devre, x.sure, x.olaylar ?? [], gonder);
    const son = await s.calistir("", (a) => {
      if (a.tur === "cikti")
        kosu.ver(metin.decode(Uint8Array.from(a.veri), { stream: true }));
    });
    return { kosu, son };
  };

  const arduino = async (
    projectId: string,
    tanim: ArduinoDegerlendirme,
    kod: string,
    mode: EvalMode,
  ): Promise<EvalReport> => {
    const ben = no;
    const t0 = performance.now();
    const secilen =
      mode === "syntax"
        ? []
        : tanim.senaryolar.filter((x) => mode === "full" || !x.gizli);
    const cases: CaseResult[] = [];
    let d: DerlemeSonucu | null = null;
    const rapor = (status: EvalStatus, message: string): EvalReport => {
      const ids =
        cases.length === secilen.length
          ? [...new Set(secilen.flatMap((x) => gereksinimler(x)))].sort()
          : [];
      return {
        runId: ben,
        projectId,
        mode,
        status,
        problems: d ? derlemeSorunlari(d) : [],
        cases,
        requirements: ids.map((id) => ({
          id,
          passed: !cases.some((c) =>
            c.failures.some((f) => f.requirement === id),
          ),
        })),
        passed: cases.filter((c) => c.passed).length,
        total: secilen.length,
        ms: performance.now() - t0,
        message,
      };
    };
    const durdu = () => {
      cases.length = 0;
      return rapor("cancelled", cev("Değerlendirme durduruldu."));
    };
    const s = await derleyici();
    d = await s.arduinoDerle(arduinoProgrami(kod));
    if (ben !== no || d.durum === "iptal") return durdu();
    if (!d.basarili)
      return rapor(
        "error",
        cev("Program derlenmedi. Önce derleme hatalarını düzelt."),
      );
    if (mode === "syntax")
      return rapor(
        "passed",
        cev("Program derlendi. Davranışı henüz sınanmadı."),
      );
    for (const x of secilen) {
      const { kosu, son } = await arduinoKos(s, tanim, x);
      if (ben !== no || son.durum === "iptal") return durdu();
      if (son.durum !== "bitti" && !son.tuzak)
        return rapor(
          "timeout",
          cev(
            "Program benzetimin sonuna ulaşmadı. delay ya da millis çağrılmayan, bitmeyen bir döngü olabilir.",
          ),
        );
      cases.push(
        arduinoSonucu(
          x,
          kosu,
          son.tuzak
            ? cev(
                "Program durduruldu: {0}. {1}",
                tuzakBasligi(son.tuzak, son.stderr),
                tuzakAciklamasi(son.tuzak, son.stderr).oneri,
              )
            : null,
        ),
      );
    }
    const kalan = cases.filter((c) => !c.passed).length;
    return kalan
      ? rapor(
          "failed",
          cev(
            "{0} durumdan {1} tanesi beklenen sonucu vermedi.",
            cases.length,
            kalan,
          ),
        )
      : rapor(
          "passed",
          cev(
            "Denenen {0} durumun hepsi doğru. Sonuç benzetimdendir; gerçek kartta ayrıca denenmelidir.",
            cases.length,
          ),
        );
  };

  return {
    async run(projectId, code, mode) {
      cancel();
      const ben = no;
      const content = await loadProject(projectId);
      const tanim = content.evaluation as KosuDegerlendirme;
      try {
        if (tanim.tur === "arduino")
          return await arduino(projectId, tanim, code, mode);
        const c =
          content.language === "python"
            ? pyCalistirici(code, tanim as MetinDegerlendirme, mode, py, () => {
                for (const k of pyler) k.durdur();
              })
            : await cCalistirici(code);
        const r = ortakBicim(await metin.run(projectId, tanim, c, mode));
        return ben === no ? r : { ...r, status: "cancelled" };
      } catch (e) {
        // Paket yoksa ya da oturum kapanmışsa nedeni olduğu gibi gösterilir; sonraki deneme yeni oturum açar.
        birak();
        const m =
          e && typeof e === "object" && "mesaj" in e ? String(e.mesaj) : "";
        return {
          runId: ben,
          projectId,
          mode,
          status: ben === no ? "error" : "cancelled",
          problems: [],
          cases: [],
          requirements: [],
          passed: 0,
          total: 0,
          ms: 0,
          message: m || cev("Değerlendirme yapılamadı. Yeniden dene."),
        };
      }
    },
    cancel,
    dispose() {
      cancel();
      birak();
    },
    workers: () => pyler.size,
  };
}
const gereksinimler = (x: ArduinoDegerlendirme["senaryolar"][number]) => [
  ...(x.kontroller ?? []).map((k) => k.gereksinim),
  ...(x.seri ?? []).map((k) => k.gereksinim),
  ...(x.seriYok ?? []).map((k) => k.gereksinim),
  ...(x.yumusak ? [x.yumusak.gereksinim] : []),
];
