import { cev } from "../dil/index.ts";

/** Rust'tan gelen hata: `kod` nedeni, `ayrinti` sorunu bildirirken gereken teknik bilgiyi taşır. */
export interface PaketHatasi {
  kod?: string;
  ileti?: string;
  ayrinti?: string;
}
export interface ArizaMetni {
  ne: string;
  coz: string[];
}

/**
 * Paket işleminin hatasını öğrenciye anlatır (0135-B). Nedenler `src-tauri/src/bilesen/ariza.rs` ile aynıdır.
 * Neden kanıtlanmadıysa disk ya da izin sorunu denmez. Windows güvenliğini kapatmak hiçbir yerde önerilmez.
 */
export function arizaMetni(kod: string | undefined): ArizaMetni {
  const okul = cev(
    "Okul bilgisayarı kullanıyorsan öğretmeninden veya sistem yöneticisinden yardım isteyebilirsin.",
  );
  const paketsiz = cev(
    "Dersler, sorular ve öteki laboratuvarlar bu paket olmadan da çalışır.",
  );
  const durur = cev("İnen dosya duruyor; yeniden denersen baştan inmez.");
  const yeniden = cev("Biraz bekleyip yeniden dene.");
  switch (kod) {
    case "onayYok":
      return {
        ne: cev(
          "Yönetici izni verilmediği için kurulum yapılmadı. Bilgisayarında hiçbir şey değişmedi.",
        ),
        coz: [
          cev(
            "Yeniden dene ve Windows sorduğunda “Evet”i seç. Pencere iki dakika yanıtsız kalırsa kendiliğinden kapanır.",
          ),
          okul,
          paketsiz,
        ],
      };
    case "yetkiYok":
      return {
        ne: cev("Bu bileşenin kurulması için yönetici izni gerekiyor."),
        coz: [okul, paketsiz],
      };
    case "uacKapali":
      return {
        ne: cev(
          "Bu işlem yönetici izni istiyor ama bu bilgisayarda Windows’un izin penceresi kapalı. PraxByte izin isteyemedi.",
        ),
        coz: [
          cev(
            "Bilgisayarı yöneten kişi bu ayarı denetlemeli ya da bileşeni kendi hesabından kurmalı.",
          ),
          okul,
          paketsiz,
        ],
      };
    case "politika":
      return {
        ne: cev(
          "Windows’un güvenlik ayarları ya da bir güvenlik programı kurulumu engelledi.",
        ),
        coz: [
          cev(
            "Güvenlik korumasını kapatma. Bilgisayarı yöneten kişiye aşağıdaki teknik ayrıntıyı göster.",
          ),
          okul,
          paketsiz,
        ],
      };
    case "klasorIzni":
      return {
        ne: cev(
          "Yönetici izni alındı ama Windows, Program Files klasörüne yazılmasına izin vermedi.",
        ),
        coz: [
          cev(
            "Klasörün izinlerini bilgisayarı yöneten kişi denetlemeli. Teknik ayrıntıyı ona göster.",
          ),
          okul,
        ],
      };
    case "yer":
      return {
        ne: cev("Diskte yeterli boş yer yok."),
        coz: [
          cev(
            "Kurulum için yaklaşık 1,1 GB boş yer aç, sonra yeniden dene. Kurulum bitince geçici dosyalar silinir.",
          ),
        ],
      };
    case "kullanimda":
      return {
        ne: cev("Paket şu anda kullanılıyor; değiştirilemedi."),
        coz: [
          cev(
            "Çalışan programını durdur, C, C++ ve devre laboratuvarlarından çık ve yeniden dene.",
          ),
          cev("Sorun sürerse bilgisayarı yeniden başlat."),
        ],
      };
    case "mesgul":
      return {
        ne: cev("Başka bir indirme ya da kurulum sürüyor."),
        coz: [cev("O işlem bitince yeniden dene.")],
      };
    case "baskaKurulum":
      return {
        ne: cev("Windows şu anda başka bir programı kuruyor."),
        coz: [cev("O kurulum bitince yeniden dene."), durur],
      };
    case "vcKurulamadi":
      return {
        ne: cev(
          "Paketin gerektirdiği Microsoft Visual C++ kitaplığı kurulamadı.",
        ),
        coz: [
          cev("Bilgisayarı yeniden başlatıp yeniden dene."),
          cev(
            "Yine olmazsa kitaplığı Microsoft’un sitesinden kur, sonra buraya dönüp yeniden dene.",
          ),
          okul,
        ],
      };
    case "vcDosyasiYok":
      return {
        ne: cev(
          "Bu bilgisayarda Microsoft Visual C++ kitaplığı yok ve VC_redist.x64.exe dosyası paketin yanında bulunamadı.",
        ),
        coz: [
          cev(
            "Dosyayı “Dosyadan kur” bölümünde yazan Microsoft adresinden indir ve paketle aynı klasöre koy.",
          ),
          cev("İnternet varsa “İndir ve kur” ikisini de kendisi alır."),
        ],
      };
    case "vcDosyasiFarkli":
      return {
        ne: cev(
          "Paketin yanındaki VC_redist.x64.exe, PraxByte’ın beklediği dosya değil. Güvenlik için çalıştırılmadı.",
        ),
        coz: [
          cev(
            "Dosyayı “Dosyadan kur” bölümünde yazan Microsoft adresinden yeniden indir.",
          ),
          cev("İnternet varsa “İndir ve kur” ikisini de kendisi alır."),
        ],
      };
    case "dosyaYanlis":
      return {
        ne: cev(
          "Seçtiğin dosya PraxByte’ın beklediği paket değil ya da eksik inmiş. Hiçbir şey kurulmadı.",
        ),
        coz: [
          cev(
            "Paketi PraxByte’ın GitHub sayfasından yeniden indir; ZIP dosyasını açma ve içini değiştirme.",
          ),
        ],
      };
    case "dosyaOkunamadi":
      return {
        ne: cev("Seçtiğin dosya okunamadı."),
        coz: [
          cev(
            "Dosya USB bellekteyse belleği çıkarma; dosyayı bilgisayara kopyalayıp yeniden seç.",
          ),
        ],
      };
    case "paketBozuk":
      return {
        ne: cev("Paket bozuk ya da eksik. Güvenlik için kullanılmaz."),
        coz: [
          cev(
            "“Onar” ya da “İndir ve kur” düğmesine bas; paket yeniden indirilir.",
          ),
        ],
      };
    case "modelBozuk":
      return {
        ne: cev("İnen dosya beklenen dosyayla aynı değildi ve silindi."),
        coz: [cev("Yeniden indir.")],
      };
    case "acilanBozuk":
      return {
        ne: cev(
          "Paket açıldı ama dosyaları doğrulanamadı. Kurulum geri alındı.",
        ),
        coz: [
          yeniden,
          cev(
            "Yine olursa bir güvenlik programı dosyalardan birini engellemiş olabilir. Korumayı kapatma; bilgisayarı yöneten kişiye danış.",
          ),
        ],
      };
    case "diskYazma":
      return {
        ne: cev("İnen dosya bu bilgisayara yazılamadı."),
        coz: [
          cev(
            "PraxByte’ı kapatıp yeniden aç ve yeniden dene. Sorun sürerse teknik ayrıntıyı bildir.",
          ),
        ],
      };
    case "baglantiYok":
      return {
        ne: cev("İndirme sunucusuna bağlanılamadı."),
        coz: [
          cev("İnternet bağlantını denetleyip yeniden dene."),
          cev(
            "Okul ağı bu siteyi engelliyor olabilir. Paketi başka bir yerde indirip “Dosyadan kur” ile kurabilirsin.",
          ),
        ],
      };
    case "baglantiKesildi":
    case "indirme":
      return {
        ne: cev("İndirme yarıda kaldı."),
        coz: [
          cev(
            "İnen bölüm duruyor. “İndirmeyi sürdür” kaldığı yerden devam eder.",
          ),
        ],
      };
    case "sunucu":
      return {
        ne: cev("Sunucu dosyayı şu anda vermiyor."),
        coz: [cev("Daha sonra yeniden dene.")],
      };
    case "guvenliBaglanti":
      return {
        ne: cev("Sunucuyla güvenli bağlantı kurulamadı."),
        coz: [cev("Bilgisayarın tarih ve saatini denetle."), okul],
      };
    default:
      return {
        ne: cev("İşlem tamamlanamadı ve nedeni belirlenemedi."),
        coz: [yeniden, cev("Sorun sürerse aşağıdaki teknik ayrıntıyı bildir.")],
      };
  }
}
