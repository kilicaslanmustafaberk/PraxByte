import { cev } from "../dil/index.ts";

/** Paket sorununda sırayla ne yapılacağı. Kurulum yönetici onayı ister; uygulama bunu kendisi başlatmaz. */
export function paketYardimi(tur: string): string[] {
  const kur = [
    cev("PraxByte’ı kapat."),
    cev(
      "C++ paketini kurulum paketindeki yönergeyle yeniden kur. Program Files klasörüne yazıldığı için Windows yönetici onayı ister.",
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
