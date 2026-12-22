/**
 * C++ bitirme projelerinin doğrulama senaryoları (0.7.7C). Beklenen sonuçlar görev metninden
 * elle çıkarılmıştır; birim testi bunları örnek çözümden bağımsız ayrı bir hesapla karşılaştırır,
 * `tools/egitim/cpp-degerlendirme.mjs` ise örnek çözümü ve bilerek bozulmuş kopyalarını gerçek
 * derleyiciyle bu senaryolardan geçirir.
 *
 * Çıktının doğru olması her gereksinimi kanıtlamaz. Koddan okunması gereken ölçütler `insan`
 * listesindedir ve hiçbir zaman otomatik "geçti" sayılmaz.
 */
import type { Beklenen } from "./karsilastir.ts";

export type SenaryoTuru = "normal" | "sınır" | "geçersiz" | "eksik" | "türkçe";

export interface Senaryo extends Beklenen {
  id: string;
  baslik: string;
  tur: SenaryoTuru;
  /** Gizli senaryoda girdi ve çıktı gösterilmez; yalnız neyin sınandığı ve ipucu görünür. */
  gizli: boolean;
  girdi: string;
  /** Beklenen çıkış kodu. */
  cikis: number;
  gereksinimler: string[];
  /** Sırayla açılan ipuçları; çözüm kodu içermez. */
  ipuclari: string[];
}

export interface InsanOlcutu {
  gereksinim: string;
  neden: string;
}

export interface CppDegerlendirme {
  senaryolar: Senaryo[];
  insan: InsanOlcutu[];
}

const satir = (...s: string[]) => `${s.join("\n")}\n`;
const cokla = (n: number, f: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => f(i + 1));

const ATLA = "notlar 0 ile 100 arasında olmalı, kayıt atlandı.";
const kayit = (n: number) => [
  `Kayıt yazıldı: ${n} öğrenci`,
  `Geri okundu: ${n} öğrenci, veriler aynı`,
  `Bozuk kayıt denemesi: kayıt 2 okunamadı; önceki ${n} kayıt korunuyor`,
];

