import type { PaketDurumu } from "../cpplab/types.ts";
import { cev } from "../dil/index.ts";
import type { YzDurum } from "../ogretmen/yapayZeka.ts";
import type { MotorDurumu } from "../sqlmotor/api.ts";

/** Ayarlar → Bileşenler (0134). Her satır yalnız ölçülen ya da pakette sabit olan bilgiyi söyler. */
export type Durum =
  "yerlesik" | "kurulu" | "eksik" | "bozuk" | "iniyor" | "bilinmiyor";
export interface Bilesen {
  id: string;
  ad: string;
  /** Ne işe yaradığı ve hangi eğitimlerde gerektiği. */
  amac: string;
  durum: Durum;
  surum: string | null;
  /** Diskte tuttuğu bayt; ölçülmediyse null. */
  disk: number | null;
  lisans: string;
  /** Kurulum koşulları; kurulumla gelen bileşende boştur. */
  kosul: string | null;
  /** Yönetilebildiği yer. Yoksa uygulama içinden işlem yapılamaz ve ekran bunu yazar. */
  yer: "yapayzeka" | "sqllab" | null;
}
export interface Olculen {
  cpp: PaketDurumu | null;
  motor: MotorDurumu | null;
  yz: YzDurum | null;
}

const yerlesik = (
  id: string,
  ad: string,
  amac: string,
  surum: string,
  lisans: string,
): Bilesen => ({
  id,
  ad,
  amac,
  durum: "yerlesik",
  surum,
  disk: null,
  lisans,
  kosul: null,
  yer: null,
});

/** Paket sorununun türünden durum. Yalnız "yok" ve "sürüm" eksik sayılır; öteki sorunlar onarım ister. */
const paket = (tur: string | undefined): Durum =>
  !tur ? "kurulu" : /Yok$/.test(tur) ? "eksik" : "bozuk";

export function bilesenler({ cpp, motor, yz }: Olculen): Bilesen[] {
  const inen = motor?.indirme?.durum;
  const modeller = yz?.modeller.filter((m) => m.var) ?? [];
  return [
    yerlesik(
      "python",
      "Python",
      cev("Python eğitimi ve laboratuvarı"),
      "Pyodide 314.0.8 · CPython 3.14.2",
      "MPL-2.0, PSF",
    ),
    yerlesik(
      "javascript",
      "JavaScript",
      cev("JavaScript ve web eğitimleri"),
      "QuickJS-ng 0.32.0",
      "MIT",
    ),
    yerlesik(
      "sqlite",
      "SQLite",
      cev("SQL eğitimi ve kalıcı veritabanı alanı"),
      "3.55.0",
      cev("Kamu malı"),
    ),
    yerlesik(
      "nasm",
      "NASM",
      cev("Assembly 8086 eğitimi ve laboratuvarı"),
      "3.02",
      "BSD-2-Clause",
    ),
    {
      id: "wasi",
      ad: cev("C, C++ ve Arduino araç paketi"),
      amac: cev(
        "Kendi yazdığın C17, C++20 ve Arduino programlarını derler. Bu üç dil aynı paketi kullanır.",
      ),
      durum: cpp?.kullaniciKodu ? paket(cpp.ogrenciHata?.tur) : "bilinmiyor",
      surum: null,
      disk: null,
      lisans: cev("Apache-2.0 (LLVM istisnasıyla) ve bileşen lisansları"),
      kosul: cev(
        "Kurulu hâli yaklaşık 134 MB. Program Files klasörüne kurulduğu için yönetici onayı ister.",
      ),
      yer: null,
    },
    {
      id: "llvm",
      ad: cev("Hazır C++ örneklerinin paketi"),
      amac: cev("C++ laboratuvarındaki hazır örnekleri Windows’ta çalıştırır."),
      durum: cpp ? paket(cpp.hata?.tur) : "bilinmiyor",
      surum: cpp?.surum && !cpp.hata ? `LLVM-MinGW ${cpp.surum}` : null,
      disk: cpp && !cpp.hata ? cpp.bayt : null,
      lisans: cev("Apache-2.0 (LLVM istisnasıyla) ve bileşen lisansları"),
      kosul: cev(
        "Kurulu hâli yaklaşık 337 MB. Program Files klasörüne kurulduğu için yönetici onayı ister.",
      ),
      yer: null,
    },
    {
      id: "mysql",
      ad: "MySQL",
      amac: cev("SQL eğitiminde gerçek MySQL sunucusuyla sorgu çalıştırır."),
      durum: !motor
        ? "bilinmiyor"
        : inen === "iniyor" || inen === "denetleniyor"
          ? "iniyor"
          : motor.mysql === "yok"
            ? "eksik"
            : "kurulu",
      surum: motor && motor.mysql !== "yok" ? motor.mysqlSurum : null,
      disk: motor && motor.mysql !== "yok" ? motor.mysqlBoyut : null,
      lisans: "GPL-2.0",
      kosul: cev(
        "İndirme yaklaşık 281 MB; yalnız indirirken internet gerekir. Yönetici onayı istemez.",
      ),
      yer: "sqllab",
    },
    {
      id: "sqlserver",
      ad: "SQL Server LocalDB",
      amac: cev("T-SQL sorgularını gerçek SQL Server ile çalıştırır."),
      durum: !motor
        ? "bilinmiyor"
        : motor.sqlserver === "yok"
          ? "eksik"
          : "kurulu",
      surum: motor?.sqlserverSurum ?? null,
      disk: null,
      lisans: cev("Microsoft lisans koşulları"),
      kosul: cev(
        "PraxByte kurmaz; Microsoft’un sitesinden kurulur. SQL laboratuvarı kuruluysa kullanır.",
      ),
      yer: "sqllab",
    },
    {
      id: "yapayzeka",
      ad: cev("Yapay zekâ motoru ve modeli"),
      amac: cev("İsteğe bağlı yardımcı. Dersler onsuz da eksiksiz çalışır."),
      durum: !yz ? "bilinmiyor" : modeller.length > 0 ? "kurulu" : "eksik",
      surum: modeller.map((m) => m.ad).join(", ") || null,
      disk: modeller.length ? modeller.reduce((t, m) => t + m.boyut, 0) : null,
      lisans: "MIT, Apache-2.0",
      kosul: cev(
        "Modeller 3 GB’tan büyüktür; yalnız indirirken internet gerekir. Yönetici onayı istemez.",
      ),
      yer: "yapayzeka",
    },
  ];
}

export const DURUM_YAZISI: Record<Durum, string> = {
  yerlesik: cev("PraxByte ile gelir"),
  kurulu: cev("Kurulu"),
  eksik: cev("Kurulu değil"),
  bozuk: cev("Sorun var"),
  iniyor: cev("İndiriliyor"),
  bilinmiyor: cev("Durumu okunamadı"),
};
