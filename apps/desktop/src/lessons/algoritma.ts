/**
 * Algoritma karşılaştırmasının hesabı (0.9.4). Süre ölçülmez: süre bilgisayara göre değişir. Bunun yerine
 * değer karşılaştırmaları ve diziye yazmalar sayılır. Ekrandaki C++ kodu aynı sayıları verir;
 * `tools/egitim/arac-dogrula.mjs` kodu derleyip bunu denetler.
 */
export type Duzen = "karisik" | "sirali" | "ters" | "tekrarli";
export const DUZENLER: Duzen[] = ["karisik", "sirali", "ters", "tekrarli"];
export const BOYLAR = [8, 16, 32, 64, 128, 256];

/** Aynı seçim hep aynı diziyi verir; sonuçlar tekrar denenince değişmez. */
export function diziYap(duzen: Duzen, n: number): number[] {
  const d = Array.from({ length: n }, (_, i) => i + 1);
  if (duzen === "sirali") return d;
  if (duzen === "ters") return d.reverse();
  let t = 2027;
  const sonraki = (ust: number) => {
    t = (t * 1103 + 12345) % 65536;
    return t % ust;
  };
  if (duzen === "tekrarli") return d.map(() => 1 + sonraki(4));
  for (let i = n - 1; i > 0; i--) {
    const j = sonraki(i + 1);
    [d[i], d[j]] = [d[j] as number, d[i] as number];
  }
  return d;
}

export interface Sayim {
  karsilastirma: number;
  yazma: number;
}
export interface Siralama {
  id: "kabarcik" | "secme" | "ekleme" | "birlestirme";
  sirala: (d: number[]) => Sayim;
  kod: string;
}

const g = (d: number[], i: number) => d[i] as number;

export const SIRALAMALAR: Siralama[] = [
  {
    id: "kabarcik",
    sirala: (d) => {
      let [k, y] = [0, 0];
      for (let son = d.length - 1; son > 0; son--) {
        let degisti = false;
        for (let i = 0; i < son; i++) {
          k++;
          if (g(d, i) > g(d, i + 1)) {
            [d[i], d[i + 1]] = [g(d, i + 1), g(d, i)];
            y += 2;
            degisti = true;
          }
        }
        if (!degisti) break;
      }
      return { karsilastirma: k, yazma: y };
    },
    kod: `void sirala(std::vector<int>& d) {
    for (int son = static_cast<int>(d.size()) - 1; son > 0; --son) {
        bool degisti = false;
        for (int i = 0; i < son; ++i) {
            ++karsilastirma;
            if (d[i] > d[i + 1]) {
                std::swap(d[i], d[i + 1]);
                yazma += 2;
                degisti = true;
            }
        }
        if (!degisti) break;  // dizi zaten sıralı
    }
}`,
  },
  {
    id: "secme",
    sirala: (d) => {
      let [k, y] = [0, 0];
      for (let i = 0; i + 1 < d.length; i++) {
        let enKucuk = i;
        for (let j = i + 1; j < d.length; j++) {
          k++;
          if (g(d, j) < g(d, enKucuk)) enKucuk = j;
        }
        if (enKucuk !== i) {
          [d[i], d[enKucuk]] = [g(d, enKucuk), g(d, i)];
          y += 2;
        }
      }
      return { karsilastirma: k, yazma: y };
    },
    kod: `void sirala(std::vector<int>& d) {
    const int n = static_cast<int>(d.size());
    for (int i = 0; i + 1 < n; ++i) {
        int enKucuk = i;
        for (int j = i + 1; j < n; ++j) {
            ++karsilastirma;
            if (d[j] < d[enKucuk]) enKucuk = j;
        }
        if (enKucuk != i) {
            std::swap(d[i], d[enKucuk]);
            yazma += 2;
        }
    }
}`,
  },
  {
    id: "ekleme",
    sirala: (d) => {
      let [k, y] = [0, 0];
      for (let i = 1; i < d.length; i++) {
        const deger = g(d, i);
        let j = i;
        while (j > 0) {
          k++;
          if (g(d, j - 1) <= deger) break;
          d[j] = g(d, j - 1);
          y++;
          j--;
        }
        if (j !== i) {
          d[j] = deger;
          y++;
        }
      }
      return { karsilastirma: k, yazma: y };
    },
    kod: `void sirala(std::vector<int>& d) {
    const int n = static_cast<int>(d.size());
    for (int i = 1; i < n; ++i) {
        const int deger = d[i];
        int j = i;
        while (j > 0) {
            ++karsilastirma;
            if (d[j - 1] <= deger) break;  // yeri bulundu
            d[j] = d[j - 1];
            ++yazma;
            --j;
        }
        if (j != i) {
            d[j] = deger;
            ++yazma;
        }
    }
}`,
  },
  {
    id: "birlestirme",
    sirala: (d) => {
      let [k, y] = [0, 0];
      const bol = (bas: number, son: number) => {
        if (son - bas < 2) return;
        const orta = bas + Math.floor((son - bas) / 2);
        bol(bas, orta);
        bol(orta, son);
        const gecici: number[] = [];
        let [i, j] = [bas, orta];
        while (i < orta && j < son) {
          k++;
          gecici.push(g(d, i) <= g(d, j) ? g(d, i++) : g(d, j++));
        }
        while (i < orta) gecici.push(g(d, i++));
        while (j < son) gecici.push(g(d, j++));
        for (const x of gecici) {
          d[bas++] = x;
          y++;
        }
      };
      bol(0, d.length);
      return { karsilastirma: k, yazma: y };
    },
    kod: `void bol(std::vector<int>& d, int bas, int son) {
    if (son - bas < 2) return;
    const int orta = bas + (son - bas) / 2;
    bol(d, bas, orta);
    bol(d, orta, son);
    std::vector<int> gecici;
    int i = bas, j = orta;
    while (i < orta && j < son) {
        ++karsilastirma;
        gecici.push_back(d[i] <= d[j] ? d[i++] : d[j++]);
    }
    while (i < orta) gecici.push_back(d[i++]);
    while (j < son) gecici.push_back(d[j++]);
    for (int x : gecici) {
        d[bas++] = x;
        ++yazma;
    }
}

void sirala(std::vector<int>& d) {
    bol(d, 0, static_cast<int>(d.size()));
}`,
  },
];

/** Sıralı 1..n dizisinde aranan değere kaç elemana bakılarak ulaşılır? Bulunmazsa da sayılır. */
export const dogrusalArama = (n: number, aranan: number): number =>
  aranan >= 1 && aranan <= n ? aranan : n;
export function ikiliArama(n: number, aranan: number): number {
  let [bas, son, bakilan] = [1, n, 0];
  while (bas <= son) {
    const orta = Math.floor((bas + son) / 2);
    bakilan++;
    if (orta === aranan) break;
    if (orta < aranan) bas = orta + 1;
    else son = orta - 1;
  }
  return bakilan;
}
