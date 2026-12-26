/** Bitirme projesi Python 1 · Öğrenci not takip sistemi · Kolay (0.9.8). */
import { kitaplik } from "../../lessons/python/ortak.ts";
import { dersler, durum, metin, ornekTablosu, satirlar } from "../kosu/kur.ts";
import type { ProjectContent } from "../types.ts";

const senaryolar = [
  durum(
    "uc-ogrenci",
    "Üç öğrenci",
    "normal",
    false,
    ["Ada;80;90", "Bora;40;55", "Cem;70;70", "bitti"],
    [
      "Ada: 86.0 BA",
      "Bora: 49.0 FF",
      "Cem: 70.0 BB",
      "---",
      "Öğrenci sayısı: 3",
      "Sınıf ortalaması: 68.3",
      "Geçen: 2, kalan: 1",
      "En yüksek: Ada (86.0)",
    ],
    ["g1", "g2", "g4"],
    [
      "Satırı noktalı virgülden böl: satir.split(';')",
      "Ortalama = (vize × 40 + final × 60) / 100.",
    ],
  ),
  durum(
    "hatali-satirlar",
    "Hatalı satırlar atlanır",
    "geçersiz",
    false,
    ["Ada;80;90", "Bora;seksen;70", "Cem;50", "Derya;101;60", "bitti"],
    [
      "Ada: 86.0 BA",
      "Hatalı not: Bora;seksen;70",
      "Hatalı satır: Cem;50",
      "Hatalı not: Derya;101;60",
      "---",
      "Öğrenci sayısı: 1",
      "Sınıf ortalaması: 86.0",
      "Geçen: 1, kalan: 0",
      "En yüksek: Ada (86.0)",
    ],
    ["g3"],
    [
      "float('seksen') bir ValueError üretir; onu try ve except ile yakala.",
      "Bölünen parça sayısı üç değilse satır eksiktir.",
    ],
  ),
  durum(
    "kayit-yok",
    "Hiç kayıt yok",
    "eksik",
    false,
    ["bitti"],
    ["Kayıt yok."],
    ["g5"],
    [
      "Boş listede sum(...) / len(...) sıfıra böler. Önce liste boş mu diye bak.",
    ],
  ),
  durum(
    "harf-sinirlari",
    "Harf notu sınırları",
    "sınır",
    true,
    ["A;90;90", "B;80;80", "C;70;70", "D;60;60", "E;50;50", "F;49;50", "bitti"],
    [
      "A: 90.0 AA",
      "B: 80.0 BA",
      "C: 70.0 BB",
      "D: 60.0 CB",
      "E: 50.0 CC",
      "F: 49.6 FF",
      "---",
      "Öğrenci sayısı: 6",
      "Sınıf ortalaması: 66.6",
      "Geçen: 5, kalan: 1",
      "En yüksek: A (90.0)",
    ],
    ["g2"],
    ["Tam sınırdaki not üst gruba girer: 90 ve üstü AA."],
  ),
  durum(
    "bosluklar",
    "Fazladan boşluk ve ondalıklı not",
    "sınır",
    true,
    [" Elif ; 72.5 ; 88 ", "", "Kaan;0;0", "bitti"],
    [
      "Elif: 81.8 BA",
      "Kaan: 0.0 FF",
      "---",
      "Öğrenci sayısı: 2",
      "Sınıf ortalaması: 40.9",
      "Geçen: 1, kalan: 1",
      "En yüksek: Elif (81.8)",
    ],
    ["g3", "g4"],
    ["Her parçaya strip() uygula. Boş satırı sessizce geç."],
  ),
  durum(
    "bitti-yok",
    "“bitti” yazılmadan girdi biter",
    "eksik",
    true,
    ["Ada;60;60"],
    [
      "Ada: 60.0 CB",
      "---",
      "Öğrenci sayısı: 1",
      "Sınıf ortalaması: 60.0",
      "Geçen: 1, kalan: 0",
      "En yüksek: Ada (60.0)",
    ],
    ["g5"],
    ["Girdi bitince input() EOFError verir. Bunu da bitiş say."],
  ),
];

