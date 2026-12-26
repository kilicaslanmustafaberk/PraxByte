/** P02 Karar ve döngü: if, while, for ve range. */
import {
  belge,
  bolum,
  ders,
  dersler,
  egitmen,
  int,
  kitaplik,
  pick,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("p02-if-elif-else", {
    neden:
      "Program her durumda aynı işi yapmaz: stok bitince satışı kapatır, yaş küçükse uyarır. if, bu ayrımı kurar.",
    nerede: "Giriş denetimi, indirim kuralı, not harfi, oyun kuralları.",
    hedefler: [
      "if, elif ve else ile sıralı karar yazar.",
      "Girintinin bloğu nasıl kurduğunu açıklar.",
      "and, or ve not ile koşul birleştirir.",
    ],
    on: ["p01-girdi-ve-donusum"],
    sure: 30,
    zorluk: 1,
    giris: [
      bolum(
        "Koşul ve girinti",
        "Koşul satırı iki noktayla biter. Altındaki girintili satırlar koşula bağlıdır; girintinin bittiği yerde blok da biter. Alışılmış girinti dört boşluktur.",
        `
        tutar = 180
        if tutar >= 200:
            print("Kargo bedava")
        else:
            print("Kargo 40 lira")
            tutar = tutar + 40
        print("Ödenecek:", tutar)
        `,
        `
        Kargo 40 lira
        Ödenecek: 220
        `,
      ),
      bolum(
        "Sıralı koşullar",
        "elif, “değilse şuna bak” demektir. Koşullar yukarıdan aşağıya denenir ve ilk doğru olanda durulur. Hiçbiri tutmazsa else çalışır.",
        `
        puan = 85
        if puan >= 90:
            harf = "A"
        elif puan >= 75:
            harf = "B"
        elif puan >= 50:
            harf = "C"
        else:
            harf = "F"
        print(harf)
        `,
        "B",
      ),
    ],
    ayrinti: [
      bolum(
        "Girinti yanlış olursa",
        "C++ ve JavaScript'te girinti yalnız görünüştür; Python'da kuralın kendisidir. Blok içindeki satırlar aynı hizada başlamalıdır. Sekme ile boşluğu karıştırmak da hataya yol açar.",
        `
        stok = 0
        if stok == 0:
        print("Tükendi")
        `,
        "",
        {
          hata: "IndentationError: expected an indented block after 'if' statement on line 2",
        },
      ),
      bolum(
        "Koşulları birleştirmek",
        "and iki koşulun da, or en az birinin doğru olmasını ister; not tersine çevirir. Python'da aralık denetimi matematikteki gibi yazılabilir.",
        `
        yas = 16
        uye = True
        print(yas >= 13 and uye)
        print(yas < 7 or yas > 65)
        print(not uye)
        print(13 <= yas <= 19)
        `,
        `
        True
        False
        False
        True
        `,
      ),
      bolum(
        "Boş değerler yanlış sayılır",
        "if ad: yazımı “ad boş değilse” demektir. Boş metin, sıfır, boş liste ve None yanlış sayılır. Sıfırın geçerli bir değer olduğu yerde bu kısa yazımı kullanma; açıkça karşılaştır.",
        `
        ad = ""
        if ad:
            print("Merhaba", ad)
        else:
            print("Adını yazmadın")
        `,
        "Adını yazmadın",
      ),
    ],
    terimler: [
      [
        "koşul",
        "condition",
        "Doğru (True) ya da yanlış (False) sonuç veren ifade.",
      ],
      ["blok", "block", "Aynı girintideki, birlikte çalışan satırlar."],
      [
        "girinti",
        "indentation",
        "Satır başındaki boşluk; Python'da bloğu belirler.",
      ],
    ],
    hatalar: [
      [
        "İki noktayı unutmak",
        "Python bloğun başladığını anlayamaz ve SyntaxError verir.",
        "if, elif ve else satırlarını iki noktayla bitir.",
      ],
      [
        "Geniş koşulu başa yazmak",
        "puan >= 50 önce denenirse 95 alan da C görür.",
        "En dar koşulu başa yaz.",
      ],
      [
        "if gun == 'cmt' or 'paz' yazmak",
        "“paz” dolu bir metin olduğu için koşul hep doğru olur.",
        "gun == 'cmt' or gun == 'paz' ya da gun in ('cmt', 'paz') yaz.",
      ],
    ],
    gercek: [
      "Sinema bilet programı yaşa ve güne göre fiyat seçer: önce çocuk, sonra öğrenci, en son tam bilet denenir.",
      "Akıllı termostat sıcaklık aralığa girince ısıtmayı kapatır.",
    ],
    kavram: [
      {
        s: "Python bir if bloğunun bittiğini nasıl anlar?",
        d: "Girinti azaldığında",
        y: {
          "end yazıldığında": "Python'da bloğu kapatan bir sözcük yoktur.",
          "Süslü ayraç kapandığında": "Bloklar süslü ayraçla kurulmaz.",
        },
        n: "Girintisi geri çekilen ilk satır bloğun dışındadır.",
        i: "İlk örneğin son satırına bak.",
      },
      {
        s: "Bir if / elif / else zincirinde en çok kaç blok çalışır?",
        d: "Bir",
        y: {
          "Doğru olan koşul sayısı kadar":
            "İlk doğru koşuldan sonra ötekilere bakılmaz.",
          Hepsi: "Bloklar birbirinin seçeneğidir.",
        },
        n: "Zincir ilk doğru koşulda biter.",
        i: "85 puan için kaç harf seçildi?",
      },
      {
        s: "Hangisi yas değerinin 13 ile 19 arasında olduğunu denetler?",
        d: "13 <= yas <= 19",
        y: {
          "yas >= 13 or yas <= 19":
            "Her sayı bu koşullardan en az birini sağlar.",
          "13 <= yas or 19": "19 sıfır olmadığı için koşul hep doğru sayılır.",
        },
        n: "Zincir yazım iki karşılaştırmayı and ile birleştirir.",
        i: "İki sınırın da sağlanması gerekir.",
      },
    ],
    cikti: [
      (r) => {
        const p = int(r, 20, 100);
        return {
          k: `
          puan = ${p}
          if puan >= 85:
              print("Pekiyi")
          elif puan >= 50:
              print("Geçti")
          else:
              print("Kaldı")
          print("Bitti")
          `,
          c: `${p >= 85 ? "Pekiyi" : p >= 50 ? "Geçti" : "Kaldı"}\nBitti`,
          n: "Zincirden tek satır, ardından zincirin dışındaki satır çalışır.",
          i: "Yukarıdan başla, ilk doğru koşulda dur.",
          t:
            p >= 85
              ? [
                  [
                    "Pekiyi\nGeçti\nBitti",
                    "İlk doğru koşuldan sonra ötekiler denenmez.",
                  ],
                ]
              : [],
        };
      },
      (r) => {
        const s = int(r, 0, 3);
        return {
          k: `
          stok = ${s}
          if stok == 0:
              print("Tükendi")
              print("Satışı kapat")
          print("Sayfa hazır")
          `,
          c: s ? "Sayfa hazır" : "Tükendi\nSatışı kapat\nSayfa hazır",
          n: "Girintili iki satır koşula bağlıdır, sonuncusu değildir.",
          i: "Hangi satırlar girintili?",
          t: s
            ? [
                [
                  "Satışı kapat\nSayfa hazır",
                  "İkinci print de girintili; koşula bağlı.",
                ],
              ]
            : [["Sayfa hazır", "stok sıfır; blok çalışır."]],
        };
      },
      (r) => {
        const y = int(r, 5, 70);
        const o = pick(r, [true, false]);
        return {
          k: `
          yas = ${y}
          ogrenci = ${o ? "True" : "False"}
          if yas < 12 or ogrenci:
              print("İndirimli")
          else:
              print("Tam")
          `,
          c: y < 12 || o ? "İndirimli" : "Tam",
          n: "or için koşullardan birinin doğru olması yeter.",
          i: "İki koşulu ayrı ayrı değerlendir.",
        };
      },
    ],
    bosluk: [
      {
        s: "Üç yollu kararı tamamla.",
        k: `
        derece = 5
        if derece > 25:
            print("Sıcak")
        ___ derece > 10:
            print("Ilık")
        ___:
            print("Soğuk")
        `,
        a: [["elif"], ["else"]],
        c: "Soğuk",
        n: "Ara koşul elif, kalan her durum else ile yazılır.",
        i: "İkinci yolun koşulu var, üçüncünün yok.",
        t: [[0, ["else if"], "Python'da else if yerine elif yazılır."]],
      },
      (r) => {
        const y = int(r, 19, 60);
        return {
          s: "18 yaşını dolduranlar girebilsin (18 dahil).",
          k: `
          for yas in (17, 18, ${y}):
              print(yas ___ 18)
          `,
          a: [[">="]],
          c: "False\nTrue\nTrue",
          n: "18 dahil olduğu için büyük ya da eşit işleci gerekir.",
          i: "Sınır değerin kendisi de kabul edilmeli.",
          t: [[0, [">"], "Tam 18 yaşındaki dışarıda kalır."]],
        };
      },
      {
        s: "Her iki koşul da sağlanmalı.",
        k: `
        kullanici = "ada"
        parola = "gizli"
        if len(kullanici) > 2 ___ len(parola) >= 8:
            print("Kayıt tamam")
        else:
            print("Parola kısa")
        `,
        a: [["and"]],
        c: "Parola kısa",
        n: "and iki koşulun da doğru olmasını ister.",
        i: "“Ve” bağlacı.",
        t: [
          [0, ["or"], "or, koşullardan yalnız biri doğruyken de geçirir."],
          [0, ["&&"], "Python'da && yoktur; and yazılır."],
        ],
      },
    ],
    kaynaklar: [
      egitmen("controlflow.html#if-statements", "if deyimi"),
      kitaplik("stdtypes.html#boolean-operations-and-or-not", "and, or, not"),
    ],
  }),

  ders("p02-while", {
    neden:
      "Kaç kez tekrarlanacağı önceden bilinmeyen işler vardır: doğru parola yazılana kadar sormak, bakiye bitene kadar harcamak.",
    nerede: "Menü döngüleri, yeniden deneme, oyun turu, bekleme.",
    hedefler: [
      "while döngüsünü üç parçasıyla kurar: başlangıç, koşul, ilerleme.",
      "break ve continue kullanır.",
    ],
    on: ["p02-if-elif-else"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Koşul doğru oldukça",
        "while, her turdan önce koşula bakar. Koşul yanlış olunca döngü biter. Döngünün içinde koşulu değiştiren bir satır olmalıdır. Adım adım ilerletip kalan değerinin değişimini izle.",
        `
        kalan = 3
        while kalan > 0:
            print("Kalan:", kalan)
            kalan -= 1
        print("Süre doldu")
        `,
        `
        Kalan: 3
        Kalan: 2
        Kalan: 1
        Süre doldu
        `,
      ),
      bolum(
        "Doğru yanıt gelene kadar sormak",
        "while True sonsuz tekrar demektir; break döngüden hemen çıkar. Kaç deneme olacağını bilmediğin girişlerde bu kalıp sık kullanılır.",
        `
        while True:
            parola = input("Parola: ")
            if parola == "acil":
                break
            print("Yanlış, yeniden dene")
        print("Hoş geldin")
        `,
        `
        Parola: kapı
        Yanlış, yeniden dene
        Parola: acil
        Hoş geldin
        `,
        { input: ["kapı", "acil"] },
      ),
    ],
    ayrinti: [
      bolum(
        "Toplayıcı kalıbı",
        "Sonucu biriktiren değişken döngüden önce başlatılır, her turda güncellenir ve döngüden sonra kullanılır.",
        `
        bakiye = 100
        ay = 0
        while bakiye < 200:
            bakiye = bakiye + 40
            ay += 1
        print(ay, bakiye)
        `,
        "3 220",
      ),
      bolum(
        "continue: bu turu atla",
        "continue, turun geri kalanını atlayıp koşula döner. Sayacı continue'dan önce ilerletmezsen aynı turda takılırsın.",
        `
        n = 0
        while n < 5:
            n += 1
            if n % 2 == 0:
                continue
            print(n)
        `,
        `
        1
        3
        5
        `,
      ),
      bolum(
        "Bitmeyen döngü",
        "Koşulu değiştiren satır unutulursa program durmaz. Terminalde Ctrl+C ile durdurursun. Aşağıdaki kodu çalıştırma; yalnız eksik satırı bul: kalan -= 1 satırı yok.",
        undefined,
        undefined,
        {
          table: {
            head: ["Parça", "Doğru", "Eksik"],
            rows: [
              ["Başlangıç", "kalan = 3", "kalan = 3"],
              ["Koşul", "while kalan > 0:", "while kalan > 0:"],
              ["İlerleme", "kalan -= 1", "(yok: hep 3 kalır)"],
            ],
          },
        },
      ),
    ],
    terimler: [
      ["döngü", "loop", "Aynı satırları yeniden çalıştıran yapı."],
      ["tur", "iteration", "Döngünün bir kez çalışması."],
      ["sonsuz döngü", "infinite loop", "Koşulu hiç yanlış olmayan döngü."],
    ],
    hatalar: [
      [
        "Koşulu değiştirmeyi unutmak",
        "Döngü hiç bitmez.",
        "Döngü içinde koşuldaki değişkeni güncelle.",
      ],
      [
        "Toplamı döngünün içinde sıfırlamak",
        "Her turda baştan başlar; yalnız son tur kalır.",
        "Başlangıç değerini döngüden önce ver.",
      ],
    ],
    gercek: [
      "ATM, doğru şifre girilene ya da üç hak bitene kadar yeniden sorar.",
      "İndirme programı bağlantı koparsa birkaç saniye bekleyip yeniden dener.",
    ],
    kavram: [
      {
        s: "while koşulu ne zaman denetlenir?",
        d: "Her turun başında",
        y: {
          "Yalnız ilk turda": "Öyle olsaydı döngü hiç bitmezdi.",
          "Her satırdan sonra":
            "Koşul turun ortasında yanlış olsa da tur tamamlanır.",
        },
        n: "Koşul turdan önce sınanır; tur ortasında değişmesi o turu kesmez.",
        i: "Adım adım izlerken işaret ne zaman while satırına dönüyor?",
      },
      {
        s: "break ne yapar?",
        d: "Döngüden hemen çıkar",
        y: {
          "Yalnız bu turu atlar": "Bunu continue yapar.",
          "Programı kapatır": "Döngüden sonraki satırlar çalışır.",
        },
        n: "break sonrası döngünün altındaki ilk satırdan sürer.",
        i: "Parola örneğinde doğru parola yazılınca ne oldu?",
      },
      {
        s: "Koşul en baştan yanlışsa döngü kaç kez çalışır?",
        d: "Hiç",
        y: {
          "Bir kez": "Koşul ilk turdan önce de denetlenir.",
          Sonsuz: "Yanlış koşul döngüyü başlatmaz.",
        },
        n: "while sıfır kez de çalışabilir.",
        i: "Denetim turdan önce mi, sonra mı?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 4), int(r, 6, 9)];
        const l: number[] = [];
        for (let i = a; i < b; i += 2) l.push(i);
        return {
          k: `
          i = ${a}
          while i < ${b}:
              print(i)
              i += 2
          `,
          c: l.join("\n"),
          n: "Her turda i ikişer artar; sınıra ulaşınca döngü biter.",
          i: "Her tur için i değerini yaz.",
          t: [
            [
              [...l, (l.at(-1) ?? 0) + 2].join("\n"),
              "Sınırı aşan değer yazılmaz; koşul önce denetlenir.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        return {
          k: `
          n = ${n}
          toplam = 0
          while n > 0:
              toplam += n
              n -= 1
          print(toplam, n)
          `,
          c: `${(n * (n + 1)) / 2} 0`,
          n: "Toplam n'den 1'e kadar sayıları biriktirir; döngü n sıfır olunca biter.",
          i: "Bittiğinde n kaç olur?",
          t: [
            [
              `${(n * (n + 1)) / 2} 1`,
              "n 1 iken tur çalışır ve n sıfıra iner.",
            ],
          ],
        };
      },
      (r) => {
        const s = int(r, 3, 6);
        return {
          k: `
          n = 0
          while True:
              n += 1
              if n == ${s}:
                  break
              print(n)
          print("Durdu:", n)
          `,
          c: `${Array.from({ length: s - 1 }, (_, i) => i + 1).join("\n")}\nDurdu: ${s}`,
          n: "break, print satırından önce olduğu için son değer döngüde yazılmaz.",
          i: "break print'ten önce mi sonra mı?",
        };
      },
    ],
    bosluk: [
      {
        s: "Geri sayım bitince dursun.",
        k: `
        n = 3
        while n > 0:
            print(n)
            n ___ 1
        `,
        a: [["-="]],
        c: "3\n2\n1",
        n: "Her turda n azalmazsa koşul hep doğru kalır.",
        i: "Kısa yazımla bir azalt.",
        t: [[0, ["+="], "n büyür; koşul hep doğru kalır ve döngü bitmez."]],
      },
      {
        s: "Sayı bulunduğunda döngüden çık.",
        k: `
        n = 20
        while True:
            if n % 7 == 0:
                ___
            n += 1
        print(n)
        `,
        a: [["break"]],
        c: "21",
        n: "break döngüyü hemen bitirir.",
        i: "“Kır” anlamındaki sözcük.",
        t: [
          [0, ["continue"], "continue başa döner; n artmaz ve döngü bitmez."],
        ],
      },
      (r) => {
        const h = int(r, 3, 6) * 10;
        return {
          s: `Kumbara ${h} liraya ulaşana kadar 10 lira ekle.`,
          k: `
          kumbara = 0
          ___ kumbara < ${h}:
              kumbara += 10
          print(kumbara)
          `,
          a: [["while"]],
          c: `${h}`,
          n: "while koşul doğru oldukça tekrarlar.",
          i: "Koşul doğru oldukça anlamındaki sözcük.",
          t: [[0, ["if"], "if yalnız bir kez çalışır."]],
        };
      },
    ],
    kaynaklar: [
      egitmen(
        "introduction.html#first-steps-towards-programming",
        "while ile ilk program",
      ),
      belge("reference/compound_stmts.html#while", "while deyimi"),
    ],
  }),

  ders("p02-for-ve-range", {
    neden:
      "Belli sayıda tekrar ve bir topluluğun üzerinden geçmek en sık yapılan iştir. for, sayacı kendisi yönettiği için unutulacak satır kalmaz.",
    nerede:
      "Listedeki her ürünü işlemek, tablo yazdırmak, belli sayıda deneme yapmak.",
    hedefler: [
      "for ile metin ve range üzerinde dolaşır.",
      "range sınırlarını doğru seçer.",
      "İç içe döngünün sırasını izler.",
    ],
    on: ["p02-while"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Sırayla dolaşmak",
        "for, topluluktaki her öğeyi sırayla alıp verdiğin ada bağlar. range(5) sayıları 0'dan başlatır ve 5'e gelmeden durur: 0, 1, 2, 3, 4.",
        `
        for gun in range(3):
            print("Gün", gun)
        for harf in "ay":
            print(harf)
        `,
        `
        Gün 0
        Gün 1
        Gün 2
        a
        y
        `,
      ),
      bolum(
        "range'in üç biçimi",
        "range(son), range(baş, son) ve range(baş, son, adım). Son değer hiçbir zaman dahil değildir. Eksi adımla geriye sayılır.",
        `
        print(list(range(4)))
        print(list(range(2, 6)))
        print(list(range(10, 0, -3)))
        `,
        `
        [0, 1, 2, 3]
        [2, 3, 4, 5]
        [10, 7, 4, 1]
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Toplamak ve saymak",
        "Birden ona kadar toplarken 11 yazman gerekir; çünkü son değer dahil değildir. Yanlışların çoğu bu bir farkından çıkar.",
        `
        toplam = 0
        for n in range(1, 11):
            toplam += n
        print(toplam)
        `,
        "55",
      ),
      bolum(
        "İç içe döngü",
        "Dıştaki döngünün her turunda içteki baştan sona çalışır. 2 satır ve 3 sütun için içteki satır altı kez yürür.",
        `
        for satir in range(1, 3):
            for sutun in range(1, 4):
                print(satir * sutun, end=" ")
            print()
        `,
        `
        1 2 3
        2 4 6
        `,
      ),
      bolum(
        "Döngü erken bitmezse: else",
        "for döngüsünün else bloğu, break çalışmadan bittiğinde yürür. Aramada “bulunamadı” demek için kullanılır. Az görülen bir yazımdır; ekipte herkes biliyorsa kullan.",
        `
        for n in (4, 8, 12):
            if n % 5 == 0:
                print("Bulundu", n)
                break
        else:
            print("Beşin katı yok")
        `,
        "Beşin katı yok",
      ),
    ],
    terimler: [
      ["dolaşma", "iteration", "Topluluğun öğelerini sırayla almak."],
      ["aralık", "range", "Baştan sona, son hariç sayı dizisi üreten nesne."],
      ["iç içe döngü", "nested loop", "Bir döngünün gövdesindeki başka döngü."],
    ],
    hatalar: [
      [
        "range(10) içinde 10 beklemek",
        "Son değer dahil değildir; en büyük sayı 9.",
        "10 gerekiyorsa range(1, 11) yaz.",
      ],
      [
        "for içinde sayacı elle artırmak",
        "for her turda değeri kendisi verir; artırman sonraki tura geçmez.",
        "Farklı adım için range'in üçüncü değerini kullan.",
      ],
      [
        "Yalnız sıra için range(len(liste)) kullanmak",
        "Kod uzar, sıra hatası kolaylaşır.",
        "Doğrudan öğeler üzerinde dolaş; sıra gerekiyorsa enumerate kullan.",
      ],
    ],
    gercek: [
      "Koltuk planı iç içe döngüyle çizilir: dıştaki sıraları, içteki koltukları dolaşır.",
      "E-posta programı, alıcı listesindeki her adres için aynı iletiyi hazırlar.",
    ],
    kavram: [
      {
        s: "range(3, 7) kaç sayı üretir?",
        d: "4",
        y: {
          "5": "7 dahil değildir.",
          "7": "Başlangıç 3; ilk üç sayı yoktur.",
        },
        n: "3, 4, 5, 6: son eksi baş kadar sayı.",
        i: "Son değer dahil mi?",
      },
      {
        s: "Dıştaki döngü 4, içteki 5 tur dönüyor. İçteki satır kaç kez çalışır?",
        d: "20",
        y: {
          "9": "Turlar toplanmaz; her dış turda içteki baştan çalışır.",
          "5": "Bu yalnız bir dış turdaki sayıdır.",
        },
        n: "4 × 5 = 20.",
        i: "Her dış turda içteki kaç kez dönüyor?",
      },
      {
        s: "Hangi iş için for, while'dan daha uygundur?",
        d: "Listedeki her öğeyi işlemek",
        y: {
          "Doğru parola gelene kadar sormak":
            "Tur sayısı belli değil; while daha uygun.",
          "Kullanıcı çıkana kadar menü göstermek":
            "Bitişi kullanıcı belirler; while daha uygun.",
        },
        n: "Dolaşılacak topluluk belliyse for sayacı kendisi yönetir.",
        i: "Hangi işte tur sayısı belli?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 4), int(r, 5, 8)];
        const l = Array.from({ length: b - a }, (_, i) => a + i);
        return {
          k: `
          for n in range(${a}, ${b}):
              print(n, end=" ")
          print()
          `,
          c: l.join(" "),
          n: "Son değer dahil değildir.",
          i: "Hangi sayıda durur?",
          t: [[[...l, b].join(" "), `range(${a}, ${b}) içinde ${b} yoktur.`]],
        };
      },
      (r) => {
        const s = pick(r, ["kar", "gece", "nane"]);
        const h = pick(r, ["a", "e"]);
        return {
          k: `
          adet = 0
          for harf in "${s}":
              if harf == "${h}":
                  adet += 1
          print(adet)
          `,
          c: `${[...s].filter((x) => x === h).length}`,
          n: "Sayaç yalnız eşleşen harflerde artar.",
          i: "Harfleri tek tek karşılaştır.",
        };
      },
      (r) => {
        const [a, b] = [int(r, 2, 3), int(r, 2, 4)];
        return {
          k: `
          for i in range(${a}):
              for j in range(${b}):
                  print("*", end="")
              print()
          `,
          c: Array.from({ length: a }, () => "*".repeat(b)).join("\n"),
          n: "Dıştaki döngü satırları, içteki o satırdaki yıldızları yazar.",
          i: "print() ne zaman çalışıyor?",
          t: [
            [
              "*".repeat(a * b),
              "İçteki döngü bitince print() satır başına geçirir.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 4, 9);
        return {
          s: `1 ile ${n} arasındaki sayıları topla (${n} dahil).`,
          k: `
          toplam = 0
          for i in range(1, ___):
              toplam += i
          print(toplam)
          `,
          a: [[`${n + 1}`, `${n} + 1`]],
          c: `${(n * (n + 1)) / 2}`,
          n: "Son değer dahil olmadığı için bir fazlası yazılır.",
          i: "range son sayıdan önce durur.",
          t: [[0, [`${n}`], `${n} toplama katılmaz.`]],
        };
      },
      {
        s: "Geriye doğru say.",
        k: `
        for n in range(3, 0, ___):
            print(n)
        `,
        a: [["-1"]],
        c: "3\n2\n1",
        n: "Üçüncü değer adımdır; eksi adım geriye gider.",
        i: "Her turda kaç değişsin?",
        t: [[0, ["1"], "Artı adımla 3'ten 0'a gidilemez; döngü hiç dönmez."]],
      },
      {
        s: "Metnin harflerini alt alta yazdır.",
        k: `
        for harf ___ "su":
            print(harf)
        `,
        a: [["in"]],
        c: "s\nu",
        n: "for ... in ..., topluluğun öğelerini sırayla verir.",
        i: "“İçinde” anlamındaki sözcük.",
        t: [[0, ["of"], "of JavaScript'te kullanılır."]],
      },
    ],
    kaynaklar: [
      egitmen("controlflow.html#for-statements", "for deyimi"),
      kitaplik("stdtypes.html#ranges", "range"),
    ],
  }),
);
