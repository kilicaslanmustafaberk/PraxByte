/**
 * C++ proje çıktısının beklenen metinle karşılaştırılması (0.7.7C). Saf işlevlerdir; program
 * çalıştırmaz. Kurallar:
 * - Windows satır sonu (\r\n) ile \n aynı sayılır; son satırdan sonraki tek satır sonu önemsizdir.
 * - Türkçe harfler birleşik ya da ayrık yazılmış olsa da aynıdır (NFC).
 * - Boşluk, büyük-küçük harf ve satır sırası önemlidir.
 * - Sayısal tolerans yalnız senaryo açıkça isterse uygulanır; o zaman da metin aynı olmalıdır.
 */
export interface Beklenen {
  /** Beklenen tam çıktı. `null`: metni serbest, yalnız boş olmaması istenir. */
  cikti: string | null;
  /** Metni belgelenmemiş satırlar (1'den); boş olmayan herhangi bir metin kabul edilir. */
  serbest?: number[];
  /** Sayılar arasında izin verilen en büyük fark. Verilmezse sayılar da birebir aynı olmalı. */
  tolerans?: number;
}

export interface Fark {
  satir: number;
  /** `null`: bu satır çıktıda olmamalıydı. */
  beklenen: string | null;
  /** `null`: satır yazılmadı. */
  gercek: string | null;
  neden: string;
}

export function satirlar(metin: string): string[] {
  const m = metin.normalize("NFC").replace(/\r\n/g, "\n");
  if (m === "") return [];
  return (m.endsWith("\n") ? m.slice(0, -1) : m).split("\n");
}

const SAYI = /[+-]?\d+(?:\.\d+)?/g;

function sayilarYakin(a: string, b: string, tolerans: number): boolean {
  if (a.replace(SAYI, "#") !== b.replace(SAYI, "#")) return false;
  const x = a.match(SAYI) ?? [];
  const y = b.match(SAYI) ?? [];
  // 0.1 + 0.2 gibi ikili gösterim artıkları sınırdaki değeri dışarıda bırakmasın.
  return x.every(
    (s, i) => Math.abs(Number(s) - Number(y[i])) <= tolerans + 1e-9,
  );
}

function neden(b: string, g: string): string {
  if (g.includes("\uFFFD"))
    return "Çıktıda okunamayan karakter var. Türkçe harfler UTF-8 olarak yazılmalı.";
  if (b === g.trimEnd()) return "Satırın sonunda fazladan boşluk var.";
  if (b.replace(/\s+/g, "") === g.replace(/\s+/g, ""))
    return "Yalnız boşluklar farklı.";
  if (b.toLocaleLowerCase("tr") === g.toLocaleLowerCase("tr"))
    return "Yalnız büyük-küçük harf farklı.";
  if (b.replace(SAYI, "#") === g.replace(SAYI, "#"))
    return "Metin doğru, hesaplanan sayı farklı.";
  return "Satır beklenenden farklı.";
}

/** İlk farkı döndürür; çıktı uygunsa `null`. */
export function ilkFark(beklenen: Beklenen, gercek: string): Fark | null {
  const g = satirlar(gercek);
  if (beklenen.cikti === null)
    return g.some((s) => s.trim())
      ? null
      : {
          satir: 1,
          beklenen: "(açıklayıcı bir ileti)",
          gercek: null,
          neden: "Program hiçbir ileti yazmadı.",
        };
  const b = satirlar(beklenen.cikti);
  for (let i = 0; i < Math.max(b.length, g.length); i++) {
    const x = b[i];
    const y = g[i];
    if (x === undefined)
      return {
        satir: i + 1,
        beklenen: null,
        gercek: y ?? "",
        neden: "Çıktı burada bitmeliydi; fazladan satır yazıldı.",
      };
    if (y === undefined)
      return {
        satir: i + 1,
        beklenen: x,
        gercek: null,
        neden: "Çıktı erken bitti; bu satır yazılmadı.",
      };
    if (beklenen.serbest?.includes(i + 1) && y.trim()) continue;
    if (x === y) continue;
    if (
      beklenen.tolerans !== undefined &&
      sayilarYakin(x, y, beklenen.tolerans)
    )
      continue;
    return { satir: i + 1, beklenen: x, gercek: y, neden: neden(x, y) };
  }
  return null;
}