export const PROJECT: ProjectContent = {
  id: "python.proje.not-sistemi",
  version: 1,
  language: "python",
  duration: "60–90 dakika",
  scenario:
    "Bir öğretmen dönem sonunda notları elle hesaplıyor ve bazen satırları karıştırıyor. Senden vize ile final notlarını okuyup ortalamayı, harf notunu ve sınıf özetini yazan bir program istiyor. Yanlış yazılan bir satır bütün listeyi bozmamalı.",
  problem: [
    "Her satırda bir öğrenci var: ad;vize;final. Satırları “bitti” yazılana ya da girdi bitene kadar oku.",
    "Ortalama vizenin %40’ı ile finalin %60’ının toplamıdır. Harf notunu ortalamaya göre belirle.",
    "Bütün satırlar okununca sınıf özetini yaz. Ortalaması 50 ve üstünde olan öğrenci geçer.",
  ],
  goals: [
    "Girdiyi güvenle okuyup parçalamak",
    "Tekrar eden işi fonksiyona ayırmak",
    "Hatalı girişi programı durdurmadan bildirmek",
  ],
  io: {
    inputs: [
      "Her satır: ad;vize;final",
      "Notlar 0 ile 100 arasında, ondalıklı olabilir.",
      "Son satır: bitti",
    ],
    outputs: [
      "Geçerli satır için: Ad: ortalama HARF",
      "Üç parçaya ayrılmayan satır için: Hatalı satır: …",
      "Sayı olmayan ya da aralık dışı not için: Hatalı not: …",
      "Sonda --- satırı ve dört özet satırı. Hiç geçerli kayıt yoksa yalnız Kayıt yok.",
    ],
  },
  layoutTitle: "Harf notları",
  layout: {
    head: ["Ortalama", "Harf"],
    rows: [
      ["90 ve üstü", "AA"],
      ["80 – 89.99", "BA"],
      ["70 – 79.99", "BB"],
      ["60 – 69.99", "CB"],
      ["50 – 59.99", "CC"],
      ["50’nin altı", "FF"],
    ],
  },
  allowed: [
    "Fonksiyon adları ve program düzeni serbesttir.",
    "Çıktının metni ve boşlukları örnekteki gibi olmalıdır. input içine istem yazma; istem de çıktıya karışır.",
    "Sayılar virgülden sonra bir basamakla yazılır.",
  ],
  finish:
    "Bütün satırlar işlenir, özet yazılır ve program hata vermeden biter.",
  starter: satirlar(`
def harf_notu(ortalama):
    """Ortalamaya karşılık gelen harfi döndürür."""
    # Sınırları büyükten küçüğe doğru dene.
    return "FF"


ogrenciler = []

while True:
    satir = input()
    if satir == "bitti":
        break
    # 1. Satırı ad, vize ve final olarak böl.
    # 2. Notları sayıya çevir ve aralığını denetle.
    # 3. Ortalamayı hesapla, listeye ekle ve yaz.

# 4. Sınıf özetini yaz.
print("Öğrenci sayısı:", len(ogrenciler))
`),
  requirements: [
    {
      id: "g1",
      text: "Her öğrencinin ağırlıklı ortalaması doğru hesaplanır ve bir ondalıkla yazılır.",
    },
    {
      id: "g2",
      text: "Harf notu tablodaki sınırlara uyar; sınırdaki not üst gruba girer.",
    },
    {
      id: "g3",
      text: "Hatalı satırlar bildirilir, program durmaz ve özete katılmaz.",
    },
    {
      id: "g4",
      text: "Özette sayı, sınıf ortalaması, geçen ile kalan ve en yüksek ortalama vardır.",
    },
    {
      id: "g5",
      text: "Kayıt yokken ve girdi “bitti” yazılmadan kesilince program düzgün biter.",
    },
  ],
  milestones: [
    {
      title: "1. Tek öğrenci",
      text: "Bir satırı böl, ortalamayı hesapla ve yaz.",
      requirements: ["g1"],
    },
    {
      title: "2. Harf notu",
      text: "harf_notu fonksiyonunu tamamla ve sınırları dene.",
      requirements: ["g2"],
    },
    {
      title: "3. Dayanıklılık",
      text: "Hatalı satırları ve boş girdiyi yönet.",
      requirements: ["g3", "g5"],
    },
    { title: "4. Özet", text: "Sınıf özetini yaz.", requirements: ["g4"] },
  ],
  examples: senaryolar.filter((s) => !s.gizli).map(ornekTablosu),
  related: dersler(
    ["python.p01-girdi-ve-donusum", "Girdi ve dönüşüm"],
    ["python.p02-while", "while döngüsü"],
    ["python.p04-def-ve-return", "Fonksiyon tanımlama"],
    ["python.p04-hata-yakalama", "Hata yakalama"],
    ["python.p05-bicimli-yazma", "Biçimli yazma"],
  ),
  mistakes: [
    {
      wrong: "ortalama = vize * 0.4 + final * 0.6",
      why: "0.4 ve 0.6 ikili sayı düzeninde tam gösterilemez. Bazı notlarda sonuç 79.999… çıkar ve harf bir basamak düşer. (vize * 40 + final * 60) / 100 yaz.",
    },
    {
      wrong: "if ortalama > 90:",
      why: "Tam 90 alan öğrenci AA alamaz. Sınırın kendisi de gruba dahil: >= kullan.",
    },
    {
      wrong: "except: pass",
      why: "Her hatayı gizler; kendi yazım hatanı da göremezsin. Yalnız beklediğin hatayı yakala: except ValueError.",
    },
    {
      wrong: "Özeti döngünün içinde yazmak",
      why: "Özet her satırdan sonra yeniden yazılır. Döngü bittikten sonra bir kez yaz.",
    },
  ],
  help: {
    hint: "Önce hatasız tek satır için çalışan bir program yaz. Hata yakalamayı sonra ekle.",
    concept: [
      "split metni parçalara ayırır ama sayıya çevirmez. float('80') sayıyı üretir, float('seksen') ise ValueError verir.",
      "Geçerli kayıtları bir listede biriktirirsen özeti döngüden sonra tek yerde hesaplayabilirsin.",
    ],
    lessonsNote:
      "Satırı bölmek için girdi dersine, ValueError için hata yakalama dersine, .1f için biçimli yazma dersine bak.",
    algorithm: [
      "Boş bir liste aç.",
      "Satır oku; “bitti” ya da girdi sonu gelirse döngüden çık.",
      "Boş satırı geç. Satırı böl; üç parça değilse bildir.",
      "Notları sayıya çevir ve 0–100 aralığını denetle; olmazsa bildir.",
      "Ortalamayı hesapla, ad ile birlikte listeye ekle ve satırı yaz.",
      "Liste boşsa “Kayıt yok.” yaz; değilse dört özet satırını hesapla.",
    ],
    pseudocode: [
      "kayitlar = []",
      "sonsuz döngü:",
      "  satir oku; bitti ya da girdi sonu ise çık",
      "  parcalar = satiri ; ile böl",
      "  3 parça değilse: Hatalı satır yaz, başa dön",
      "  notlar sayı değilse ya da 0–100 dışında ise: Hatalı not yaz, başa dön",
      "  ortalama = (vize * 40 + final * 60) / 100",
      "  kayitlara (ad, ortalama) ekle; satırı yaz",
      "kayitlar boşsa: Kayıt yok.",
      "değilse: sayı, ortalama, geçen/kalan, en yüksek",
    ],
    solution: satirlar(`
SINIRLAR = [(90, "AA"), (80, "BA"), (70, "BB"), (60, "CB"), (50, "CC")]
GECME = 50


def harf_notu(ortalama):
    """Ortalamaya karşılık gelen harfi döndürür."""
    for sinir, harf in SINIRLAR:
        if ortalama >= sinir:
            return harf
    return "FF"


def not_oku(metin):
    """Metni 0–100 arasında bir nota çevirir; olmazsa ValueError verir."""
    deger = float(metin)
    if not 0 <= deger <= 100:
        raise ValueError("not aralık dışında")
    return deger


def kayitlari_oku():
    kayitlar = []
    while True:
        try:
            satir = input().strip()
        except EOFError:
            break
        if satir == "bitti":
            break
        if not satir:
            continue
        parcalar = [p.strip() for p in satir.split(";")]
        if len(parcalar) != 3 or not parcalar[0]:
            print("Hatalı satır:", satir)
            continue
        ad, vize, final = parcalar
        try:
            ortalama = (not_oku(vize) * 40 + not_oku(final) * 60) / 100
        except ValueError:
            print("Hatalı not:", satir)
            continue
        kayitlar.append((ad, ortalama))
        print(f"{ad}: {ortalama:.1f} {harf_notu(ortalama)}")
    return kayitlar


def ozet_yaz(kayitlar):
    if not kayitlar:
        print("Kayıt yok.")
        return
    ortalamalar = [o for _, o in kayitlar]
    gecen = sum(o >= GECME for o in ortalamalar)
    ad, en_yuksek = max(kayitlar, key=lambda k: k[1])
    print("---")
    print("Öğrenci sayısı:", len(kayitlar))
    print(f"Sınıf ortalaması: {sum(ortalamalar) / len(ortalamalar):.1f}")
    print(f"Geçen: {gecen}, kalan: {len(kayitlar) - gecen}")
    print(f"En yüksek: {ad} ({en_yuksek:.1f})")


ozet_yaz(kayitlari_oku())
`),
    explained: [
      {
        line: 1,
        text: "Sınırlar büyükten küçüğe sıralı bir listede. Yeni bir harf eklemek için yalnız bu satır değişir.",
      },
      { line: 7, text: "İlk uyan sınır kazanır; bu yüzden sıra önemlidir." },
      {
        line: 17,
        text: "Aralık dışı notu da ValueError ile bildirir. Çağıran iki sorunu aynı yerde yakalar.",
      },
      {
        line: 26,
        text: "Girdi “bitti” yazılmadan kesilirse input() EOFError verir; bu da bitiş sayılır.",
      },
      {
        line: 32,
        text: "Parçaların başındaki ve sonundaki boşluk temizlenir.",
      },
      {
        line: 38,
        text: "Önce tam sayıyla çarpıp sonra 100’e bölmek, 0.4 ve 0.6’nın yuvarlama artığını önler.",
      },
      {
        line: 48,
        text: "Boş liste önce ele alınır; yoksa ortalama hesabı sıfıra böler.",
      },
      {
        line: 52,
        text: "Karşılaştırma True ya da False verir; toplamda True 1 sayılır.",
      },
      {
        line: 53,
        text: "key, neye göre en büyük aranacağını söyler: ikinci öğe olan ortalama.",
      },
    ],
  },
  sources: [
    kitaplik("functions.html#input", "input"),
    kitaplik("stdtypes.html#str.split", "str.split"),
    kitaplik("functions.html#max", "max"),
  ],
  evaluation: metin(senaryolar),
};
