/**
 * Python çalışmasının gerçek yorumlayıcıyla denenmesi (0.9.7). Her giriş yeni bir işçide çalışır; önceki
 * girişin değişkenleri sonrakine taşınmaz. Çalıştırma işini çağıran verir, böylece mantık testte de kullanılır.
 */
import { pyHatasi } from "../lessons/python/hataRehberi.ts";
import { ilkFark } from "../projects/cpp/karsilastir.ts";
import type { PySonucu } from "../pylab/tip.ts";
import type { DenemeDurumu, DenemeRaporu } from "./cppDene.ts";
import type { Uygulama } from "./tip.ts";

export type PyCevap = { sonuc: PySonucu; cikti: string } | null;

const BITIS: Partial<Record<PySonucu["bitis"], string>> = {
  adim: "Program çok uzun sürdü. Döngünün koşulu yanlış olmayabiliyor mu?",
  cikti: "Program çok fazla yazı üretti. Büyük olasılıkla döngü bitmiyor.",
  bellek: "Programın belleği doldu.",
  acilmadi: "Python açılamadı. Yeniden dene.",
};

export async function pyDene(
  u: Uygulama,
  c: {
    /** Durdurulursa null döner. */
    calistir: (girdi: string) => Promise<PyCevap>;
    ilerleme?: (biten: number, toplam: number) => void;
  },
): Promise<DenemeRaporu> {
  const hepsi = [
    ...u.ornekler.map((o) => [o.ad, o.giris, o.cikis] as const),
    ...(u.uclar ?? []).map(([g, k], i) => [`Uç durum ${i + 1}`, g, k] as const),
  ];
  const durumlar: DenemeDurumu[] = [];
  // Yazım hatası ve bitmeyen döngü ilk girişte anlaşılır; ötekiler üçer üçer aynı anda çalışır.
  let grup: Promise<PyCevap>[] = [];
  for (const [i, [ad, girdi, beklenen]] of hepsi.entries()) {
    c.ilerleme?.(i, hepsi.length);
    if (i === 0) grup = [c.calistir(girdi)];
    else if ((i - 1) % 3 === 0)
      grup.push(...hepsi.slice(i, i + 3).map((x) => c.calistir(x[1])));
    const r = await grup[i];
    if (!r) return { tur: "durduruldu" };
    const { hata, bitis } = r.sonuc;
    if (hata && /^(Syntax|Indentation|Tab)Error$/.test(hata.ad)) {
      const ozgun = `${hata.ad}: ${hata.ileti}`;
      return {
        tur: "derlenmedi",
        satir: hata.satir,
        ileti: pyHatasi(ozgun)?.anlam ?? "Python bu satırı anlayamadı.",
        ozgun,
      };
    }
    const fark = ilkFark({ cikti: beklenen }, r.cikti, "");
    const ozgun = hata ? `${hata.ad}: ${hata.ileti}` : "";
    const neden = hata
      ? `${hata.satir ? `${hata.satir}. satır: ` : ""}${
          hata.ad === "EOFError"
            ? "Program, verilen girişten fazlasını okumak istedi."
            : (pyHatasi(ozgun)?.anlam ?? "Program bir hatayla durdu.")
        } (${ozgun})`
      : (BITIS[bitis] ?? (fark ? `${fark.satir}. satır: ${fark.neden}` : null));
    durumlar.push({
      ad,
      girdi,
      gecti: neden === null,
      neden,
      beklenen,
      gelen: r.cikti,
    });
    if (bitis !== "bitti" && bitis !== "hata") break;
  }
  const ornek = u.ornekler.length;
  return {
    tur: "bitti",
    durumlar,
    yalnizOrnek:
      durumlar.slice(0, ornek).every((x) => x.gecti) &&
      durumlar.some((x) => !x.gecti),
  };
}