export const CPP_DEGERLENDIRME: Record<string, CppDegerlendirme> = {
  "cpp.proje.market-fisi": {
    senaryolar: [
      {
        id: "indirimli-fis",
        baslik: "İndirimli fiş, bir geçersiz satır",
        tur: "normal",
        gizli: false,
        girdi: satir(
          "4",
          "Ekmek 2 7.50",
          "Peynir 3 160.25",
          "Elma 0 15.00",
          "Su 6 5",
        ),
        cikti: satir(
          "Ekmek x2 = 15.00 TL",
          "Peynir x3 = 480.75 TL",
          "Geçersiz adet: Elma",
          "Su x6 = 30.00 TL",
          "Ara toplam: 525.75 TL",
          "İndirim: 52.58 TL",
          "KDV (%20): 94.63 TL",
          "Genel toplam: 567.80 TL",
        ),
        cikis: 0,
        gereksinimler: ["g2", "g5"],
        ipuclari: [
          "Önce satır tutarlarını, sonra ara toplamı elle hesaplayıp programınkiyle karşılaştır.",
          "525,75 TL’nin yüzde onu 52,575 TL eder; yarım kuruş yukarı yuvarlanır.",
        ],
      },
      {
        id: "tam-esik",
        baslik: "Ara toplam tam 500,00 TL",
        tur: "sınır",
        gizli: false,
        girdi: satir("1", "Masa 1 500.00"),
        cikti: satir(
          "Masa x1 = 500.00 TL",
          "Ara toplam: 500.00 TL",
          "İndirim: 50.00 TL",
          "KDV (%20): 90.00 TL",
          "Genel toplam: 540.00 TL",
        ),
        cikis: 0,
        gereksinimler: ["g5"],
        ipuclari: [
          "Görev metnindeki “veya üzerindeyse” sözüne dikkat et.",
          "Eşik karşılaştırmasında eşitlik de indirime girmeli.",
        ],
      },
      {
        id: "yarim-kurus",
        baslik: "İndirimde yarım kuruş",
        tur: "sınır",
        gizli: false,
        girdi: satir("1", "Mum 1 500.05"),
        cikti: satir(
          "Mum x1 = 500.05 TL",
          "Ara toplam: 500.05 TL",
          "İndirim: 50.01 TL",
          "KDV (%20): 90.01 TL",
          "Genel toplam: 540.05 TL",
        ),
        cikis: 0,
        gereksinimler: ["g5"],
        ipuclari: [
          "500,05 TL’nin yüzde onu 50,005 TL eder; yarım kuruş yukarı yuvarlanır.",
          "KDV, indirim çıktıktan sonra kalan tutar üzerinden hesaplanır.",
        ],
      },
      {
        id: "fiyat-ust-siniri",
        baslik: "En yüksek fiyat ve bir kuruş fazlası",
        tur: "geçersiz",
        gizli: true,
        girdi: satir("2", "A 1 100000.01", "B 1 100000.00"),
        cikti: satir(
          "Geçersiz fiyat: A",
          "B x1 = 100000.00 TL",
          "Ara toplam: 100000.00 TL",
          "İndirim: 10000.00 TL",
          "KDV (%20): 18000.00 TL",
          "Genel toplam: 108000.00 TL",
        ),
        cikis: 0,
        gereksinimler: ["g3"],
        ipuclari: [
          "Veri ve sınırlar tablosundaki en yüksek birim fiyata bak.",
          "Sınırın kendisi geçerlidir, bir kuruş fazlası değildir.",
        ],
      },
      {
        id: "elli-urun",
        baslik: "İzin verilen en çok ürün",
        tur: "sınır",
        gizli: true,
        girdi: satir("50", ...cokla(50, (i) => `u${i} 1 1`)),
        cikti: satir(
          ...cokla(50, (i) => `u${i} x1 = 1.00 TL`),
          "Ara toplam: 50.00 TL",
          "İndirim: 0.00 TL",
          "KDV (%20): 10.00 TL",
          "Genel toplam: 60.00 TL",
        ),
        cikis: 0,
        gereksinimler: ["g1"],
        ipuclari: [
          "50 ürün geçerlidir; aralık denetiminde üst uç da kabul edilir.",
        ],
      },
      {
        id: "esik-alti",
        baslik: "Ara toplam eşiğin bir kuruş altında",
        tur: "sınır",
        gizli: true,
        girdi: satir("1", "Masa 1 499.99"),
        cikti: satir(
          "Masa x1 = 499.99 TL",
          "Ara toplam: 499.99 TL",
          "İndirim: 0.00 TL",
          "KDV (%20): 100.00 TL",
          "Genel toplam: 599.99 TL",
        ),
        cikis: 0,
        gereksinimler: ["g5"],
        ipuclari: [
          "500,00 TL’nin altındaki toplamlarda indirim satırı 0.00 TL olmalı.",
          "KDV’de küsurat yukarı tamamlanıyor mu? Yuvarlamayı tek bir fonksiyonda topla.",
        ],
      },
      {
        id: "turkce-ad",
        baslik: "Türkçe harfli ürün adları",
        tur: "türkçe",
        gizli: false,
        girdi: satir("2", "Çilek 2 45.9", "Iğdır_Şeftalisi 1 3"),
        cikti: satir(
          "Çilek x2 = 91.80 TL",
          "Iğdır_Şeftalisi x1 = 3.00 TL",
          "Ara toplam: 94.80 TL",
          "İndirim: 0.00 TL",
          "KDV (%20): 18.96 TL",
          "Genel toplam: 113.76 TL",
        ),
        cikis: 0,
        gereksinimler: ["g3"],
        ipuclari: [
          "Ürün adını std::string olarak oku ve olduğu gibi yaz.",
          "45.9 fiyatı 45 lira 90 kuruştur; tek basamaklı ondalığı on ile çarp.",
        ],
      },
      {
        id: "fiyat-bicimi",
        baslik: "Geçerli ve geçersiz fiyat biçimleri",
        tur: "geçersiz",
        gizli: true,
        girdi: satir("5", "A 1 7", "B 1 7.5", "C 1 12.", "D 1 1.234", "E 1 -3"),
        cikti: satir(
          "A x1 = 7.00 TL",
          "B x1 = 7.50 TL",
          "Geçersiz fiyat: C",
          "Geçersiz fiyat: D",
          "Geçersiz fiyat: E",
          "Ara toplam: 14.50 TL",
          "İndirim: 0.00 TL",
          "KDV (%20): 2.90 TL",
          "Genel toplam: 17.40 TL",
        ),
        cikis: 0,
        gereksinimler: ["g3"],
        ipuclari: [
          "Fiyatı önce metin olarak oku, sonra karakter karakter denetle.",
          "Noktadan sonra hiç basamak yoksa ya da ikiden çok basamak varsa fiyat geçersizdir.",
        ],
      },
      {
        id: "adet-sinirlari",
        baslik: "Adet sınırları ve rakam olmayan adet",
        tur: "geçersiz",
        gizli: true,
        girdi: satir(
          "5",
          "A 1000 1.00",
          "B 1001 1.00",
          "C 2x 1.00",
          "D -3 1.00",
          "E 0 1.00",
        ),
        cikti: satir(
          "A x1000 = 1000.00 TL",
          "Geçersiz adet: B",
          "Geçersiz adet: C",
          "Geçersiz adet: D",
          "Geçersiz adet: E",
          "Ara toplam: 1000.00 TL",
          "İndirim: 100.00 TL",
          "KDV (%20): 180.00 TL",
          "Genel toplam: 1080.00 TL",
        ),
        cikis: 0,
        gereksinimler: ["g2"],
        ipuclari: [
          "Adedi doğrudan int olarak okursan 2x gibi bir değer sonraki okumayı da bozar.",
          "1 ve 1000 geçerli, 0 ve 1001 geçersizdir.",
        ],
      },
      {
        id: "sayi-araligi",
        baslik: "Ürün sayısı 50’den büyük",
        tur: "geçersiz",
        gizli: false,
        girdi: "51\n",
        cikti: "Ürün sayısı 1 ile 50 arasında olmalı.\n",
        cikis: 1,
        gereksinimler: ["g1"],
        ipuclari: [
          "Aralık denetimini satırları okumaya başlamadan önce yap.",
          "Hatalı durumda main fonksiyonundan 1 döndür.",
        ],
      },
      {
        id: "sayi-sifir",
        baslik: "Ürün sayısı sıfır",
        tur: "sınır",
        gizli: true,
        girdi: "0\n",
        cikti: "Ürün sayısı 1 ile 50 arasında olmalı.\n",
        cikis: 1,
        gereksinimler: ["g1"],
        ipuclari: [
          "Aralığın iki ucunu da denetle: 1’den küçük değerler de hatalıdır.",
        ],
      },
      {
        id: "sayi-okunamaz",
        baslik: "Ürün sayısı yerine harf",
        tur: "geçersiz",
        gizli: true,
        girdi: "abc\n",
        cikti: null,
        cikis: 1,
        gereksinimler: ["g1"],
        ipuclari: [
          "std::cin >> n başarısız olduğunda ne olduğunu denetle.",
          "Okuma başarısızsa bir ileti yaz ve programı 1 ile bitir.",
        ],
      },
      {
        id: "bos-girdi",
        baslik: "Girdi tamamen boş",
        tur: "eksik",
        gizli: true,
        girdi: "",
        cikti: null,
        cikis: 1,
        gereksinimler: ["g1"],
        ipuclari: [
          "Hiç girdi yoksa da okuma başarısız olur; aynı denetim bunu yakalar.",
        ],
      },
      {
        id: "eksik-satir",
        baslik: "Bildirilen sayıdan az satır",
        tur: "eksik",
        gizli: false,
        girdi: satir("2", "Kek 3 0.05"),
        cikti: satir(
          "Kek x3 = 0.15 TL",
          "Eksik ürün satırı: 2. ürün okunamadı.",
          "Ara toplam: 0.15 TL",
          "İndirim: 0.00 TL",
          "KDV (%20): 0.03 TL",
          "Genel toplam: 0.18 TL",
        ),
        serbest: [2],
        cikis: 0,
        gereksinimler: ["g5"],
        ipuclari: [
          "Bir satırın üç değeri de okunamıyorsa döngüden çık.",
          "Döngüden çıktıktan sonra dört toplam satırı yine yazılmalı.",
        ],
      },
      {
        id: "buyuk-tutar",
        baslik: "İzin verilen en büyük tutar",
        tur: "sınır",
        gizli: true,
        girdi: satir("1", "Çay 1000 100000.00"),
        cikti: satir(
          "Çay x1000 = 100000000.00 TL",
          "Ara toplam: 100000000.00 TL",
          "İndirim: 10000000.00 TL",
          "KDV (%20): 18000000.00 TL",
          "Genel toplam: 108000000.00 TL",
        ),
        cikis: 0,
        gereksinimler: ["g5"],
        ipuclari: [
          "En büyük satır tutarı on milyar kuruştur; hangi tür bunu tutabilir?",
          "Çarpma işleminin kendisi de büyük türle yapılmalı.",
        ],
      },
    ],
    insan: [
      {
        gereksinim: "g4",
        neden:
          "Çıktının doğru olması double kullanılmadığını göstermez. Tutar değişkenlerinin türünü kodda denetle.",
      },
    ],
  },
  "cpp.proje.ogrenci-notlari": {
    senaryolar: [
      {
        id: "bes-ogrenci",
        baslik: "Beş öğrenci, biri geçersiz",
        tur: "normal",
        gizli: false,
        girdi: satir(
          "5",
          "Ayşe 80 90",
          "Mehmet 45 60",
          "Zeynep 100 95",
          "Ece 120 50",
          "Can 30 40",
        ),
        cikti: satir(
          `Ece: ${ATLA}`,
          "Ayşe: ortalama 86.0, harf A",
          "Mehmet: ortalama 54.0, harf D",
          "Zeynep: ortalama 97.0, harf A",
          "Can: ortalama 36.0, harf F",
          "Sınıf ortalaması: 68.3",
          ...kayit(4),
        ),
        cikis: 0,
        gereksinimler: ["g1", "g2", "g3", "g4", "g5"],
        ipuclari: [
          "Bir öğrencinin ortalamasını elle hesapla: vize × 4 + final × 6, onda bir cinsinden.",
          "Geçersiz kayıt sınıf ortalamasına katılmamalı.",
        ],
      },
      {
        id: "harf-esikleri",
        baslik: "Harf notu eşiklerinin iki yanı",
        tur: "sınır",
        gizli: true,
        girdi: satir(
          "8",
          "A1 85 85",
          "B1 83 86",
          "B2 70 70",
          "C1 68 71",
          "C2 55 55",
          "D1 53 56",
          "D2 45 45",
          "F1 43 46",
        ),
        cikti: satir(
          "A1: ortalama 85.0, harf A",
          "B1: ortalama 84.8, harf B",
          "B2: ortalama 70.0, harf B",
          "C1: ortalama 69.8, harf C",
          "C2: ortalama 55.0, harf C",
          "D1: ortalama 54.8, harf D",
          "D2: ortalama 45.0, harf D",
          "F1: ortalama 44.8, harf F",
          "Sınıf ortalaması: 63.7",
          ...kayit(8),
        ),
        cikis: 0,
        gereksinimler: ["g2", "g3"],
        ipuclari: [
          "Eşik değerinin kendisi üst harfe girer: tam 85,0 A’dır, 84,8 B’dir.",
          "Sınıf ortalaması yarım onda birde yukarı yuvarlanır; tamsayı bölmesi tek başına aşağı keser.",
        ],
      },
      {
        id: "yarim-yuvarlama",
        baslik: "Sınıf ortalaması tam yarımda",
        tur: "sınır",
        gizli: true,
        girdi: satir("4", "A 86 86", "B 86 86", "C 86 86", "D 85 87"),
        cikti: satir(
          "A: ortalama 86.0, harf A",
          "B: ortalama 86.0, harf A",
          "C: ortalama 86.0, harf A",
          "D: ortalama 86.2, harf A",
          "Sınıf ortalaması: 86.1",
          ...kayit(4),
        ),
        cikis: 0,
        gereksinimler: ["g2"],
        ipuclari: [
          "Ortalama 86,05 gibi tam yarımda kalırsa yukarı yuvarlanır.",
          "Bölmeden önce bölenin yarısını eklemek yarımı yukarı taşır.",
        ],
      },
      {
        id: "not-sinirlari",
        baslik: "0 ve 100 geçerli, -1 ve 101 geçersiz",
        tur: "geçersiz",
        gizli: true,
        girdi: satir(
          "4",
          "Alt 0 0",
          "Ust 100 100",
          "Eksi -1 50",
          "Fazla 50 101",
        ),
        cikti: satir(
          `Eksi: ${ATLA}`,
          `Fazla: ${ATLA}`,
          "Alt: ortalama 0.0, harf F",
          "Ust: ortalama 100.0, harf A",
          "Sınıf ortalaması: 50.0",
          ...kayit(2),
        ),
        cikis: 0,
        gereksinimler: ["g1"],
        ipuclari: [
          "Hem vizeyi hem finali denetle; aralığın uçları geçerlidir.",
          "Geçersiz kayıt iletisi okuma sırasında, ortalamalardan önce yazılır.",
        ],
      },
      {
        id: "turkce-ad",
        baslik: "Türkçe harfli öğrenci adları",
        tur: "türkçe",
        gizli: false,
        girdi: satir("2", "Çağrı 75 80", "İpek 55 55"),
        cikti: satir(
          "Çağrı: ortalama 78.0, harf B",
          "İpek: ortalama 55.0, harf C",
          "Sınıf ortalaması: 66.5",
          ...kayit(2),
        ),
        cikis: 0,
        gereksinimler: ["g3", "g4"],
        ipuclari: [
          "Adı std::string olarak oku, kaydet ve değiştirmeden geri yaz.",
        ],
      },
      {
        id: "hepsi-gecersiz",
        baslik: "Geçerli öğrenci kalmıyor",
        tur: "sınır",
        gizli: false,
        girdi: satir("1", "Ali -1 50"),
        cikti: satir(`Ali: ${ATLA}`, "Geçerli öğrenci yok."),
        cikis: 1,
        gereksinimler: ["g1"],
        ipuclari: [
          "Liste boşsa ortalama hesaplanamaz: sıfıra bölme oluşur.",
          "Ortalamadan önce listenin boş olup olmadığını denetle ve 1 döndür.",
        ],
      },
      {
        id: "eksik-satir",
        baslik: "Öğrenci satırı yarım",
        tur: "eksik",
        gizli: false,
        girdi: satir("2", "Ali 50"),
        cikti: "1. öğrenci okunamadı.\n",
        cikis: 1,
        gereksinimler: [],
        ipuclari: [
          "Üç değerin de okunduğunu denetle; okunamadıysa kaçıncı öğrenci olduğunu yaz.",
        ],
      },
      {
        id: "sayi-aralik-disi",
        baslik: "Öğrenci sayısı 100’den büyük",
        tur: "geçersiz",
        gizli: true,
        girdi: "101\n",
        cikti: null,
        cikis: 1,
        gereksinimler: [],
        ipuclari: ["Sayıyı okuduktan hemen sonra 1–100 aralığını denetle."],
      },
      {
        id: "bos-girdi",
        baslik: "Girdi tamamen boş",
        tur: "eksik",
        gizli: true,
        girdi: "",
        cikti: null,
        cikis: 1,
        gereksinimler: [],
        ipuclari: ["std::cin >> n başarısızsa açıklama yaz ve 1 ile bitir."],
      },
      {
        id: "yuz-ogrenci",
        baslik: "İzin verilen en büyük sınıf",
        tur: "sınır",
        gizli: true,
        girdi: satir("100", ...cokla(100, (i) => `o${i} 50 50`)),
        cikti: satir(
          ...cokla(100, (i) => `o${i}: ortalama 50.0, harf D`),
          "Sınıf ortalaması: 50.0",
          ...kayit(100),
        ),
        cikis: 0,
        gereksinimler: ["g4"],
        ipuclari: [
          "100 öğrenci geçerlidir. Sabit boyutlu bir dizi kullanıyorsan boyutunu denetle.",
        ],
      },
    ],
    insan: [
      {
        gereksinim: "g4",
        neden:
          "“veriler aynı” satırı sabit metin olarak da yazılabilir. Kayıtların gerçekten akışa yazılıp geri okunduğunu kodda denetle.",
      },
      {
        gereksinim: "g5",
        neden:
          "Hedef listenin değişmediği çıktıdan kesin anlaşılmaz. yukle fonksiyonunun önce geçici listeye okuduğunu denetle.",
      },
    ],
  },
  "cpp.proje.envanter": {
    senaryolar: [
      {
        id: "ornek-oturum",
        baslik: "Örnek oturum",
        tur: "normal",
        gizli: false,
        girdi: satir(
          "ekle kalem 50",
          "ekle defter 20",
          "cikar kalem 15",
          "cikar defter 30",
          "ara kalem",
          "ara silgi",
          "ekle kalem 5",
          "cikar silgi 1",
          "ekle defter -3",
          "rapor",
        ),
        cikti: satir(
          "Eklendi: kalem (50)",
          "Eklendi: defter (20)",
          "Çıkarıldı: kalem (15), kalan 35",
          "Hata: defter için stok yetersiz (20 var, 30 istendi)",
          "kalem: 35",
          "Bulunamadı: silgi",
          "Eklendi: kalem (5)",
          "Hata: silgi envanterde yok",
          "Hata: defter için geçersiz miktar",
          "Rapor:",
          "defter: 20",
          "kalem: 40",
          "Toplam ürün çeşidi: 2, toplam adet: 60",
        ),
        cikis: 0,
        gereksinimler: ["g1", "g2", "g5"],
        ipuclari: [
          "Komutları tek tek dene; ilk farklı satır hangi komuta ait?",
          "Hatalı bir komuttan sonra stok miktarı değişmemiş olmalı.",
        ],
      },
      {
        id: "yetersiz-stok",
        baslik: "Stok yetersizken durum korunur",
        tur: "sınır",
        gizli: false,
        girdi: satir(
          "ekle kutu 5",
          "cikar kutu 6",
          "ara kutu",
          "cikar kutu 5",
          "ara kutu",
          "cikar kutu 1",
        ),
        cikti: satir(
          "Eklendi: kutu (5)",
          "Hata: kutu için stok yetersiz (5 var, 6 istendi)",
          "kutu: 5",
          "Çıkarıldı: kutu (5), kalan 0",
          "kutu: 0",
          "Hata: kutu için stok yetersiz (0 var, 1 istendi)",
        ),
        cikis: 0,
        gereksinimler: ["g1"],
        ipuclari: [
          "Önce denetle, sonra değiştir: istisna fırlatıldığında adet aynı kalmalı.",
          "Stokun tamamı çıkarılabilir; ürün sıfır adetle listede kalır.",
        ],
      },
      {
        id: "gecersiz-cikarma",
        baslik: "Geçersiz çıkarma ve sıfırlanan stok",
        tur: "geçersiz",
        gizli: true,
        girdi: satir(
          "ekle a 5",
          "cikar a 0",
          "cikar a -2",
          "cikar a 2x",
          "cikar a",
          "ara a",
          "cikar a 5",
          "rapor",
        ),
        cikti: satir(
          "Eklendi: a (5)",
          ...cokla(4, () => "Hata: a için geçersiz miktar"),
          "a: 5",
          "Çıkarıldı: a (5), kalan 0",
          "Rapor:",
          "a: 0",
          "Toplam ürün çeşidi: 1, toplam adet: 0",
        ),
        cikis: 0,
        gereksinimler: ["g2"],
        ipuclari: [
          "Miktar denetimi ekle ve cikar için aynıdır; ortak bir fonksiyon kullan.",
          "Eksi miktar çıkarmak stoğu artırmamalı. Sıfır adetli ürün raporda kalır.",
        ],
      },
      {
        id: "tekrar-rapor",
        baslik: "Art arda iki rapor",
        tur: "normal",
        gizli: true,
        girdi: satir("ekle a 2", "rapor", "ekle b 3", "rapor"),
        cikti: satir(
          "Eklendi: a (2)",
          "Rapor:",
          "a: 2",
          "Toplam ürün çeşidi: 1, toplam adet: 2",
          "Eklendi: b (3)",
          "Rapor:",
          "a: 2",
          "b: 3",
          "Toplam ürün çeşidi: 2, toplam adet: 5",
        ),
        cikis: 0,
        gereksinimler: ["g5"],
        ipuclari: [
          "Toplamı her raporda sıfırdan hesapla; önceki rapordan kalan değer eklenmemeli.",
        ],
      },
      {
        id: "ust-sinir",
        baslik: "Stok üst sınırı",
        tur: "sınır",
        gizli: true,
        girdi: satir(...cokla(10, () => "ekle k 100000"), "ekle k 1", "rapor"),
        cikti: satir(
          ...cokla(10, () => "Eklendi: k (100000)"),
          "Hata: k için stok üst sınırı aşılır",
          "Rapor:",
          "k: 1000000",
          "Toplam ürün çeşidi: 1, toplam adet: 1000000",
        ),
        cikis: 0,
        gereksinimler: ["g1"],
        ipuclari: [
          "Bir üründe en çok 1.000.000 adet olabilir; bu değerin kendisi geçerlidir.",
          "Sınırı, eklemeyi yapmadan önce denetle.",
        ],
      },
      {
        id: "gecersiz-miktar",
        baslik: "Geçersiz miktarlar ürün oluşturmaz",
        tur: "geçersiz",
        gizli: true,
        girdi: satir(
          "ekle a 0",
          "ekle a -3",
          "ekle a 2x",
          "ekle a 100001",
          "ekle a 1000000",
          "ekle a",
          "ara a",
          "ekle a 100000",
        ),
        cikti: satir(
          ...cokla(6, () => "Hata: a için geçersiz miktar"),
          "Bulunamadı: a",
          "Eklendi: a (100000)",
        ),
        cikis: 0,
        gereksinimler: ["g2"],
        ipuclari: [
          "Miktarı metin olarak oku; yalnız rakam ve 1–100.000 aralığı geçerlidir.",
          "Miktarı doğrulamadan map içinde ürün oluşturma.",
        ],
      },
      {
        id: "bilinmeyen-komut",
        baslik: "Bilinmeyen komut, eksik ad ve boş satır",
        tur: "eksik",
        gizli: false,
        girdi: satir(
          "cikar kalem 1",
          "ekle",
          "rapor",
          "",
          "yok x 1",
          "ekle a 0",
        ),
        cikti: satir(
          "Hata: kalem envanterde yok",
          "Hata: ürün adı eksik",
          "Rapor:",
          "Toplam ürün çeşidi: 0, toplam adet: 0",
          "Hata: bilinmeyen komut: yok",
          "Hata: a için geçersiz miktar",
        ),
        cikis: 0,
        gereksinimler: ["g4"],
        ipuclari: [
          "Hatalı komut programı bitirmemeli; döngü sonraki satırla sürmeli.",
          "Boş satır için hiçbir şey yazma.",
        ],
      },
      {
        id: "bos-girdi",
        baslik: "Hiç komut yok",
        tur: "eksik",
        gizli: true,
        girdi: "",
        cikti: "",
        cikis: 0,
        gereksinimler: ["g4"],
        ipuclari: ["Komut yoksa program hiçbir şey yazmadan 0 ile bitmeli."],
      },
      {
        id: "sirali-rapor",
        baslik: "Rapor ada göre sıralı, Türkçe harfli ad",
        tur: "türkçe",
        gizli: true,
        girdi: satir("ekle zarf 3", "ekle ataş 2", "ekle makas 4", "rapor"),
        cikti: satir(
          "Eklendi: zarf (3)",
          "Eklendi: ataş (2)",
          "Eklendi: makas (4)",
          "Rapor:",
          "ataş: 2",
          "makas: 4",
          "zarf: 3",
          "Toplam ürün çeşidi: 3, toplam adet: 9",
        ),
        cikis: 0,
        gereksinimler: ["g5"],
        ipuclari: [
          "Ekleme sırası ile rapor sırası aynı değildir.",
          "std::map anahtarlarını sıralı gezer; std::unordered_map gezmez.",
        ],
      },
      {
        id: "satir-siniri",
        baslik: "201. satır işlenmez",
        tur: "sınır",
        gizli: true,
        girdi: satir(...cokla(200, () => "ekle a 1"), "rapor"),
        cikti: satir(...cokla(200, () => "Eklendi: a (1)")),
        cikis: 0,
        gereksinimler: [],
        ipuclari: [
          "Görev metnine göre en çok 200 satır işlenir; okunan satırları say.",
        ],
      },
    ],
    insan: [
      {
        gereksinim: "g3",
        neden:
          "Bellek sahipliği çıktıda görünmez. Kodda new ve delete olmadığını, ürünlerin unique_ptr ile tutulduğunu denetle.",
      },
    ],
  },
};
