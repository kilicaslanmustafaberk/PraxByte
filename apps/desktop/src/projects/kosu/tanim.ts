/**
 * Öğrencinin programı gerçekten çalıştırılarak denetlenen projelerin tanımı (0.9.8). Python ve C projeleri
 * girdi ve çıktıyla, Arduino projeleri sabit bir devrede ölçülen değerlerle denetlenir.
 */
import type { Olay } from "../../devre/sahneler.ts";
import type { Devre } from "../../devre/tip.ts";
import type { CppDegerlendirme, Senaryo } from "../cpp/senaryolar.ts";

export interface KosuSenaryosu extends Senaryo {
  /** Python: program başlamadan klasörde duran dosyalar. */
  dosyalar?: Record<string, string>;
  /** Python: program bitince içeriği çıktının altına eklenen dosya. */
  sonDosya?: string;
}
export interface MetinDegerlendirme extends CppDegerlendirme {
  tur: "metin";
  senaryolar: KosuSenaryosu[];
}

/** Benzetimin `ms` anında ölçülen tek değer. */
export interface Kontrol {
  ms: number;
  /** Bacak numarası ya da LED parçasının kimliği. */
  yer: number | string;
  alan: "yanik" | "aci" | "ses" | "parlaklik";
  /** `yanik` için 1 ya da 0; ötekiler için sayı aralığı. */
  deger: number | [number, number];
  gereksinim: string;
  /** Beklenen davranış, öğrencinin diliyle: "Yaya LED'i yanıyor olmalı". */
  ad: string;
}
export interface ArduinoSenaryosu {
  id: string;
  baslik: string;
  grup: string;
  gizli: boolean;
  /** Olayların okunur anlatımı; görünür senaryoda gösterilir. */
  olan: string;
  sure: number;
  olaylar?: Olay[];
  kontroller?: Kontrol[];
  /** Seri monitörde sırayla geçmesi gereken metinler. */
  seri?: { metin: string; gereksinim: string }[];
  /** Seri monitörde hiç geçmemesi gerekenler. */
  seriYok?: { metin: string; gereksinim: string; neden: string }[];
  /** İki değişim arasında açı en çok bu kadar atlayabilir. */
  yumusak?: {
    yerler: number[];
    enCok: number;
    sonra: number;
    gereksinim: string;
  };
}
export interface ArduinoDegerlendirme {
  tur: "arduino";
  /** `devre/sahneler.ts` içindeki proje devresi. */
  sahne: string;
  senaryolar: ArduinoSenaryosu[];
}
export type KosuDegerlendirme = MetinDegerlendirme | ArduinoDegerlendirme;
export type { Devre };
