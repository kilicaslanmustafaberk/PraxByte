import { cev } from "../dil/index.ts";

/** Paket sorununda sırayla ne yapılacağı. Kurulum yönetici onayı ister; uygulama bunu kendisi başlatmaz. */
export function paketYardimi(tur: string): string[] {
  // Kurulum dosyasında paket ve betik yoktur (0133); olmayan bir adıma yönlendirilmez.
  const kur = [
    cev(
      "Bu paket PraxByte kurulumuyla gelmez ve uygulama içinden henüz kurulamaz. Dersler, sorular ve kod editörü paket olmadan da çalışır; yalnız C, C++ ve Arduino programları çalıştırılamaz.",
    ),
    cev(
      "Paketi proje deposundan kuranlar için: PraxByte’ı kapat ve depodaki kurulum betiğini yeniden çalıştır. Betik Program Files klasörüne yazdığı için Windows yönetici onayı ister.",
    ),
    cev(
      "PraxByte’ı olağan biçimde aç ve “Paketleri yeniden denetle” düğmesine bas.",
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
          "Sorun sürüyorsa paket klasörü her hesabın değiştirebileceği bir yerdedir; paketi Program Files altına yeniden kur.",
        ),
      ];
    case "wasiEksik":
      return [
        cev(
          "Microsoft’un sitesinden “Visual C++ Redistributable” x64 paketini kur.",
        ),
        cev("PraxByte’ı kapatıp yeniden aç."),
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
