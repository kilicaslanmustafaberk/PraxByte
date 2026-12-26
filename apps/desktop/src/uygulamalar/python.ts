/**
 * Python uygulamalı çalışmaları (0.9.7). Çıktılar tools/egitim/calisma-dogrula.mjs ile gerçek Python
 * yorumlayıcısından alınıp denetlenir.
 */
import { IS_PYTHON } from "./is-python.ts";
import { kod, type Uygulama } from "./tip.ts";

export const UYGULAMALAR: Uygulama[] = [
  {
    id: "python.uygulama.harcama-defteri",
    ad: "Haftalık harcama defteri",
    sure: "15–25 dakika",
    senaryo:
      'Ev arkadaşların haftanın harcamalarını sırayla söylüyor, sen de yazıyorsun. Liste "bitti" sözüyle kapanıyor. Hafta sonunda toplamı, ortalamayı ve en pahalı alışverişi görmek istiyorsunuz.',
    hedefler: [
      "Kaç değer geleceğini bilmeden okumayı sürdürmek",
      "Toplamı ve en büyüğü tek döngüde tutmak",
      "Hiç harcama yoksa sıfıra bölmemek",
    ],
    dersler: [
      ["python.p01-girdi-ve-donusum", "Girdi ve dönüşüm"],
      ["python.p02-while", "while döngüsü"],
      ["python.p02-if-elif-else", "Karar vermek: if"],
      ["python.p05-bicimli-yazma", "Biçimli yazma"],
    ],
    ornekler: [
      {
        ad: "Üç harcama",
        giris: "120.5\n80\n45.25\nbitti",
        cikis: "Toplam: 245.75 TL\nOrtalama: 81.92 TL\nEn büyük: 120.50 TL",
      },
      { ad: "Boş hafta", giris: "bitti", cikis: "Harcama yok" },
    ],
    uclar: [
      ["10\nbitti", "Toplam: 10.00 TL\nOrtalama: 10.00 TL\nEn büyük: 10.00 TL"],
      [
        "5\n5\n5\n5\nbitti",
        "Toplam: 20.00 TL\nOrtalama: 5.00 TL\nEn büyük: 5.00 TL",
      ],
      [
        "0\n0.1\n0.2\nbitti",
        "Toplam: 0.30 TL\nOrtalama: 0.10 TL\nEn büyük: 0.20 TL",
      ],
    ],
    adimlar: [
      {
        ad: "Bitti sözüne kadar oku",
        gorev: 'Her satırı oku. Satır "bitti" ise dur, değilse sayıya çevir.',
        ipuclari: [
          'input() her zaman metin verir. Önce "bitti" mi diye bak, sonra float ile çevir.',
          "while True ile dönüp doğru yerde break kullanabilirsin.",
        ],
      },
      {
        ad: "Üç değeri birlikte tut",
        gorev:
          "Harcama sayısını, toplamı ve en büyük harcamayı döngü içinde güncelle.",
        ipuclari: [
          "Yeni harcama şimdiye kadarki en büyükten büyükse en büyüğü değiştir.",
        ],
      },
      {
        ad: "Raporu yaz",
        gorev:
          'Toplamı, ortalamayı ve en büyüğü iki ondalıkla yaz. Harcama yoksa yalnız "Harcama yok" yaz.',
        ipuclari: [
          'f"{deger:.2f}" sayıyı iki basamakla yazar.',
          "Bölmeden önce sayının sıfır olup olmadığına bak.",
        ],
      },
    ],
    baslangic: kod(`
sayi = 0
toplam = 0.0
en_buyuk = 0.0

while True:
    satir = input()
    # "bitti" gelince döngüden çık; yoksa harcamayı işle
    break

print("Harcama yok")`),
    hatalar: [
      {
        hata: 'float("bitti") yazıp ValueError almak',
        neden:
          'Çevirme, karşılaştırmadan önce yapılmış. Önce satırın "bitti" olup olmadığına bakılır.',
      },
      {
        hata: "Boş haftada ZeroDivisionError almak",
        neden: "Ortalama, harcama sayısı sıfırken de hesaplanmış.",
      },
      {
        hata: 'Toplamın "12080" gibi yan yana yazılması',
        neden: "Sayıya çevrilmemiş iki metin + ile birleşir, toplanmaz.",
      },
    ],
    sinirlar: [
      "Hiç harcama girilmeyen hafta",
      "Tek harcama",
      "Birbirine eşit harcamalar",
    ],
    cozum: kod(`
sayi = 0
toplam = 0.0
en_buyuk = 0.0

while True:
    satir = input()
    if satir == "bitti":
        break
    harcama = float(satir)
    sayi += 1
    toplam += harcama
    if harcama > en_buyuk:
        en_buyuk = harcama

if sayi == 0:
    print("Harcama yok")
else:
    print(f"Toplam: {toplam:.2f} TL")
    print(f"Ortalama: {toplam / sayi:.2f} TL")
    print(f"En büyük: {en_buyuk:.2f} TL")`),
    alternatif: {
      ad: "Harcamaları listede toplamak",
      kod: kod(`
harcamalar = []
satir = input()
while satir != "bitti":
    harcamalar.append(float(satir))
    satir = input()

if harcamalar:
    toplam = sum(harcamalar)
    print(f"Toplam: {toplam:.2f} TL")
    print(f"Ortalama: {toplam / len(harcamalar):.2f} TL")
    print(f"En büyük: {max(harcamalar):.2f} TL")
else:
    print("Harcama yok")`),
      fark: "Liste bütün harcamaları saklar; sonradan sıralamak ya da çizmek istersen elinde durur. İlk çözüm yalnız üç sayı tutar ve çok uzun girişte daha az bellek kullanır.",
    },
    oz: [
      '"bitti" yazmadan önce sayıya çevirmeyi denemiyorum.',
      "Boş haftada program hata vermeden bitiyor.",
      "Sayıların kaç basamakla yazıldığını ben seçiyorum.",
    ],
    yanlis: ["if harcama > en_buyuk:", "if harcama < en_buyuk:"],
  },
  {
    id: "python.uygulama.davetli-listesi",
    ad: "Karışık davetli listesini temizlemek",
    sure: "20–30 dakika",
    senaryo:
      "Doğum günü için herkes davetli adlarını ortak bir satıra virgülle eklemiş. Aralarda boşluklar var, bazı adlar iki kez yazılmış, bazıları küçük harfle başlıyor. Kapıda kullanılacak düzgün bir liste gerekiyor.",
    hedefler: [
      "Metni virgülden bölüp her parçayı temizlemek",
      "Aynı adı farklı yazılışlarında tanımak",
      "Sonucu sıralı ve numaralı yazmak",
    ],
    dersler: [
      ["python.p03-listeler", "Listeler"],
      ["python.p03-demet-ve-kume", "Demet ve küme"],
      ["python.p05-metin-yontemleri", "Metni temizlemek ve bölmek"],
      ["python.p05-uretimle-topluluk", "Üretimle yeni liste"],
    ],
    ornekler: [
      {
        ad: "Tekrarlı liste",
        giris: " deniz, Ada,deniz ,  Mert,ADA",
        cikis: "1. Ada\n2. Deniz\n3. Mert\nToplam: 3 kişi",
      },
      {
        ad: "Boş parçalar",
        giris: "can,, ,Ece,",
        cikis: "1. Can\n2. Ece\nToplam: 2 kişi",
      },
    ],
    uclar: [
      ["", "Toplam: 0 kişi"],
      [" , ,", "Toplam: 0 kişi"],
      ["ada,Ada,aDa,ADA", "1. Ada\nToplam: 1 kişi"],
      ["ada yurt, Ada  Yurt,can", "1. Ada Yurt\n2. Can\nToplam: 2 kişi"],
    ],
    adimlar: [
      {
        ad: "Böl ve kırp",
        gorev:
          "Satırı virgülden böl, her parçanın başındaki ve sonundaki boşluğu at. Boş kalan parçaları listeye alma.",
        ipuclari: [
          'split(",") parçaları, strip() kırpılmış metni verir.',
          "Boş metin koşulda yanlış sayılır: if ad:",
        ],
      },
      {
        ad: "Yazılışı eşitle",
        gorev:
          "Her sözcüğün yalnız ilk harfi büyük olsun; sözcükler arasında tek boşluk kalsın.",
        ipuclari: [
          "split() boşluk verilmeden çağrılırsa art arda boşlukları tek ayraç sayar.",
          "title() her sözcüğün ilk harfini büyütür.",
        ],
      },
      {
        ad: "Tekrarları at ve yaz",
        gorev:
          "Her adı bir kez, alfabetik sırayla ve numarasıyla yaz. Sonuna kişi sayısını ekle.",
        ipuclari: [
          "Küme aynı değeri bir kez tutar.",
          "enumerate(liste, 1) saymaya 1'den başlar.",
        ],
      },
    ],
    baslangic: kod(`
satir = input()
adlar = satir.split(",")

for ad in adlar:
    print(ad)`),
    hatalar: [
      {
        hata: '"Ada" ile "ADA"nın iki kişi sayılması',
        neden: "Karşılaştırma, yazılış eşitlenmeden yapılmış.",
      },
      {
        hata: "Listede boş bir satır çıkması",
        neden: "İki virgülün arasındaki boş parça atılmamış.",
      },
      {
        hata: "Kümenin her çalıştırmada başka sırada yazılması",
        neden: "Kümenin sırası yoktur; yazmadan önce sorted ile sıralanır.",
      },
    ],
    sinirlar: [
      "Hiç ad olmayan satır",
      "Yalnız virgül ve boşluk",
      "Aynı adın dört ayrı yazılışı",
      "Bu çalışmada adlarda I ve İ harfi yoktur; Python bu iki harfi Türkçe kurala göre çevirmez.",
    ],
    cozum: kod(`
satir = input()
adlar = set()
for parca in satir.split(","):
    ad = " ".join(parca.split()).title()
    if ad:
        adlar.add(ad)

for no, ad in enumerate(sorted(adlar), 1):
    print(f"{no}. {ad}")
print(f"Toplam: {len(adlar)} kişi")`),
    alternatif: {
      ad: "Sıralı liste ile",
      kod: kod(`
def duzelt(parca):
    return " ".join(parca.split()).title()


temiz = [duzelt(p) for p in input().split(",") if p.strip()]
liste = []
for ad in sorted(temiz):
    if ad not in liste:
        liste.append(ad)

for no, ad in enumerate(liste, 1):
    print(f"{no}. {ad}")
print(f"Toplam: {len(liste)} kişi")`),
      fark: "Temizleme işi ayrı bir fonksiyondadır ve tek başına denenebilir. Her ad için listeye baştan bakıldığından, çok uzun listede kümeden yavaştır.",
    },
    oz: [
      "Boş parçalar listeye girmiyor.",
      "Aynı adın farklı yazılışlarını tek kişi sayıyorum.",
      "Kümenin sırası olmadığını biliyorum.",
    ],
    yanlis: [".title()", ""],
  },
  {
    id: "python.uygulama.stok-takibi",
    ad: "Kırtasiyenin stok defteri",
    sure: "25–35 dakika",
    senaryo:
      "Kırtasiyeci gün boyunca giren ve çıkan ürünleri yazıyor. Akşam raf sayımı yapmadan elindeki miktarı görmek, olmayan ürünü satmış görünmemek istiyor.",
    hedefler: [
      "Ürün adından miktara sözlükle ulaşmak",
      "Yetersiz stokta kaydı değiştirmemek",
      "Bir işi fonksiyona ayırmak",
    ],
    dersler: [
      ["python.p02-for-ve-range", "for ve range"],
      ["python.p03-sozlukler", "Sözlükler"],
      ["python.p04-def-ve-return", "Fonksiyon tanımlama"],
      ["python.p05-metin-yontemleri", "Metni temizlemek ve bölmek"],
    ],
    ornekler: [
      {
        ad: "Bir günün kaydı",
        giris:
          "5\ngiris kalem 10\ngiris defter 4\ncikis kalem 3\ncikis defter 6\ngiris kalem 2",
        cikis: "Yetersiz: defter (istenen 6, eldeki 4)\ndefter: 4\nkalem: 9",
      },
      {
        ad: "Tanınmayan ürün",
        giris: "2\ncikis silgi 1\ngiris silgi 5",
        cikis: "Yetersiz: silgi (istenen 1, eldeki 0)\nsilgi: 5",
      },
    ],
    uclar: [
      ["0", "Raf boş"],
      ["2\ngiris bant 3\ncikis bant 3", "Raf boş"],
      [
        "3\ngiris a 1\ncikis a 2\ncikis a 1",
        "Yetersiz: a (istenen 2, eldeki 1)\nRaf boş",
      ],
    ],
    adimlar: [
      {
        ad: "Kayıtları oku",
        gorev:
          'İlk satırdaki sayı kadar satır oku. Her satır "giris ürün adet" ya da "cikis ürün adet" biçimindedir.',
        ipuclari: ["satir.split() üç parça verir; üçüncüsünü int ile çevir."],
      },
      {
        ad: "Girişi işle",
        gorev: "Ürün sözlükte yoksa sıfırdan başlat, sonra ekle.",
        ipuclari: ["stok.get(urun, 0) ürün yoksa 0 verir."],
      },
      {
        ad: "Çıkışı denetle",
        gorev:
          'Yeterli ürün yoksa "Yetersiz: ürün (istenen X, eldeki Y)" yaz ve stoğu değiştirme.',
        ipuclari: [
          "Önce eldeki miktarı oku, sonra karar ver.",
          "Fonksiyon işi yapıp yapmadığını True ya da False ile döndürebilir.",
        ],
      },
      {
        ad: "Akşam raporu",
        gorev:
          'Miktarı sıfırdan büyük ürünleri ada göre sıralı yaz. Hiç ürün kalmadıysa "Raf boş" yaz.',
        ipuclari: ["sorted(stok) sözlüğün anahtarlarını sıralı verir."],
      },
    ],
    baslangic: kod(`
stok = {}

def giris(urun, adet):
    stok[urun] = adet  # var olan miktarı siliyor, düzelt


for _ in range(int(input())):
    tur, urun, adet = input().split()
    if tur == "giris":
        giris(urun, int(adet))

for urun in sorted(stok):
    print(f"{urun}: {stok[urun]}")`),
    hatalar: [
      {
        hata: "KeyError almak",
        neden:
          "Olmayan anahtar köşeli ayraçla okunmuş. get ile varsayılan değer verilir.",
      },
      {
        hata: "İkinci girişte eski miktarın kaybolması",
        neden: "Miktar eklenmemiş, üzerine yazılmış.",
      },
      {
        hata: "Stokta eksi miktar görünmesi",
        neden: "Çıkış, eldeki miktara bakılmadan yapılmış.",
      },
    ],
    sinirlar: [
      "Hiç kayıt olmayan gün",
      "Eldekinin tamamının çıkması",
      "Reddedilen çıkıştan sonra yapılan geçerli çıkış",
    ],
    cozum: kod(`
stok = {}


def giris(urun, adet):
    stok[urun] = stok.get(urun, 0) + adet


def cikis(urun, adet):
    eldeki = stok.get(urun, 0)
    if adet > eldeki:
        print(f"Yetersiz: {urun} (istenen {adet}, eldeki {eldeki})")
        return
    stok[urun] = eldeki - adet


for _ in range(int(input())):
    tur, urun, adet = input().split()
    if tur == "giris":
        giris(urun, int(adet))
    else:
        cikis(urun, int(adet))

kalan = [urun for urun in sorted(stok) if stok[urun] > 0]
for urun in kalan:
    print(f"{urun}: {stok[urun]}")
if not kalan:
    print("Raf boş")`),
    alternatif: {
      ad: "Değişimi tek sayıyla göstermek",
      kod: kod(`
def uygula(stok, urun, fark):
    yeni = stok.get(urun, 0) + fark
    if yeni < 0:
        return False
    stok[urun] = yeni
    return True


stok = {}
for _ in range(int(input())):
    tur, urun, adet = input().split()
    adet = int(adet)
    fark = adet if tur == "giris" else -adet
    if not uygula(stok, urun, fark):
        print(f"Yetersiz: {urun} (istenen {adet}, eldeki {stok.get(urun, 0)})")

kalan = {u: n for u, n in stok.items() if n > 0}
if kalan:
    for urun in sorted(kalan):
        print(f"{urun}: {kalan[urun]}")
else:
    print("Raf boş")`),
      fark: "Giriş artı, çıkış eksi sayıdır; kural tek yerdedir. Fonksiyon sözlüğü dışarıdan aldığı için başka bir stokla da denenebilir.",
    },
    oz: [
      "Olmayan ürünü okurken program durmuyor.",
      "Reddedilen çıkış stoğu değiştirmiyor.",
      "Miktarı sıfır olan ürün raporda görünmüyor.",
    ],
    yanlis: ["if adet > eldeki:", "if adet >= eldeki:"],
  },
  {
    id: "python.uygulama.not-listesi",
    ad: "Eksik ve bozuk notlarla ortalama",
    sure: "25–40 dakika",
    senaryo:
      'Öğretmen notları telefonda yazıp göndermiş. Bazı satırlarda not yerine "girmedi" ya da 100\'den büyük bir sayı var. Program bozuk notu atlayıp kalanlarla ortalamayı bulmalı, hangi notu atladığını da söylemeli.',
    hedefler: [
      "Bozuk veride programı durdurmadan sürdürmek",
      "Hatanın yalnız beklenen türünü yakalamak",
      "Kayıtları iki ölçüte göre sıralamak",
    ],
    dersler: [
      ["python.p04-hata-yakalama", "Hata yakalama"],
      ["python.p05-siralama-ve-lambda", "Sıralama ve lambda"],
      ["python.p05-bicimli-yazma", "Biçimli yazma"],
      ["python.p05-ic-ice-veri", "İç içe veri"],
    ],
    ornekler: [
      {
        ad: "Karışık satırlar",
        giris: "3\nAda 80 90 70\nMert 60 girmedi 80\nEce 100 120",
        cikis:
          "Atlandı: Mert (girmedi)\nAtlandı: Ece (120)\nEce: 100.0\nAda: 80.0\nMert: 70.0",
      },
      {
        ad: "Eşit ortalama",
        giris: "3\nZeynep 70 70\nBora 60 80\nCan 90",
        cikis: "Can: 90.0\nBora: 70.0\nZeynep: 70.0",
      },
    ],
    uclar: [
      ["1\nAli girmedi", "Atlandı: Ali (girmedi)\nAli: not yok"],
      ["2\nA 0 100\nB -5 50", "Atlandı: B (-5)\nA: 50.0\nB: 50.0"],
      ["0", ""],
      ["1\nX 85.5 90", "X: 87.8"],
    ],
    adimlar: [
      {
        ad: "Satırı ayır",
        gorev: "İlk sözcük ad, kalanı notlardır.",
        ipuclari: [
          "ad, *notlar = satir.split() ilk parçayı ada, ötekileri listeye koyar.",
        ],
      },
      {
        ad: "Notu denetle",
        gorev:
          'Sayıya çevrilemeyen ya da 0–100 dışında kalan notu "Atlandı: ad (not)" diye bildir.',
        ipuclari: [
          "float bozuk metinde ValueError verir; yalnız onu yakala.",
          "Aralık denetimi try içindeyse raise ValueError ile aynı yola gidebilir.",
        ],
      },
      {
        ad: "Sırala ve yaz",
        gorev:
          'Ortalaması yüksek olan önce gelsin; eşitlikte ada göre sırala. Geçerli notu olmayanı en sonda "ad: not yok" diye yaz.',
        ipuclari: ["Anahtar olarak (-ortalama, ad) demeti verilebilir."],
      },
    ],
    baslangic: kod(`
sonuclar = []

for _ in range(int(input())):
    ad, *notlar = input().split()
    toplam = 0
    for metin in notlar:
        toplam += float(metin)  # "girmedi" gelince program durur
    sonuclar.append((ad, toplam / len(notlar)))

for ad, ortalama in sonuclar:
    print(f"{ad}: {ortalama:.1f}")`),
    hatalar: [
      {
        hata: "except yazıp her hatayı yutmak",
        neden:
          "Yanlış yazılmış bir değişken adı da sessizce geçer. Yalnız ValueError yakalanır.",
      },
      {
        hata: "Bozuk notu sıfır saymak",
        neden: "Ortalama haksız yere düşer; bozuk not sayıya hiç katılmaz.",
      },
      {
        hata: "Geçerli notu olmayan öğrencide ZeroDivisionError almak",
        neden: "Boş listenin ortalaması alınmış.",
      },
    ],
    sinirlar: [
      "Hiç geçerli notu olmayan öğrenci",
      "0 ve 100 geçerlidir",
      "Eksi not",
      "Hiç öğrenci olmaması",
    ],
    cozum: kod(`
def gecerli_notlar(ad, parcalar):
    notlar = []
    for metin in parcalar:
        try:
            deger = float(metin)
            if not 0 <= deger <= 100:
                raise ValueError
            notlar.append(deger)
        except ValueError:
            print(f"Atlandı: {ad} ({metin})")
    return notlar


sonuclar = []
notsuz = []
for _ in range(int(input())):
    ad, *parcalar = input().split()
    notlar = gecerli_notlar(ad, parcalar)
    if notlar:
        sonuclar.append((ad, sum(notlar) / len(notlar)))
    else:
        notsuz.append(ad)

for ad, ortalama in sorted(sonuclar, key=lambda s: (-s[1], s[0])):
    print(f"{ad}: {ortalama:.1f}")
for ad in notsuz:
    print(f"{ad}: not yok")`),
    alternatif: {
      ad: "Çevirmeyi ayırıp None döndürmek",
      kod: kod(`
def cevir(metin):
    try:
        deger = float(metin)
    except ValueError:
        return None
    return deger if 0 <= deger <= 100 else None


defter = {}
for _ in range(int(input())):
    ad, *parcalar = input().split()
    defter[ad] = []
    for metin in parcalar:
        deger = cevir(metin)
        if deger is None:
            print(f"Atlandı: {ad} ({metin})")
        else:
            defter[ad].append(deger)

ortalamalar = {ad: sum(n) / len(n) for ad, n in defter.items() if n}
for ad in sorted(ortalamalar, key=lambda a: (-ortalamalar[a], a)):
    print(f"{ad}: {ortalamalar[ad]:.1f}")
for ad, n in defter.items():
    if not n:
        print(f"{ad}: not yok")`),
      fark: "Çevirme fonksiyonu ekrana yazmaz, bu yüzden tek başına denenir. None ile 0 karışmasın diye is None yazılır. Aynı ad iki kez gelirse sözlük ilk kaydı siler; ilk çözüm ikisini de tutar.",
    },
    oz: [
      "Yalnız beklediğim hata türünü yakalıyorum.",
      "Atlanan her notu kullanıcıya bildiriyorum.",
      "0 notunu bozuk not saymıyorum.",
    ],
    yanlis: ["0 <= deger <= 100", "0 < deger <= 100"],
  },
  {
    id: "python.uygulama.gunluk-kaydi",
    ad: "Sunucu günlüğünde hata avı",
    sure: "30–40 dakika",
    senaryo:
      "Okulun ödev sitesi bazı saatlerde açılmıyor. Elinde günlük kayıtları var: her satırda saat, düzey ve ileti. Hangi düzeyden kaç kayıt olduğunu ve hataların hangi saatte yoğunlaştığını bulacaksın.",
    hedefler: [
      "Düzenli yazılmış metinden parçaları çekmek",
      "Biçime uymayan satırı ayırmak",
      "Sayımı hazır araçla yapmak",
    ],
    dersler: [
      ["python.p03-sozlukler", "Sözlükler"],
      ["python.p05-metin-yontemleri", "Metni temizlemek ve bölmek"],
      ["python.p06-standart-kitaplik", "Standart kitaplık"],
      ["python.p11-duzenli-ifadeler", "Düzenli ifadeler"],
    ],
    ornekler: [
      {
        ad: "Bir sabah",
        giris:
          "6\n09:12 BILGI Giriş yapıldı\n09:40 HATA Dosya bulunamadı\n10:05 HATA Bağlantı koptu\n10:07 UYARI Disk dolmak üzere\n10:31 HATA Bağlantı koptu\nyeniden başlatıldı",
        cikis:
          "HATA: 3\nUYARI: 1\nBILGI: 1\nOkunamayan: 1\nEn yoğun saat: 10 (2 hata)",
      },
      {
        ad: "Hatasız gün",
        giris: "2\n08:00 BILGI Açıldı\n17:00 BILGI Kapandı",
        cikis: "HATA: 0\nUYARI: 0\nBILGI: 2\nOkunamayan: 0",
      },
    ],
    uclar: [
      ["0", "HATA: 0\nUYARI: 0\nBILGI: 0\nOkunamayan: 0"],
      [
        "3\n9:05 HATA kısa saat\n23:59 HATA son\n24:00 HATA yok böyle saat",
        "HATA: 1\nUYARI: 0\nBILGI: 0\nOkunamayan: 2\nEn yoğun saat: 23 (1 hata)",
      ],
      [
        "2\n11:00 HATA a\n10:00 HATA b",
        "HATA: 2\nUYARI: 0\nBILGI: 0\nOkunamayan: 0\nEn yoğun saat: 10 (1 hata)",
      ],
    ],
    adimlar: [
      {
        ad: "Satırı tanı",
        gorev:
          "Geçerli satır iki basamaklı saat (00–23), iki nokta, dakika (00–59), düzey ve ileti taşır.",
        ipuclari: [
          "([01]\\d|2[0-3]):[0-5]\\d saat ve dakikayı denetler.",
          "Düzey BILGI, UYARI ya da HATA olabilir.",
        ],
      },
      {
        ad: "Say",
        gorev:
          "Düzey sayılarını ve hataların saatlerini ayrı ayrı say. Biçime uymayanları da say.",
        ipuclari: ["Counter olmayan anahtarda 0'dan başlar."],
      },
      {
        ad: "Özetle",
        gorev:
          "Düzeyleri HATA, UYARI, BILGI sırasıyla yaz. Hata varsa en yoğun saati yaz; eşitlikte erken saati seç.",
        ipuclari: ["min ile (-sayı, saat) demetine göre seçim yapılabilir."],
      },
    ],
    baslangic: kod(`
import re
from collections import Counter

DESEN = re.compile(r"(\\d+):(\\d+) (\\w+)")
duzeyler = Counter()

for _ in range(int(input())):
    m = DESEN.match(input())
    if m:
        duzeyler[m[3]] += 1

print(duzeyler)`),
    hatalar: [
      {
        hata: "24:00 saatinin geçerli sayılması",
        neden:
          "\\d\\d her iki basamağı kabul eder; aralığı desen ya da ayrı bir koşul denetler.",
      },
      {
        hata: "None nesnesinde AttributeError almak",
        neden:
          "Eşleşme olmayınca match None döndürür; önce sonucun varlığına bakılır.",
      },
      {
        hata: "Eşitlikte son saatin seçilmesi",
        neden:
          "Seçim ölçütünde yalnız sayı var; saat ikinci ölçüt olarak eklenir.",
      },
    ],
    sinirlar: [
      "Hiç kayıt olmaması",
      "Tek basamaklı saat ve 24:00",
      "İki saatte eşit sayıda hata",
    ],
    cozum: kod(`
import re
from collections import Counter

DESEN = re.compile(r"([01]\\d|2[0-3]):[0-5]\\d (HATA|UYARI|BILGI) .+")

duzeyler = Counter()
saatler = Counter()
bozuk = 0
for _ in range(int(input())):
    m = DESEN.fullmatch(input())
    if not m:
        bozuk += 1
        continue
    saat, duzey = m.groups()
    duzeyler[duzey] += 1
    if duzey == "HATA":
        saatler[saat] += 1

for duzey in ("HATA", "UYARI", "BILGI"):
    print(f"{duzey}: {duzeyler[duzey]}")
print(f"Okunamayan: {bozuk}")
if saatler:
    saat = min(saatler, key=lambda s: (-saatler[s], s))
    print(f"En yoğun saat: {saat} ({saatler[saat]} hata)")`),
    alternatif: {
      ad: "Desen kullanmadan bölmek",
      kod: kod(`
def ayir(satir):
    parcalar = satir.split(" ", 2)
    if len(parcalar) < 3 or not parcalar[2]:
        return None
    zaman, duzey, _ = parcalar
    if len(zaman) != 5 or zaman[2] != ":" or duzey not in sayim:
        return None
    saat, dakika = zaman[:2], zaman[3:]
    if not (saat.isdecimal() and dakika.isdecimal()):
        return None
    if int(saat) > 23 or int(dakika) > 59:
        return None
    return saat, duzey


sayim = {"HATA": 0, "UYARI": 0, "BILGI": 0}
hatalar = {}
bozuk = 0
for _ in range(int(input())):
    kayit = ayir(input())
    if kayit is None:
        bozuk += 1
        continue
    saat, duzey = kayit
    sayim[duzey] += 1
    if duzey == "HATA":
        hatalar[saat] = hatalar.get(saat, 0) + 1

for duzey, n in sayim.items():
    print(f"{duzey}: {n}")
print(f"Okunamayan: {bozuk}")
if hatalar:
    en_cok = max(hatalar.values())
    saat = min(s for s, n in hatalar.items() if n == en_cok)
    print(f"En yoğun saat: {saat} ({en_cok} hata)")`),
      fark: "Kurallar tek tek yazılıdır, hangi satırın neden reddedildiğini izlemek kolaydır. Desen ise kuralı tek satırda toplar; biçim değişince yalnız o satır değişir.",
    },
    oz: [
      "Eşleşme yoksa sonucu kullanmıyorum.",
      "Desenim 24:00 saatini kabul etmiyor.",
      "Eşitlikte hangi saatin seçileceği belli.",
    ],
    yanlis: ["(-saatler[s], s)", "(saatler[s], s)"],
  },
  {
    id: "python.uygulama.kumbara",
    ad: "Kurallı bir kumbara",
    sure: "30–45 dakika",
    senaryo:
      "Sınıf gezisi için ortak kumbara tutuyorsunuz. Para yatırma ve çekme kayıtları gelecek. Eksi tutar yazılmamalı, kumbarada olmayan para çekilmemeli ve reddedilen her işlemin nedeni görünmeli.",
    hedefler: [
      "Bakiyeyi yalnız kuralları bilen sınıfın değiştirmesi",
      "Kurala uymayan işlemi kendi hata türünle bildirmek",
      "Hatayı işlemi isteyen yerde yakalamak",
    ],
    dersler: [
      ["python.p06-kendi-hatan", "Kendi hatanı bildir"],
      ["python.p08-sinif-ve-nesne", "Sınıf ve nesne"],
      ["python.p08-kapsulleme", "Kapsülleme"],
      ["python.p05-bicimli-yazma", "Biçimli yazma"],
    ],
    ornekler: [
      {
        ad: "Gezi parası",
        giris: "4\nyatir 250\ncek 100\ncek 200\nyatir -5",
        cikis:
          "Reddedildi: kumbarada 150 TL var\nReddedildi: tutar sıfırdan büyük olmalı\nBakiye: 150 TL",
      },
      {
        ad: "Tam boşaltma",
        giris: "2\nyatir 80\ncek 80",
        cikis: "Bakiye: 0 TL",
      },
    ],
    uclar: [
      ["0", "Bakiye: 0 TL"],
      ["2\ncek 1\nyatir 1", "Reddedildi: kumbarada 0 TL var\nBakiye: 1 TL"],
      [
        "2\nyatir 0\ncek 0",
        "Reddedildi: tutar sıfırdan büyük olmalı\nReddedildi: tutar sıfırdan büyük olmalı\nBakiye: 0 TL",
      ],
    ],
    adimlar: [
      {
        ad: "Sınıfı kur",
        gorev:
          "Kumbara boş başlar. Bakiyeyi dışarıdan değiştirilmemesi gereken bir alanda tut ve okunur bir özellik ver.",
        ipuclari: [
          'Alan adının başındaki alt çizgi "dışarıdan dokunma" demektir.',
          "@property bakiyeyi ayraçsız okutur.",
        ],
      },
      {
        ad: "Kuralları yaz",
        gorev:
          "Tutar sıfırdan büyük olmalı; çekilen tutar bakiyeyi aşmamalı. Aykırı işlemde KumbaraHatasi bildir.",
        ipuclari: [
          "class KumbaraHatasi(Exception): kendi türünü tanımlar.",
          "Bakiyeyi değiştirmeden önce bütün denetimleri bitir.",
        ],
      },
      {
        ad: "Kayıtları işle",
        gorev:
          'Reddedilen işlemde "Reddedildi: neden" yaz ve sürdür. En sonda bakiyeyi yaz.',
        ipuclari: [
          "try bloğunda yalnız işlemi çağır; except KumbaraHatasi as h ile nedeni al.",
        ],
      },
    ],
    baslangic: kod(`
class Kumbara:
    def __init__(self):
        self.bakiye = 0

    def yatir(self, tutar):
        self.bakiye += tutar

    def cek(self, tutar):
        self.bakiye -= tutar


k = Kumbara()
for _ in range(int(input())):
    islem, tutar = input().split()
    if islem == "yatir":
        k.yatir(int(tutar))
    else:
        k.cek(int(tutar))
print(f"Bakiye: {k.bakiye} TL")`),
    hatalar: [
      {
        hata: "Bakiyenin eksiye düşmesi",
        neden:
          "Denetim, çıkarma işleminden sonra yapılmış ya da hiç yapılmamış.",
      },
      {
        hata: "İlk hatada programın bitmesi",
        neden: "try, döngünün dışına yazılmış; hata bütün kayıtları keser.",
      },
      {
        hata: "k.bakiye = 1000 yazılabilmesi",
        neden:
          "Bakiye herkese açık bir alan. Yalnız okunan bir özellik bunu engeller.",
      },
    ],
    sinirlar: [
      "Hiç kayıt olmaması",
      "Boş kumbaradan çekme",
      "Sıfır tutar reddedilir",
    ],
    cozum: kod(`
class KumbaraHatasi(Exception):
    pass


class Kumbara:
    def __init__(self):
        self._bakiye = 0

    @property
    def bakiye(self):
        return self._bakiye

    def _denetle(self, tutar):
        if tutar <= 0:
            raise KumbaraHatasi("tutar sıfırdan büyük olmalı")

    def yatir(self, tutar):
        self._denetle(tutar)
        self._bakiye += tutar

    def cek(self, tutar):
        self._denetle(tutar)
        if tutar > self._bakiye:
            raise KumbaraHatasi(f"kumbarada {self._bakiye} TL var")
        self._bakiye -= tutar


k = Kumbara()
for _ in range(int(input())):
    islem, tutar = input().split()
    try:
        if islem == "yatir":
            k.yatir(int(tutar))
        else:
            k.cek(int(tutar))
    except KumbaraHatasi as h:
        print(f"Reddedildi: {h}")
print(f"Bakiye: {k.bakiye} TL")`),
    alternatif: {
      ad: "Hareketleri saklamak",
      kod: kod(`
class KumbaraHatasi(Exception):
    pass


class Kumbara:
    def __init__(self):
        self._hareketler = []

    @property
    def bakiye(self):
        return sum(self._hareketler)

    def ekle(self, fark):
        if fark == 0:
            raise KumbaraHatasi("tutar sıfırdan büyük olmalı")
        if self.bakiye + fark < 0:
            raise KumbaraHatasi(f"kumbarada {self.bakiye} TL var")
        self._hareketler.append(fark)


k = Kumbara()
for _ in range(int(input())):
    islem, metin = input().split()
    tutar = max(int(metin), 0)
    try:
        k.ekle(tutar if islem == "yatir" else -tutar)
    except KumbaraHatasi as h:
        print(f"Reddedildi: {h}")
print(f"Bakiye: {k.bakiye} TL")`),
      fark: "Bakiye saklanmaz, hareketlerden hesaplanır; geçmiş her zaman elindedir. Çok hareket olunca bakiye okumak yavaşlar.",
    },
    oz: [
      "Bakiyeyi yalnız sınıfın kendi yöntemleri değiştiriyor.",
      "Reddedilen işlem bakiyeyi değiştirmiyor.",
      "Yalnız kendi hata türümü yakalıyorum; öteki hatalar gizlenmiyor.",
    ],
    yanlis: ["if tutar > self._bakiye:", "if tutar >= self._bakiye:"],
  },
  ...IS_PYTHON,
];
