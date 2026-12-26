/**
 * C++ çalışmasının öğrenci koduyla denenmesi (0.9.5): bir kez derlenir, örnek girişler ve uç durumlar sırayla
 * çalıştırılır. Çalıştırma işini çağıran verir; böylece aynı mantık testte de kullanılır.
 */
import { calismaDurumu } from "../cpplab/bicim.ts";
import { aciklama } from "../cpplab/hataRehberi.ts";
import type { CalismaSonucu, DerlemeSonucu } from "../cpplab/types.ts";
import { cHatasi } from "../lessons/c/hataRehberi.ts";
import { ilkFark } from "../projects/cpp/karsilastir.ts";
import { SINIR } from "./cppSinir.ts";
import type { Uygulama } from "./tip.ts";

export interface DenemeDurumu {
  ad: string;
  girdi: string;
  gecti: boolean;
  /** Kalan durumda tek cümlelik neden. */
  neden: string | null;
  beklenen: string;
  gelen: string;
}
export type DenemeRaporu =
  | { tur: "derlenmedi"; satir: number | null; ileti: string; ozgun: string }
  | { tur: "durduruldu" }
  | {
      tur: "bitti";
      durumlar: DenemeDurumu[];
      /** Örnekler geçti ama uç durumlar kaldı: kod büyük olasılıkla örneğe göre yazılmış. */
      yalnizOrnek: boolean;
    };

export async function cppDene(
  u: Uygulama,
  c: {
    derle: () => Promise<DerlemeSonucu>;
    calistir: (girdi: string) => Promise<CalismaSonucu>;
    durdu: () => boolean;
    ilerleme?: (biten: number, toplam: number) => void;
  },
  dil: "cpp" | "c" = "cpp",
): Promise<DenemeRaporu> {
  const d = await c.derle();
  if (c.durdu() || d.durum === "iptal") return { tur: "durduruldu" };
  if (!d.basarili) {
    const t = d.tanilar.find((x) => x.tur === "hata") ?? d.tanilar[0];
    const ozgun = t?.ileti ?? d.hamTani.slice(0, 400);
    return {
      tur: "derlenmedi",
      satir: t?.satir ?? null,
      ileti:
        (dil === "c" ? cHatasi(ozgun)?.anlam : aciklama(ozgun)) ??
        "Derleyici bu kodu kabul etmedi.",
      ozgun,
    };
  }
  const ornek = u.ornekler.map((o) => [o.ad, o.giris, o.cikis] as const);
  const uc = (u.uclar ?? SINIR[u.id] ?? []).map(
    ([g, k], i) => [`Uç durum ${i + 1}`, g, k] as const,
  );
  const hepsi = [...ornek, ...uc];
  const durumlar: DenemeDurumu[] = [];
  for (const [ad, girdi, beklenen] of hepsi) {
    c.ilerleme?.(durumlar.length, hepsi.length);
    const r = await c.calistir(girdi);
    if (c.durdu() || r.durum === "iptal") return { tur: "durduruldu" };
    const fark = ilkFark({ cikti: beklenen }, r.stdout, r.stderr);
    const dt = calismaDurumu(r);
    const neden =
      dt.asama !== "basarili"
        ? dt.metin
        : fark
          ? `${fark.satir}. satır: ${fark.neden}`
          : null;
    durumlar.push({
      ad,
      girdi,
      gecti: neden === null,
      neden,
      beklenen,
      gelen: r.stdout,
    });
    // Süre ya da bellek sınırına takılan program sonraki durumlarda da takılır; öğrenci bekletilmez.
    if (r.durum !== "bitti") break;
  }
  return {
    tur: "bitti",
    durumlar,
    yalnizOrnek:
      durumlar.slice(0, ornek.length).every((x) => x.gecti) &&
      durumlar.some((x) => !x.gecti),
  };
}
