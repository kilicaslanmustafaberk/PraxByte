/**
 * Bilgisayar donanımı derslerinin ortak yapı taşları (0133). Ders ve soru biçimi öteki derslerinkiyle aynıdır. Kod yerine kısa
 * parça listeleri ve hesaplar durur; hiçbiri çalıştırılmaz. Sayısal yanıtlar soruların içinde hesaplanır ve
 * tests/unit/donanim.test.mjs içinde ayrıca denetlenir.
 */
import { dersKurucu } from "../javascript/ortak.ts";
import type { Section, Source } from "../types.ts";

export { BILGI, dersler, int, pick, tablo } from "../javascript/ortak.ts";

/** Anlatım bölümü; tablo verilebilir. */
export const bolum = (
  heading: string,
  paragraf: string | string[],
  ek: Partial<Pick<Section, "table">> = {},
): Section => ({ heading, paragraphs: [paragraf].flat(), ...ek });

export const ders = dersKurucu({
  id: "donanim",
  soru: "dn",
  ters: false,
  harf: true,
  girdiMetni: () => "Sonuç kaçtır?",
  ciktiMetni: "Sonuç kaçtır?",
});

/** Türkçe ondalık yazım; gereksiz sıfır bırakmaz. */
export const say = (n: number, k = 2) =>
  String(Number(n.toFixed(k))).replace(".", ",");
export const YALNIZ = "Yalnız sayıyı yaz.";

const intel = (yol: string, baslik: string): Source => ({
  title: `Intel: ${baslik}`,
  where: yol,
  url: `https://www.intel.com/content/www/us/en/gaming/resources/${yol}.html`,
});
const kingston = (yol: string, baslik: string): Source => ({
  title: `Kingston: ${baslik}`,
  where: yol,
  url: `https://www.kingston.com/en/blog/pc-performance/${yol}`,
});
export const SAAT = intel("cpu-clock-speed", "CPU clock speed");
export const GUC = intel("power-supply", "How to choose a power supply");
export const DDR = kingston(
  "ddr-memory-generation-differences",
  "DDR4 vs DDR5",
);
export const NVME = kingston("nvme-vs-sata", "NVMe vs SATA");
export const M2 = kingston("two-types-m2-vs-ssd", "2 types of M.2 SSDs");
export const ACILIS: Source = {
  title: "Microsoft Learn: Windows startup issues troubleshooting",
  where: "Boot phases",
  url: "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/windows-boot-issues-troubleshooting",
};
export const GUVENLI: Source = {
  title: "Microsoft Learn: Secure the Windows boot process",
  where: "Secure Boot",
  url: "https://learn.microsoft.com/en-us/windows/security/operating-system-security/system-security/secure-the-windows-10-boot-process",
};
