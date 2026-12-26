/** Meslek görevleri (0.9.8): Python ile veri, otomasyon ve destek işleri. Şirket, kişi ve veriler uydurmadır. */
import { kod, type Uygulama } from "./tip.ts";

export const IS_PYTHON: Uygulama[] = [
  {
    id: "python.uygulama.is-kayip-satis",
    ad: "Rapordaki kayıp satışlar",
    sure: "30–45 dakika",
    senaryo:
      "Şube satışlarını toplayan küçük bir programı devraldın. Program hata vermiyor ama toplamlar muhasebenin rakamlarından düşük çıkıyor. Büyük satışlar sessizce kayboluyor.",
    is: {
      rol: "Junior veri analisti",
      yer: "Yıldız Market · Raporlama ekibi",
      kimden: "Raporlama sorumlusu",
      ileti:
        "Kasım raporunda Kadıköy şubesi yanlış görünüyor. Kasa 1.250,50 liralık satışı yazmış, bizim raporda yok. Program hiç uyarı vermediği için fark etmemişiz. Tutarları düzgün okusun; okuyamadığı satır olursa da bana fiş numarasını söylesin.",
      kabul: [
        "Tutar Türkçe yazımla gelir: nokta binlik ayırır, virgül kuruşu ayırır (1.250,50).",
        "Şubeler dosyada ilk görüldükleri sırayla, toplamları iki basamakla yazılır.",
        "Tutarı okunamayan satır toplama girmez; fiş numarası en sonda bildirilir.",
        "Okunamayan satır yoksa bu da açıkça yazılır.",
      ],
      teslim:
        "1.250,50 gibi tutarlar sayıya çevrilemiyor, program da hatayı yutup satırı atlıyordu. Önce binlik noktalar kaldırılıyor, sonra virgül noktaya çevriliyor. Okunamayan satırlar artık raporun sonunda fiş numarasıyla görünüyor. Eski aylardaki raporların da yeniden alınması gerekir.",
    },
    hedefler: [
      "Sessizce yutulan hatanın veri kaybettirdiğini görmek",
      "Türkçe yazılmış sayıyı güvenle dönüştürmek",
      "Okunamayan kaydı saklamayıp bildirmek",
    ],
    dersler: [
      ["python.p04-hata-yakalama", "Hata yakalama"],
      ["python.p03-sozlukler", "Sözlükler"],
      ["python.p05-metin-yontemleri", "Metin yöntemleri"],
      ["python.p05-bicimli-yazma", "Biçimli yazma"],
    ],
    ornekler: [
      {
        ad: "Üç şube, bir bozuk satır",
        giris:
          "F1;Kadıköy;1.250,50\nF2;Beşiktaş;300\nF3;Kadıköy;iade\nF4;Kadıköy;49,50\nson",
        cikis:
          "Kadıköy: 1300.00 TL\nBeşiktaş: 300.00 TL\nOkunamayan: 1 satır (F3)",
      },
      {
        ad: "Sorunsuz gün",
        giris: "F1;Moda;12,25\nson",
        cikis: "Moda: 12.25 TL\nOkunamayan satır yok",
      },
    ],
    uclar: [
      ["son", "Okunamayan satır yok"],
      [
        "A1;Moda;1.000.000,01\nA2;Moda;0,99\nson",
        "Moda: 1000001.00 TL\nOkunamayan satır yok",
      ],
      ["A1;Moda;\nA2;Moda;x\nson", "Okunamayan: 2 satır (A1, A2)"],
    ],
    adimlar: [
      {
        ad: "Kaybı gör",
        gorev:
          "Verilen programı ilk örnekle çalıştır. Hangi fişin kaybolduğunu ve neden uyarı çıkmadığını bul.",
        ipuclari: [
          "except: pass yazılı yere bak. Hata oluşuyor ama kimse duymuyor.",
          "float('1.250.50') geçerli bir sayı değildir; iki nokta vardır.",
        ],
      },
      {
        ad: "Tutarı çevir",
        gorev: "1.250,50 yazısını 1250.50 sayısına çevir.",
        ipuclari: [
          "Sıra önemlidir: önce noktaları sil, sonra virgülü noktaya çevir.",
          "replace yeni bir metin döndürür; sonucu saklamalısın.",
        ],
      },
      {
        ad: "Okunamayanı bildir",
        gorev:
          "Çevrilemeyen satırın fiş numarasını listede topla ve raporun sonuna yaz.",
        ipuclari: [
          "Yalnız ValueError yakala. Her hatayı yakalamak başka kusurları gizler.",
          '", ".join(liste) numaraları virgülle birleştirir.',
        ],
      },
    ],
    baslangic: kod(`
toplamlar = {}

while True:
    satir = input()
    if satir == "son":
        break
    fis, sube, tutar = satir.split(";")
    try:
        toplamlar[sube] = toplamlar.get(sube, 0) + float(tutar.replace(",", "."))
    except:
        pass

for sube, toplam in toplamlar.items():
    print(f"{sube}: {toplam:.2f} TL")`),
    hatalar: [
      {
        hata: "Bozuk tutarı sıfır saymak",
        neden:
          "Toplam değişmez ama raporu okuyan kişi bir satışın eksik olduğunu bilemez. Okunamayan kayıt ayrıca bildirilmelidir.",
      },
      {
        hata: "Önce virgülü çevirip sonra noktaları silmek",
        neden:
          "1.250,50 önce 1.250.50 olur, noktalar silinince 125050 kalır. Tutar yüz katına çıkar ve hata da vermez.",
      },
      {
        hata: "except bölümünü tümüyle kaldırmak",
        neden:
          "Tek bozuk satır bütün raporu durdurur. İstenen, bozuk satırı ayırıp ötekilerle sürmektir.",
      },
    ],
    sinirlar: ["Hiç satış yok", "Bir milyonu geçen tutar", "Boş tutar"],
    yanlis: ['.replace(".", "")', ""],
    cozum: kod(`
def tutar_oku(metin):
    return float(metin.replace(".", "").replace(",", "."))

toplamlar = {}
okunamayan = []

while True:
    satir = input()
    if satir == "son":
        break
    fis, sube, tutar = satir.split(";")
    try:
        deger = tutar_oku(tutar)
    except ValueError:
        okunamayan.append(fis)
        continue
    toplamlar[sube] = toplamlar.get(sube, 0) + deger

for sube, toplam in toplamlar.items():
    print(f"{sube}: {toplam:.2f} TL")
if okunamayan:
    print(f"Okunamayan: {len(okunamayan)} satır ({', '.join(okunamayan)})")
else:
    print("Okunamayan satır yok")`),
    alternatif: {
      ad: "Kuruş olarak toplamak",
      kod: kod(`
def kurus_oku(metin):
    lira, _, kurus = metin.partition(",")
    return int(lira.replace(".", "")) * 100 + int(kurus.ljust(2, "0") or 0)

toplamlar = {}
okunamayan = []

for satir in iter(input, "son"):
    fis, sube, tutar = satir.split(";")
    try:
        kurus = kurus_oku(tutar)
    except ValueError:
        okunamayan.append(fis)
    else:
        toplamlar[sube] = toplamlar.get(sube, 0) + kurus

for sube, kurus in toplamlar.items():
    print(f"{sube}: {kurus // 100}.{kurus % 100:02d} TL")
if okunamayan:
    print(f"Okunamayan: {len(okunamayan)} satır ({', '.join(okunamayan)})")
else:
    print("Okunamayan satır yok")`),
      fark: "Para tam sayı kuruş olarak tutulur; binlerce satır toplanırken ondalıklı sayının küçük yuvarlama farkları birikmez.",
    },
    oz: [
      "Hata iletisi olmaması programın doğru çalıştığını göstermez.",
      "except: pass kaybın üstünü örter; en azından neyin atlandığı bildirilmelidir.",
      "Dışarıdan gelen sayının yazım biçimini bilmeden dönüştürme.",
    ],
  },
  {
    id: "python.uygulama.is-tekrar-kayit",
    ad: "İki kez giden bülten",
    sure: "25–40 dakika",
    senaryo:
      "Bir kitabevinin bülten listesinde aynı kişi birkaç kez var; kimi büyük harfle, kimi boşlukla yazılmış. Bazı müşteriler aynı iletiyi üç kez almış. Listeyi temizleyen bir program yazacaksın.",
    is: {
      rol: "Otomasyon geliştiricisi",
      yer: "Sayfa Kitabevi · Müşteri ilişkileri",
      kimden: "Bülten sorumlusu",
      ileti:
        "Listede aynı adres birkaç kez geçiyor, insanlar haklı olarak kızıyor. Adresi aynı olanları tek kayda indirir misin? Kişi adını sonradan düzeltmiş olabilir; o yüzden en son yazılan ad kalsın. Sıra bozulmasın, listeyi gözle de denetliyorum.",
      kabul: [
        "Büyük-küçük harf ve baştaki, sondaki boşluklar adresi farklı yapmaz.",
        "Aynı adres yinelenirse en son yazılan ad geçerlidir.",
        "Kayıt, adresin ilk görüldüğü sırada kalır.",
        "@ içermeyen adres listeye alınmaz ve ayrıca sayılır.",
      ],
      teslim:
        "Adresler küçük harfe çevrilip boşlukları kırpılarak karşılaştırılıyor. Yinelenen kayıtlarda son ad kalıyor, sıra değişmiyor. @ içermeyen adresler çıkarıldı ve sayısı raporda yazıyor. Program adresin gerçekten çalıştığını bilmez; bunun için doğrulama iletisi gerekir.",
    },
    hedefler: [
      "Karşılaştırmadan önce veriyi tek biçime getirmek",
      "Sözlükle son kaydı tutup ilk sırayı korumak",
      "Silinen kaydı saymak ve bildirmek",
    ],
    dersler: [
      ["python.p03-sozlukler", "Sözlükler"],
      ["python.p05-metin-yontemleri", "Metin yöntemleri"],
      ["python.p02-while", "while döngüsü"],
    ],
    ornekler: [
      {
        ad: "Üç yazım, tek kişi",
        giris:
          "Ada; ada@ornek.com\nBora;bora@ornek.com\nAda Kaya;ADA@ornek.com \nCan;can-ornek.com\nson",
        cikis:
          "Ada Kaya <ada@ornek.com>\nBora <bora@ornek.com>\nTekrar: 1, geçersiz: 1",
      },
      {
        ad: "Temiz liste",
        giris: "Ece;ece@ornek.com\nson",
        cikis: "Ece <ece@ornek.com>\nTekrar: 0, geçersiz: 0",
      },
    ],
    uclar: [
      ["son", "Tekrar: 0, geçersiz: 0"],
      ["A;x@y\nB;X@Y\nC; x@Y \nson", "C <x@y>\nTekrar: 2, geçersiz: 0"],
      ["A;\nB;yok\nson", "Tekrar: 0, geçersiz: 2"],
    ],
    adimlar: [
      {
        ad: "Adresi tek biçime getir",
        gorev: "Boşlukları kırp, harfleri küçült, sonra karşılaştır.",
        ipuclari: [
          "strip baştaki ve sondaki boşlukları, lower büyük harfleri giderir.",
        ],
      },
      {
        ad: "Son adı, ilk sırayı tut",
        gorev:
          "Adresi anahtar, adı değer yap. Anahtar varken yeni değer yazmanın sırayı bozup bozmadığını dene.",
        ipuclari: [
          "Sözlükte var olan anahtara yeni değer yazmak onun sırasını değiştirmez.",
        ],
      },
      {
        ad: "Çıkarılanları say",
        gorev: "Yinelenen ve geçersiz satırların sayısını ayrı ayrı bildir.",
        ipuclari: [
          "Sözlüğe yazmadan önce anahtarın orada olup olmadığına bak.",
        ],
      },
    ],
    baslangic: kod(`
kisiler = {}

while True:
    satir = input()
    if satir == "son":
        break
    ad, adres = satir.split(";")
    kisiler[adres] = ad

for adres, ad in kisiler.items():
    print(f"{ad} <{adres}>")`),
    hatalar: [
      {
        hata: "Adresi olduğu gibi anahtar yapmak",
        neden:
          "ADA@ornek.com ile ada@ornek.com iki ayrı metindir; sözlük onları iki kişi sayar.",
      },
      {
        hata: "Listeyi set ile temizlemek",
        neden:
          "Küme sırayı korumaz ve ad ile adresi ayırt etmez. Aynı adresin iki farklı adı iki kayıt olarak kalır.",
      },
      {
        hata: "Eski kaydı silip yenisini eklemek",
        neden:
          "Silinip yeniden eklenen anahtar sona geçer; kayıt ilk görüldüğü yerde kalmaz.",
      },
    ],
    sinirlar: ["Boş liste", "Hepsi aynı adres", "Hepsi geçersiz"],
    yanlis: [".strip().lower()", ".strip()"],
    cozum: kod(`
kisiler = {}
tekrar = 0
gecersiz = 0

while True:
    satir = input()
    if satir == "son":
        break
    ad, adres = satir.split(";")
    adres = adres.strip().lower()
    if "@" not in adres:
        gecersiz += 1
        continue
    if adres in kisiler:
        tekrar += 1
    kisiler[adres] = ad

for adres, ad in kisiler.items():
    print(f"{ad} <{adres}>")
print(f"Tekrar: {tekrar}, geçersiz: {gecersiz}")`),
    alternatif: {
      ad: "Önce oku, sonra say",
      kod: kod(`
satirlar = list(iter(input, "son"))
kayitlar = [s.split(";") for s in satirlar]
gecerli = [(a.strip().lower(), ad) for ad, a in kayitlar if "@" in a]
kisiler = dict(gecerli)

for adres, ad in kisiler.items():
    print(f"{ad} <{adres}>")
print(f"Tekrar: {len(gecerli) - len(kisiler)}, geçersiz: {len(kayitlar) - len(gecerli)}")`),
      fark: "Sayılar döngü içinde değil, listelerin uzunluk farkından bulunur. Daha kısadır ama bütün satırları bellekte tutar.",
    },
    oz: [
      "Karşılaştırılacak veri önce tek biçime getirilir.",
      "Sözlükte anahtarın yeri ilk eklenişte belirlenir, değeri sonra değişebilir.",
      "Kayıt silen program ne sildiğini söylemelidir.",
    ],
  },
  {
    id: "python.uygulama.is-destek-raporu",
    ad: "Günlük destek raporu",
    sure: "35–50 dakika",
    senaryo:
      "Teknik destek masasında her talebin açılış ve kapanış saati bir deftere yazılıyor. Gün sonunda ortalama süreyi ve hâlâ açık olan talepleri elle hesaplamak yarım saat sürüyor. Bunu programa devredeceksin.",
    is: {
      rol: "Teknik destek personeli",
      yer: "Mavi Kampüs · Bilgi işlem",
      kimden: "Destek masası sorumlusu",
      ileti:
        "Her akşam defterden talepleri topluyorum. Kaçı kapandı, ortalama kaç dakika sürdü, hangileri 60 dakikayı geçti ve hangileri açık kaldı, bunları görmek istiyorum. Saatler 09:15 biçiminde yazılıyor.",
      kabul: [
        "Her satır saat, işlem (ac ya da kapat) ve talep numarasıdır.",
        "Süre dakika olarak hesaplanır; ortalama en yakın tam sayıya değil, bir basamağa yazılır.",
        "60 dakikayı geçen talepler kapanış sırasıyla yazılır; tam 60 dakika geçmiş sayılmaz.",
        "Kapanmamış talepler açılış sırasıyla yazılır.",
      ],
      teslim:
        "Program defteri okuyup kapanan talep sayısını, ortalama süreyi, 60 dakikayı geçenleri ve açık kalanları yazıyor. Aynı gün içindeki saatler varsayıldı; gece yarısını geçen talep için tarih de yazılmalı.",
    },
    hedefler: [
      "Saat yazısını dakikaya çevirmek",
      "Açılışı kapanışla sözlük üzerinden eşlemek",
      "Hiç kapanan talep yokken ortalama almamak",
    ],
    dersler: [
      ["python.p04-def-ve-return", "def ve return"],
      ["python.p03-sozlukler", "Sözlükler"],
      ["python.p03-listeler", "Listeler"],
      ["python.p05-bicimli-yazma", "Biçimli yazma"],
    ],
    ornekler: [
      {
        ad: "Bir iş günü",
        giris:
          "09:15 ac T1\n09:40 ac T2\n10:05 kapat T1\n11:00 kapat T2\n11:30 ac T3\nson",
        cikis:
          "Kapanan: 2\nOrtalama: 65.0 dakika\n60 dakikayı geçen: T2\nAçık: T3",
      },
      {
        ad: "Sakin gün",
        giris: "son",
        cikis: "Kapanan: 0\n60 dakikayı geçen: yok\nAçık: yok",
      },
    ],
    uclar: [
      [
        "08:00 ac A\n09:00 kapat A\nson",
        "Kapanan: 1\nOrtalama: 60.0 dakika\n60 dakikayı geçen: yok\nAçık: yok",
      ],
      [
        "08:00 ac A\n08:01 ac B\n08:02 ac C\n08:03 kapat B\nson",
        "Kapanan: 1\nOrtalama: 2.0 dakika\n60 dakikayı geçen: yok\nAçık: A, C",
      ],
      [
        "08:00 ac A\n08:00 ac B\n10:00 kapat B\n10:01 kapat A\nson",
        "Kapanan: 2\nOrtalama: 120.5 dakika\n60 dakikayı geçen: B, A\nAçık: yok",
      ],
    ],
    adimlar: [
      {
        ad: "Saati dakikaya çevir",
        gorev: "09:15 yazısını gece yarısından beri geçen dakikaya çevir.",
        ipuclari: ["9 × 60 + 15 = 555. İki parçayı int ile sayıya çevir."],
      },
      {
        ad: "Açılışı sakla",
        gorev:
          "Açılış dakikasını talep numarasıyla sözlükte tut; kapanışta oradan al.",
        ipuclari: [
          "pop hem değeri verir hem kaydı siler. Sonda sözlükte kalanlar açık taleplerdir.",
        ],
      },
      {
        ad: "Raporu yaz",
        gorev:
          "Ortalamayı yalnız kapanan talep varsa yaz; boş listelerde yok de.",
        ipuclari: [
          "Boş liste ile sum(l) / len(l) sıfıra bölme hatası verir.",
          '", ".join(liste) or "yok" boş metinde ikinci değeri verir.',
        ],
      },
    ],
    baslangic: kod(`
acik = {}
sureler = []

while True:
    satir = input()
    if satir == "son":
        break
    saat, islem, no = satir.split()
    # Saati dakikaya çevir, açılışı sakla, kapanışta süreyi bul.

print(f"Kapanan: {len(sureler)}")`),
    hatalar: [
      {
        hata: "Boş listeden ortalama almak",
        neden:
          "Hiç kapanan talep yoksa len(sureler) sıfırdır ve bölme ZeroDivisionError verir.",
      },
      {
        hata: "Saatleri ondalıklı sayı gibi çıkarmak",
        neden:
          "10.05 − 9.15 = 0.90 eder; oysa arada 50 dakika vardır. Bir saat 100 değil 60 dakikadır.",
      },
      {
        hata: "60 dakika için >= yazmak",
        neden:
          "Talepte “geçen” deniyor. Tam 60 dakika süren iş sınırı aşmamıştır.",
      },
    ],
    sinirlar: [
      "Hiç kayıt yok",
      "Tam 60 dakika",
      "Açılış sırasından farklı kapanış",
    ],
    yanlis: ["sure > 60", "sure >= 60"],
    cozum: kod(`
def dakika(saat):
    s, d = saat.split(":")
    return int(s) * 60 + int(d)

acik = {}
sureler = []
uzun = []

while True:
    satir = input()
    if satir == "son":
        break
    saat, islem, no = satir.split()
    if islem == "ac":
        acik[no] = dakika(saat)
    else:
        sure = dakika(saat) - acik.pop(no)
        sureler.append(sure)
        if sure > 60:
            uzun.append(no)

print(f"Kapanan: {len(sureler)}")
if sureler:
    print(f"Ortalama: {sum(sureler) / len(sureler):.1f} dakika")
print("60 dakikayı geçen:", ", ".join(uzun) or "yok")
print("Açık:", ", ".join(acik) or "yok")`),
    alternatif: {
      ad: "datetime ile",
      kod: kod(`
from datetime import datetime

acik = {}
kapanan = []

for satir in iter(input, "son"):
    saat, islem, no = satir.split()
    an = datetime.strptime(saat, "%H:%M")
    if islem == "ac":
        acik[no] = an
    else:
        fark = an - acik.pop(no)
        kapanan.append((no, fark.total_seconds() / 60))

print(f"Kapanan: {len(kapanan)}")
if kapanan:
    print(f"Ortalama: {sum(s for _, s in kapanan) / len(kapanan):.1f} dakika")
print("60 dakikayı geçen:", ", ".join(n for n, s in kapanan if s > 60) or "yok")
print("Açık:", ", ".join(acik) or "yok")`),
      fark: "Saat hesabını standart kitaplık yapar ve 25:70 gibi geçersiz bir saati hata olarak bildirir. Tarih eklenince de aynı yol çalışır.",
    },
    oz: [
      "Birbirini tamamlayan iki kayıt, ortak numarayla sözlükte eşlenir.",
      "Ortalama almadan önce listenin boş olup olmadığına bakılır.",
      "Sınırın hangi yana ait olduğu iş talebindeki sözcükten okunur.",
    ],
  },
];
