import { cev } from "../dil/index.ts";

/** Paket sorununda sırayla ne yapılacağı. Kurulum ve onarım Ayarlar → Bileşenler bölümündedir (0135). */
export function paketYardimi(tur: string): string[] {
  const kur = [
    cev(
      "Ayarlar → Bileşenler bölümünü aç ve C, C++ ve Arduino araç paketinde “İndir ve kur” ya da “Onar” düğmesine bas. Windows yönetici onayı ister.",
    ),
    cev(
      "Paket kurulana kadar dersler, sorular ve kod editörü çalışır; yalnız C, C++ ve Arduino programları çalıştırılamaz.",
    ),
  ];
  switch (tur) {
    case "paketYok":
    case "wasiYok":
    case "paketSurum":
    case "wasiSurum":
      return kur;
    case "paketBozuk":
    case "wasiBozuk":
      return [
        cev(
          "Dosyaları elle değiştirme ya da tek tek kopyalama; PraxByte değişmiş paketi güvenlik için kullanmaz.",
        ),
        ...kur,
      ];
    case "wasiKorumasiz":
      return [
        cev("PraxByte’ı yönetici olarak açtıysan kapat ve olağan biçimde aç."),
        cev(
          "Sorun sürerse Ayarlar → Bileşenler bölümünde “Onar” düğmesine bas.",
        ),
      ];
    case "wasiEksik":
      return [
        cev(
          "Ayarlar → Bileşenler bölümünde “Onar” düğmesine bas. PraxByte, Microsoft Visual C++ kitaplığını Microsoft’un sunucusundan indirip kurar.",
        ),
      ];
    case "kullanilamaz":
      return [cev("C++ laboratuvarını masaüstü uygulamasında aç.")];
    default:
      return [
        cev("PraxByte’ı kapatıp yeniden aç."),
        cev("Sorun sürerse aşağıdaki teknik ayrıntıyı bildir."),
      ];
  }
}
