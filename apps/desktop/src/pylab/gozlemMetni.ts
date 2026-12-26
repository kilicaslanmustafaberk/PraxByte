/**
 * Python hatasının, hata anındaki gerçek değerlerle anlatımı (0.9.7). Değerler çalışan programdan gelir
 * (konuk.py `_gozlem`); okunamayan değer için cümle kurulmaz.
 */
import { cev } from "../dil/index.ts";
import { gecerliIndisler } from "../lessons/indisler.ts";
import type { PyHatasi } from "./tip.ts";

export interface Anlatim {
  neden: string;
  duzeltme?: string;
}
export function gozlemMetni(h: PyHatasi): Anlatim | null {
  const g = h.gozlem;
  if (!g) return null;
  if (g.tur === "indeks") {
    const sayi = /^-?\d+$/.test(g.indis);
    if (!g.uzunluk)
      return {
        neden: cev(
          "{0} boş; içinde hiç eleman yok. Boş bir listeden eleman okunamaz.",
          g.kap,
        ),
        duzeltme: `if ${g.kap}:\n    print(${g.kap}[0])`,
      };
    const kap =
      g.cins === "str"
        ? cev("{0} metninde {1} karakter var.", g.kap, g.uzunluk)
        : cev("{0} içinde {1} eleman var.", g.kap, g.uzunluk);
    return {
      neden: `${kap} ${cev("Baştan sayarken kullanabileceğin indisler: {0}.", gecerliIndisler(g.uzunluk))} ${
        sayi
          ? cev(
              "Sen {0} numaralı elemanı istedin; böyle bir eleman yok.",
              g.deger,
            )
          : cev(
              "{0} ifadesinin değeri {1} olduğu için bulunmayan bir elemana erişmeye çalıştın.",
              g.indis,
              g.deger,
            )
      }`,
      duzeltme: sayi
        ? `print(${g.kap}[${g.uzunluk - 1}])  # ${cev("son eleman")}`
        : `if 0 <= ${g.indis} < len(${g.kap}):\n    print(${g.kap}[${g.indis}])\nelse:\n    print("${cev("Böyle bir sıra yok")}")`,
    };
  }
  if (g.tur === "anahtar")
    return {
      neden: `${cev("{0} sözlüğünde {1} anahtarı yok.", g.kap, g.deger)} ${
        g.uzunluk
          ? cev(
              "Bulunan anahtarlar: {0}{1}.",
              g.anahtarlar.join(", "),
              g.uzunluk > g.anahtarlar.length ? "…" : "",
            )
          : cev("Sözlük boş.")
      }`,
      duzeltme: `print(${g.kap}.get(${g.indis}, "${cev("yok")}"))`,
    };
  if (g.tur === "sifir") {
    const sayi = /^[\d.]+$/.test(g.indis);
    return {
      neden: sayi
        ? cev("Bölen doğrudan 0 yazılmış. Bir sayı sıfıra bölünemez.")
        : cev(
            "Bölen olarak kullandığın {0} o anda 0. Bir sayı sıfıra bölünemez.",
            g.indis,
          ),
      ...(sayi
        ? {}
        : {
            duzeltme: `if ${g.indis} != 0:\n    print(100 / ${g.indis})`,
          }),
    };
  }
  if (g.sonra)
    return {
      neden: cev(
        "{0} adına değer veriyorsun, ama daha aşağıda. Bu satır çalıştığında ad henüz yoktu.",
        g.kap,
      ),
    };
  if (g.yakin)
    return {
      neden: cev(
        "{0} adında bir şey yok, ama {1} var. Büyük olasılıkla yazım farkı.",
        g.kap,
        g.yakin,
      ),
      duzeltme: g.yakin,
    };
  return {
    neden: cev(
      "{0} adına bu satırdan önce hiç değer verilmedi. Metin yazmak istediysen tırnak içine al.",
      g.kap,
    ),
  };
}
