/** Bilgisayar donanımı terimlerinin sözlük ekleri (0133): örnek, neden, sık hata ve karıştırılan kavram. */
import { terimEki } from "./terimEkleri.ts";
import type { TerimEki } from "./terimler.ts";

const t = terimEki;

export const DONANIM_TERIMLERI: Record<string, TerimEki> = {
  "donanim|hardware": t(
    "İşlemci, bellek, klavye, ekran",
    "Arızanın parçada mı programda mı olduğunu ayırmanın ilk adımıdır.",
    "Her yavaşlığı donanım arızası saymak. Dolu bellek ya da eksik sürücü de yavaşlatır.",
  ),
  "donanim|central processing unit": t(
    "8 çekirdek, 4 GHz",
    "Bütün programların komutları burada yürür.",
    "Kasanın tamamına CPU demek. CPU yalnız işlemcidir.",
    [
      "donanim|graphics processing unit",
      "İşlemci çok türde işi sırayla, ekran kartı aynı türden çok işi birlikte yapmaya göre yapılmıştır.",
    ],
  ),
  "donanim|random-access memory": t(
    "2 × 8 GB DDR4 = 16 GB",
    "Aynı anda kaç programın rahat açık kalacağını belirler.",
    "Depolama boyutunu bellek sanmak: 512 GB çoğunlukla SSD’dir.",
    [
      "donanim|solid-state drive",
      "Bellek elektrik kesilince boşalır, SSD saklar.",
    ],
  ),
  "donanim|graphics processing unit": t(
    "Ayrı ekran kartı ya da işlemcideki görüntü birimi",
    "Ekrandaki her görüntüyü o hazırlar.",
    "Ayrı kart yoksa görüntü olmaz sanmak. Pek çok işlemcide yerleşik birim vardır.",
  ),
  "donanim|device driver": t(
    "Yazıcı takılınca kurulan küçük program",
    "İşletim sistemi parçaya ne söyleyeceğini sürücüden öğrenir.",
    "Sürücüyü rastgele bir siteden indirmek. Windows Update ya da üreticinin sayfası kullanılır.",
  ),
  "donanim|core": t(
    "8 çekirdek: aynı anda 8 ayrı iş",
    "Bölünebilen işlerin süresini kısaltır.",
    "Çekirdeklerin GHz değerini toplamak.",
    [
      "donanim|hardware thread",
      "Çekirdek gerçek birimdir; bir çekirdek işletim sistemine iki iş parçacığı olarak görünebilir.",
    ],
  ),
  "donanim|hardware thread": t(
    "8 çekirdek, 16 iş parçacığı",
    "Çekirdeğin bekleyen bölümlerine ikinci bir iş verir.",
    "16 iş parçacığını 16 çekirdek kadar hızlı sanmak.",
  ),
  "donanim|clock speed": t(
    "3 GHz: saniyede 3 milyar çevrim",
    "Aynı nesildeki işlemcilerde tek işin hızını karşılaştırmaya yarar.",
    "Farklı nesilleri yalnız GHz ile karşılaştırmak.",
  ),
  "donanim|cpu cache": t(
    "L1, L2, L3",
    "İşlemcinin belleği daha az beklemesini sağlar.",
    "Önbelleği tarayıcının önbelleğiyle karıştırmak. Biri işlemcinin içinde, öteki depolamadadır.",
  ),
  "donanim|thermal throttling": t(
    "100 °C’ye yaklaşınca 4 GHz’den 2,5 GHz’e inmek",
    "İşlemciyi ısı hasarından korur.",
    "Zamanla gelen yavaşlığı virüse yormak; önce sıcaklığa bakılır.",
  ),
  "donanim|volatile memory": t(
    "RAM ve önbellek",
    "Neden kaydetmen gerektiğini açıklar.",
    "Bilgisayar uykudayken belleğin silindiğini sanmak. Uykuda bellek beslenmeye devam eder.",
  ),
  "donanim|memory address": t(
    "0x7FFE10 gibi bir kutu numarası",
    "İşlemci veriyi adıyla değil adresiyle bulur.",
    "Adres ile o adresteki değeri aynı sanmak.",
  ),
  "donanim|paging": t(
    "Bellek dolunca arkadaki sekmenin diske taşınması",
    "Programların kapanması yerine yavaşlamasını sağlar.",
    "Bunu belleğin yerine geçen bir çözüm sanmak. Depolama çok daha yavaştır.",
  ),
  "donanim|memory module": t(
    "DDR5, 16 GB’lık tek kart",
    "Yükseltirken satın aldığın parça budur.",
    "Çentiğine bakmadan zorlayarak takmak.",
  ),
  "donanim|dual channel": t(
    "1 × 16 GB yerine 2 × 8 GB",
    "Aynı anda taşınan veriyi artırır.",
    "İki modülü yan yana yuvalara takmak. Doğru yuvalar anakart kılavuzunda yazar.",
  ),
  "donanim|solid-state drive": t(
    "M.2 NVMe SSD, 1 TB",
    "Açılışı ve dosya aramayı sabit diske göre çok hızlandırır.",
    "SSD bozulmaz sanıp yedek almamak.",
    [
      "donanim|hard disk drive",
      "SSD’de hareketli parça yoktur; sabit diskte plaka döner.",
    ],
  ),
  "donanim|hard disk drive": t(
    "4 TB’lık dönen disk",
    "Büyük arşivi ucuza saklar.",
    "Çalışırken taşımak ya da sarsmak; kafa plakaya çarpabilir.",
  ),
  "donanim|non-volatile memory express": t(
    "PCIe yolundan saniyede binlerce MB",
    "SSD’nin SATA sınırına takılmadan çalışmasını sağlar.",
    "M.2 biçimindeki her SSD’yi NVMe sanmak.",
    [
      "donanim|serial ata",
      "SATA saniyede en çok 600 MB taşır, NVMe daha hızlı olan PCIe yolunu kullanır.",
    ],
  ),
  "donanim|serial ata": t(
    "SATA kablolu 2,5 inç SSD",
    "Eski ve yeni pek çok bilgisayarda bulunan ortak bağlantıdır.",
    "SATA’yı bir disk türü sanmak. O bir bağlantı yoludur.",
  ),
  "donanim|backup": t(
    "Belgelerin harici diskteki kopyası",
    "Disk bozulduğunda dosyaları geri getiren tek güvenilir yoldur.",
    "Kopyayı aynı diskte tutmak ya da açılıp açılmadığını hiç denememek.",
  ),
  "donanim|motherboard": t(
    "Soket AM5, DDR5, ATX",
    "Hangi işlemcinin ve belleğin takılabileceğini belirler.",
    "Anakartı en sona bırakmak; uyum kuralları ondan başlar.",
  ),
  "donanim|cpu socket": t(
    "AM4, AM5, LGA1700",
    "İşlemci yalnız kendi soketine oturur.",
    "Aynı marka olduğu için uyacağını sanmak.",
  ),
  "donanim|power supply unit": t(
    "650 W, iki PCIe ucu",
    "Bütün parçaları besler; yetmezse bilgisayar yük altında kapanır.",
    "İçini açmak. Fişi çekiliyken bile tehlikeli yük kalabilir.",
  ),
  "donanim|pci express": t(
    "Ekran kartının takıldığı uzun yuva",
    "Hızlı parçaların işlemciyle veri alışverişi yaptığı yoldur.",
    "Güç kaynağındaki PCIe ucunu veri kablosu sanmak. O uç yalnız güç taşır.",
  ),
  "donanim|bottleneck": t(
    "Ekran kartı %99, işlemci %40",
    "Paranı hangi parçaya harcayacağını gösterir.",
    "Tek bir parçayı her iş için darboğaz ilan etmek. İşe göre değişir.",
  ),
  "donanim|unified extensible firmware interface": t(
    "Açılışta Del ya da F2 ile girilen ayar ekranı",
    "İşletim sistemi yüklenmeden önce donanımı hazırlayan odur.",
    "Windows ayarı sanmak. UEFI anakartın yongasında durur.",
  ),
  "donanim|power-on self-test": t(
    "Anakartta yanan DRAM ışığı",
    "Açılmayan bilgisayarda hangi adımda durulduğunu söyler.",
    "Bip seslerini her markada aynı sanmak. Anlamı kılavuzda yazar.",
  ),
  "donanim|boot order": t(
    "1. USB bellek, 2. SSD",
    "İşletim sisteminin nereden başlatılacağını belirler.",
    "Takılı bir USB belleği unutup “Windows gitti” sanmak.",
  ),
  "donanim|secure boot": t(
    "İmzası tanınmayan başlatma programının reddedilmesi",
    "İşletim sisteminden önce çalışan kötü yazılımı durdurur.",
    "İlk sorunda kapatmak. Önce neyi reddettiği okunur.",
  ),
  "donanim|symptom": t(
    "“Fanlar dönüyor, ekran boş”",
    "Aramayı doğru adımdan başlatır.",
    "Belirtiyi neden sanmak: “ekran boş” ekranın bozuk olduğu anlamına gelmez.",
  ),
};
