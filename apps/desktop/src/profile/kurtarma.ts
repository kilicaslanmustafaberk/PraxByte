import { cev } from "../dil/index.ts";
import type { Backup } from "./backup";
import { NAME_MAX_CHARS, similarNames } from "./names.ts";

/** Silinmiş profilin bir yedeğinin özeti. Not başlığı, kod ve metin taşımaz. */
export interface YedekOnizleme {
  yedek: Backup;
  durum:
    | "hazir"
    | "bozuk"
    | "yeni-surum"
    | "koruma-taninmiyor"
    | "baska-profil";
  isim: string | null;
  avatar: number;
  ders: number;
  notlar: number;
  proje: number;
}
export interface SilinenProfil {
  kimlik: string;
  yedekler: YedekOnizleme[];
}

/** Ad kullanılıyorsa ayırt edici bir ek önerir; sonuç ad sınırını aşmaz. */
export function kurtarmaAdi(ad: string, var_olan: readonly string[]): string {
  for (let i = 1; ; i++) {
    const ek =
      i === 1
        ? ""
        : i === 2
          ? cev(" (kurtarılan)")
          : cev(" (kurtarılan {0})", i - 1);
    const aday =
      [...ad]
        .slice(0, NAME_MAX_CHARS - [...ek].length)
        .join("")
        .trimEnd() + ek;
    if (similarNames(aday, var_olan).length === 0) return aday;
  }
}
