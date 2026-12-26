/** Konsol şekilleri (0.9.4): iç içe döngüyle çizilen şekiller. Kodlar `arac-dogrula.mjs` ile derlenip karşılaştırılır. */
export interface Sekil {
  id: string;
  ad: string;
  /** Satır numarasından (1'den başlar) o satırda ne yazılacağını bulduran kural. */
  kural: string;
  satir: (i: number, n: number) => string;
  /** Döngünün gövdesi; n tanımlıdır. */
  govde: string;
  boy?: (n: number) => number;
}
const x = (s: string, n: number) => s.repeat(Math.max(0, n));

export const SEKILLER: Sekil[] = [
  {
    id: "kare",
    ad: "Dolu kare",
    kural: "Her satırda n yıldız vardır; satır numarası sonucu değiştirmez.",
    satir: (_, n) => x("*", n),
    govde: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= n; ++j) std::cout << '*';
    std::cout << '\\n';
}`,
  },
  {
    id: "cerceve",
    ad: "Boş kare",
    kural:
      "İlk ve son satır ile ilk ve son sütunda yıldız, diğer yerlerde boşluk vardır.",
    satir: (i, n) => (i === 1 || i === n ? x("*", n) : `*${x(" ", n - 2)}*`),
    govde: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= n; ++j) {
        const bool kenar = i == 1 || i == n || j == 1 || j == n;
        std::cout << (kenar ? '*' : ' ');
    }
    std::cout << '\\n';
}`,
  },
  {
    id: "ucgen",
    ad: "Dik üçgen",
    kural: "i. satırda i yıldız vardır.",
    satir: (i) => x("*", i),
    govde: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= i; ++j) std::cout << '*';
    std::cout << '\\n';
}`,
  },
  {
    id: "ters-ucgen",
    ad: "Ters üçgen",
    kural: "i. satırda n - i + 1 yıldız vardır.",
    satir: (i, n) => x("*", n - i + 1),
    govde: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= n - i + 1; ++j) std::cout << '*';
    std::cout << '\\n';
}`,
  },
  {
    id: "piramit",
    ad: "Piramit",
    kural: "i. satırda önce n - i boşluk, sonra 2 * i - 1 yıldız vardır.",
    satir: (i, n) => x(" ", n - i) + x("*", 2 * i - 1),
    govde: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= n - i; ++j) std::cout << ' ';
    for (int j = 1; j <= 2 * i - 1; ++j) std::cout << '*';
    std::cout << '\\n';
}`,
  },
  {
    id: "elmas",
    ad: "Elmas",
    kural:
      "2 * n - 1 satır vardır. Ortaya uzaklık u ise u boşluk, ardından 2 * (n - u) - 1 yıldız yazılır.",
    boy: (n) => 2 * n - 1,
    satir: (i, n) => {
      const u = Math.abs(n - i);
      return x(" ", u) + x("*", 2 * (n - u) - 1);
    },
    govde: `for (int i = 1; i <= 2 * n - 1; ++i) {
    const int u = i < n ? n - i : i - n;
    for (int j = 1; j <= u; ++j) std::cout << ' ';
    for (int j = 1; j <= 2 * (n - u) - 1; ++j) std::cout << '*';
    std::cout << '\\n';
}`,
  },
  {
    id: "satranc",
    ad: "Satranç deseni",
    kural: "Satır ile sütunun toplamı çiftse #, tekse nokta yazılır.",
    satir: (i, n) =>
      Array.from({ length: n }, (_, j) => ((i + j + 1) % 2 ? "." : "#")).join(
        "",
      ),
    govde: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= n; ++j) std::cout << ((i + j) % 2 == 0 ? '#' : '.');
    std::cout << '\\n';
}`,
  },
  {
    id: "sayi-ucgeni",
    ad: "Sayı üçgeni",
    kural: "i. satırda 1'den i'ye kadar olan sayılar yan yana yazılır.",
    satir: (i) => Array.from({ length: i }, (_, j) => j + 1).join(""),
    govde: `for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= i; ++j) std::cout << j;
    std::cout << '\\n';
}`,
  },
];

export const sekilCiz = (s: Sekil, n: number): string[] =>
  Array.from({ length: s.boy?.(n) ?? n }, (_, i) => s.satir(i + 1, n));

export const sekilKodu = (s: Sekil, n: number): string =>
  `#include <iostream>

int main() {
    const int n = ${n};
${s.govde.replace(/^/gm, "    ")}
}`;
