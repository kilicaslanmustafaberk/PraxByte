/**
 * Bir komutun hangi alanı değiştirdiği (0.9.9). Açıklama komut adından değil, iki depo durumunun farkından
 * çıkarılır; bu yüzden hata veren ya da hiçbir şey yapmayan komut da doğru görünür.
 */
import { cev } from "../dil/index.ts";
import { agacAl, basCommit, basDali, calistir, type Depo } from "./depo.ts";
import type { Agac } from "./nesne.ts";

export type AlanAdi = "calisma" | "hazirlik" | "bas" | "dallar" | "uzak";
export interface Etki {
  alan: AlanAdi;
  ad: string;
  degisti: boolean;
  /** Değişen dosyalar, dallar ya da HEAD'in eski ve yeni yeri. */
  ayrinti: string[];
}

const ADLAR: Record<AlanAdi, string> = {
  calisma: cev("Çalışma klasörü"),
  hazirlik: cev("Hazırlık alanı"),
  bas: cev("HEAD (bulunduğun yer)"),
  dallar: cev("Dallar, etiketler, stash"),
  uzak: cev("Uzak depo"),
};
const farkli = (a: Agac, b: Agac) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((y) => a[y] !== b[y])
    .sort();
const yer = (d: Depo) => {
  const k = basCommit(d)?.slice(0, 7) ?? cev("commit yok");
  return basDali(d) ? `${basDali(d)} (${k})` : k;
};
/** Eklenen, silinen ya da yer değiştiren adlar. */
const adFarki = (
  a: Record<string, string | undefined>,
  b: Record<string, string | undefined>,
) => farkli(a as Agac, b as Agac);

export function etki(once: Depo, sonra: Depo): Etki[] {
  const etiketler = (d: Depo) =>
    Object.fromEntries(
      Object.entries(d.etiketler).map(([a, e]) => [a, e.commit]),
    );
  const zula = (d: Depo) =>
    Object.fromEntries(d.zula.map((z) => [z.kimlik, z.kimlik]));
  const uzak = (d: Depo) => ({
    ...Object.fromEntries(
      Object.entries(d.sunucu?.dallar ?? {}).map(([a, k]) => [a, k]),
    ),
    ...Object.fromEntries(
      Object.entries(d.sunucu?.etiketler ?? {}).map(([a, e]) => [a, e.commit]),
    ),
  });
  const zulaFarki = adFarki(zula(once), zula(sonra)).length > 0;
  const l: Record<AlanAdi, string[]> = {
    calisma: farkli(once.dosyalar, sonra.dosyalar),
    hazirlik: farkli(once.hazirlik, sonra.hazirlik),
    bas: yer(once) === yer(sonra) ? [] : [`${yer(once)} → ${yer(sonra)}`],
    dallar: [
      ...adFarki(once.dallar, sonra.dallar),
      ...adFarki(once.uzakDallar, sonra.uzakDallar),
      ...adFarki(etiketler(once), etiketler(sonra)),
      ...(zulaFarki ? ["stash"] : []),
    ],
    uzak: once.sunucu ? adFarki(uzak(once), uzak(sonra)) : [],
  };
  return (Object.keys(ADLAR) as AlanAdi[]).map((alan) => ({
    alan,
    ad: ADLAR[alan],
    degisti: l[alan].length > 0,
    ayrinti: l[alan],
  }));
}

export interface ResetSatiri {
  komut: string;
  etkiler: Etki[];
  /** Kaydedilmemiş ya da geri alınan işten klasörde kalmayan dosyalar. */
  kaybolan: string[];
}
/**
 * `git reset` biçimlerini öğrencinin kendi deposunun kopyasında dener; depo değişmez. Tek commit varsa ya da
 * birleştirme sürüyorsa karşılaştırma yapılamaz ve null döner.
 */
export function resetKarsilastir(depo: Depo): ResetSatiri[] | null {
  const bas = basCommit(depo);
  if (!bas || depo.birlesme || !depo.commitler[bas]?.ebeveyn.length)
    return null;
  const son = agacAl(depo, bas);
  return ["--soft", "--mixed", "--hard"].map((kip) => {
    const komut = `git reset ${kip} HEAD~1`;
    const { depo: sonra } = calistir(depo, komut);
    return {
      komut,
      etkiler: etki(depo, sonra).filter((e) =>
        ["calisma", "hazirlik", "bas"].includes(e.alan),
      ),
      kaybolan: farkli(depo.dosyalar, sonra.dosyalar).filter(
        (y) => depo.dosyalar[y] !== undefined || son[y] !== undefined,
      ),
    };
  });
}
