import { cev } from "../../dil/index.ts";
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
    return cev(
      "Çıktıda okunamayan karakter var. Türkçe harfler UTF-8 olarak yazılmalı.",
    );
  if (b === g.trimEnd()) return cev("Satırın sonunda fazladan boşluk var.");
  if (b.replace(/\s+/g, "") === g.replace(/\s+/g, ""))
    return cev("Yalnız boşluklar farklı.");
  if (b.toLocaleLowerCase("tr") === g.toLocaleLowerCase("tr"))
    return cev("Yalnız büyük-küçük harf farklı.");
  if (b.replace(SAYI, "#") === g.replace(SAYI, "#"))
    return cev("Metin doğru, hesaplanan sayı farklı.");
  return cev("Satır beklenenden farklı.");
}

/** Tek satır kuralı: aynı metin, serbest satır ya da istenmişse sayısal yakınlık. */
function satirUyar(
  beklenen: Beklenen,
  i: number,
  x: string,
  y: string,
): boolean {
  return (
    x === y ||
    (!!beklenen.serbest?.includes(i + 1) && y.trim() !== "") ||
    (beklenen.tolerans !== undefined && sayilarYakin(x, y, beklenen.tolerans))
  );
}

/** Ekranda gösterilen en çok satır; bitmeyen döngünün çıktısı sayfayı doldurmasın. */
export const GOSTERILEN_SATIR = 200;

export interface SatirFarki {
  metin: string;
  farkli: boolean;
}

/**
 * İki çıktının satırlarını en uzun ortak sırayla eşler ve eşleşmeyenleri işaretler. Eksik bir
 * satır yüzünden sonraki doğru satırlar farklı görünmez. Yalnız gösterim içindir; geçti ya da
 * kaldı kararını `ilkFark` verir.
 */
export function satirFarklari(
  beklenen: Beklenen,
  gercek: string,
): { beklenen: SatirFarki[]; gercek: SatirFarki[]; kesilen: number } {
  const tum = satirlar(gercek);
  const b = satirlar(beklenen.cikti ?? "").slice(0, GOSTERILEN_SATIR);
  const g = tum.slice(0, GOSTERILEN_SATIR);
  const uyar = (i: number, j: number) =>
    satirUyar(beklenen, i, b[i] as string, g[j] as string);
  // uzun[i][j]: b[i..] ile g[j..] arasındaki en uzun ortak sıra.
  const uzun = Array.from({ length: b.length + 1 }, () =>
    new Array<number>(g.length + 1).fill(0),
  );
  const al = (i: number, j: number) => uzun[i]?.[j] ?? 0;
  for (let i = b.length - 1; i >= 0; i--)
    for (let j = g.length - 1; j >= 0; j--)
      (uzun[i] as number[])[j] = uyar(i, j)
        ? al(i + 1, j + 1) + 1
        : Math.max(al(i + 1, j), al(i, j + 1));
  const bs = b.map((metin) => ({ metin, farkli: beklenen.cikti !== null }));
  const gs = g.map((metin) => ({ metin, farkli: beklenen.cikti !== null }));
  let i = 0;
  let j = 0;
  while (i < b.length && j < g.length) {
    if (uyar(i, j) && al(i, j) === al(i + 1, j + 1) + 1) {
      (bs[i++] as SatirFarki).farkli = false;
      (gs[j++] as SatirFarki).farkli = false;
    } else if (al(i + 1, j) >= al(i, j + 1)) i++;
    else j++;
  }
  return { beklenen: bs, gercek: gs, kesilen: tum.length - g.length };
}

/**
 * İlk farkı döndürür; çıktı uygunsa `null`. Metni serbest ileti `std::cerr` ile de yazılmış
 * olabilir; görev bunun yerini belirtmez.
 */
export function ilkFark(
  beklenen: Beklenen,
  gercek: string,
  hataCiktisi = "",
): Fark | null {
  const g = satirlar(gercek);
  if (beklenen.cikti === null)
    return g.some((s) => s.trim()) || hataCiktisi.trim()
      ? null
      : {
          satir: 1,
          beklenen: cev("(açıklayıcı bir ileti)"),
          gercek: null,
          neden: cev("Program hiçbir ileti yazmadı."),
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
        neden: cev("Çıktı burada bitmeliydi; fazladan satır yazıldı."),
      };
    if (y === undefined)
      return {
        satir: i + 1,
        beklenen: x,
        gercek: null,
        neden: satirlar(hataCiktisi).includes(x)
          ? cev(
              "Bu satır std::cerr ile yazılmış. Beklenen çıktı std::cout ile yazılmalı.",
            )
          : cev("Çıktı erken bitti; bu satır yazılmadı."),
      };
    if (satirUyar(beklenen, i, x, y)) continue;
    return { satir: i + 1, beklenen: x, gercek: y, neden: neden(x, y) };
  }
  return null;
}
