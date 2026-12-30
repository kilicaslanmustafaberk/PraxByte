/** P03 Veri yapıları: liste, dilim ve gezme, demet ve küme, sözlük. */
import { bolum, ders, dersler, egitmen, int, kitaplik, pick } from "./ortak.ts";

const yaz = (l: readonly (string | number)[]) =>
  `[${l.map((x) => (typeof x === "string" ? `'${x}'` : x)).join(", ")}]`;

export const LESSONS = dersler(
  ders("p03-listeler", {
    neden:
      "Otuz öğrencinin notunu otuz ayrı değişkende tutamazsın. Liste, sıralı değerleri tek adda toplar ve gerektikçe büyür.",
    nerede: "Alışveriş sepeti, ölçümler, dosya adları, oyuncu sırası.",
    hedefler: [
      "Liste oluşturur, öğe ekler, değiştirir ve çıkarır.",
      "İki adın aynı listeyi gösterebileceğini açıklar.",
    ],
    on: ["p02-for-ve-range"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Sıralı ve değiştirilebilir",
        "Öğeler köşeli ayraçta, virgülle ayrılır. Sıra yine sıfırdan başlar. append sona ekler; bir sıraya atama yapınca o öğe değişir.",
        `
        sepet = ["elma", "süt"]
        sepet.append("ekmek")
        sepet[0] = "armut"
        print(sepet)
        print(len(sepet), sepet[-1])
        `,
        `
        ['armut', 'süt', 'ekmek']
        3 ekmek
        `,
      ),
      bolum(
        "Çıkarmak ve sormak",
        "remove değere göre, pop sıraya göre çıkarır. pop çıkardığı öğeyi geri verir; sıra yazılmazsa sonuncuyu alır. in, öğenin listede olup olmadığını söyler.",
        `
        sira = ["Ada", "Can", "Ece"]
        ilk = sira.pop(0)
        print(ilk, sira)
        sira.remove("Ece")
        print("Ece" in sira, sira)
        `,
        `
        Ada ['Can', 'Ece']
        False ['Can']
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "İki ad, tek liste",
        "yedek = notlar satırı listeyi kopyalamaz; ikinci bir ad verir. Birinden yapılan değişiklik ötekinde de görünür. Ayrı bir liste istiyorsan copy kullan.",
        `
        notlar = [70, 80]
        ayni = notlar
        kopya = notlar.copy()
        notlar.append(90)
        print(ayni)
        print(kopya)
        `,
        `
        [70, 80, 90]
        [70, 80]
        `,
      ),
      bolum(
        "Sıralamak",
        "sorted yeni ve sıralı bir liste verir, asıl liste aynı kalır. sort ise listeyi yerinde sıralar ve None döndürür. Bu yüzden liste = liste.sort() yazarsan listeni kaybedersin.",
        `
        puanlar = [55, 90, 70]
        print(sorted(puanlar))
        print(puanlar)
        puanlar.sort(reverse=True)
        print(puanlar)
        `,
        `
        [55, 70, 90]
        [55, 90, 70]
        [90, 70, 55]
        `,
      ),
      bolum(
        "Olmayan sıra",
        "Üç öğeli listenin son sırası 2'dir. Daha büyük bir sıra istenirse IndexError çıkar.",
        `
        gunler = ["Pzt", "Sal", "Çar"]
        print(gunler[3])
        `,
        "",
        { hata: "IndexError: list index out of range" },
      ),
    ],
    terimler: [
      ["liste", "list", "Sıralı ve değiştirilebilir değerler topluluğu."],
      ["öğe", "element", "Topluluğun içindeki tek değer."],
      ["kopya", "copy", "Aynı değerleri taşıyan ama ayrı duran nesne."],
    ],
    hatalar: [
      [
        "Son öğe için liste[len(liste)] yazmak",
        "Sıra sıfırdan başladığı için son sıra len eksi 1'dir.",
        "liste[-1] yaz.",
      ],
      [
        "liste = liste.sort() yazmak",
        "sort None döndürür; ad artık listeyi göstermez.",
        "Yalnız liste.sort() yaz ya da sorted kullan.",
      ],
      [
        "Dolaşırken aynı listeden silmek",
        "Öğeler kayar ve bazıları atlanır.",
        "Kalacakları yeni bir listeye ekle.",
      ],
    ],
    gercek: [
      "Müzik uygulamasının çalma sırası bir listedir: şarkı sona eklenir, çalan baştan çıkarılır.",
      "Hava istasyonu gün boyunca ölçtüğü sıcaklıkları listede biriktirir.",
    ],
    kavram: [
      {
        s: "b = a (a bir liste) yazdıktan sonra a.append(1) çalışırsa b ne olur?",
        d: "b'de de 1 görünür",
        y: {
          "b değişmez": "İki ad aynı listeyi gösterir; kopya yoktur.",
          "b silinir": "Ad hâlâ aynı listeye bağlıdır.",
        },
        n: "Atama listeyi kopyalamaz, yeni bir ad verir.",
        i: "“İki ad, tek liste” bölümüne bak.",
      },
      {
        s: "pop() boş ayraçla çağrılırsa hangi öğeyi çıkarır?",
        d: "Sonuncuyu",
        y: {
          İlkini: "İlki için pop(0) yazılır.",
          Hepsini: "Hepsini clear siler.",
        },
        n: "pop sıra verilmezse son öğeyi çıkarır ve döndürür.",
        i: "append nereye ekliyordu? pop onun tersidir.",
      },
      {
        s: "sorted(l) ile l.sort() farkı nedir?",
        d: "sorted yeni liste verir, sort yerinde sıralar",
        y: {
          "İkisi aynıdır": "sort asıl listeyi değiştirir ve None döndürür.",
          "sort yeni liste verir": "Tam tersi: yeni listeyi sorted verir.",
        },
        n: "Asıl sırayı korumak istiyorsan sorted kullan.",
        i: "Hangisinden sonra asıl liste aynı kaldı?",
      },
    ],
    cikti: [
      (r) => {
        const l = [int(r, 1, 9), int(r, 10, 19), int(r, 20, 29)];
        const y = int(r, 30, 39);
        return {
          k: `
          l = ${yaz(l)}
          l.append(${y})
          l[1] = 0
          print(l)
          print(len(l))
          `,
          c: `${yaz([l[0] ?? 0, 0, l[2] ?? 0, y])}\n4`,
          n: "append sona ekler; 1 numaralı sıra ikinci öğedir.",
          i: "Sıra sıfırdan başlar.",
          t: [
            [
              `${yaz([0, l[1] ?? 0, l[2] ?? 0, y])}\n4`,
              "l[1] ilk değil, ikinci öğedir.",
            ],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 19)];
        return {
          k: `
          x = [${a}]
          y = x
          y.append(${b})
          print(x)
          `,
          c: `[${a}, ${b}]`,
          n: "x ve y aynı listenin iki adıdır.",
          i: "y = x kopya mı oluşturur?",
          t: [
            [`[${a}]`, "Atama listeyi kopyalamaz; değişiklik x'te de görünür."],
          ],
        };
      },
      (r) => {
        const s = pick(r, ["Ada", "Ali", "Ayla"]);
        return {
          k: `
          sira = ["${s}", "Can", "Ece"]
          giden = sira.pop()
          print(giden)
          print(sira[-1])
          `,
          c: "Ece\nCan",
          n: "pop son öğeyi çıkarır; yeni son öğe Can olur.",
          i: "pop() baştan mı, sondan mı alır?",
          t: [[`${s}\nEce`, "Sıra verilmeyen pop sondan alır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Listenin sonuna öğe ekle.",
        k: `
        l = ["çay"]
        l.___("simit")
        print(l)
        `,
        a: [["append"]],
        c: "['çay', 'simit']",
        n: "append tek öğeyi sona ekler.",
        i: "“Sonuna ekle” anlamındaki metot.",
        t: [
          [0, ["push"], "push JavaScript dizilerindedir."],
          [0, ["extend"], "extend metnin harflerini tek tek ekler."],
        ],
      },
      {
        s: "Asıl listeyi bozmadan sıralı hâlini yazdır.",
        k: `
        l = [3, 1, 2]
        print(___(l))
        print(l)
        `,
        a: [["sorted"]],
        c: "[1, 2, 3]\n[3, 1, 2]",
        n: "sorted yeni bir liste döndürür.",
        i: "“Sıralanmış” anlamında.",
        t: [
          [0, ["l.sort"], "sort listeyi yerinde değiştirir ve None döndürür."],
        ],
      },
      (r) => {
        const n = int(r, 5, 9);
        return {
          s: "Ayrı bir kopya al.",
          k: `
          a = [1, ${n}]
          b = a.___()
          b.append(0)
          print(a)
          `,
          a: [["copy"]],
          c: `[1, ${n}]`,
          n: "copy aynı öğelerle yeni bir liste oluşturur.",
          i: "İngilizcede “kopya”.",
        };
      },
    ],
    kaynaklar: [
      egitmen("introduction.html#lists", "Listeler"),
      egitmen("datastructures.html#more-on-lists", "Liste metotları"),
    ],
  }),

  ders("p03-dilim-ve-gezme", {
    neden:
      "Listenin tamamı değil, bir parçası ya da dönüştürülmüş hâli gerekir: son beş ölçüm, 50 üstü notlar, KDV eklenmiş fiyatlar.",
    nerede: "Sayfa sayfa listeleme, süzme, toplu hesap.",
    hedefler: [
      "Dilimle liste ve metinden parça alır.",
      "enumerate ve liste üretimini kullanır.",
    ],
    on: ["p03-listeler"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Dilim almak",
        "liste[baş:son] yazımı baştan başlar, sona gelmeden durur. Baş yazılmazsa en baştan, son yazılmazsa en sona kadar alınır. Sonuç yeni bir listedir.",
        `
        gunler = ["Pzt", "Sal", "Çar", "Per", "Cum"]
        print(gunler[1:3])
        print(gunler[:2])
        print(gunler[-2:])
        `,
        `
        ['Sal', 'Çar']
        ['Pzt', 'Sal']
        ['Per', 'Cum']
        `,
      ),
      bolum(
        "Süzmek ve biriktirmek",
        "Bir listeyi dolaşıp uygun olanları yeni listeye eklemek en sık kullanılan kalıptır. Adım adım izleyip gecenler listesinin büyümesini gör.",
        `
        notlar = [45, 80, 30, 65]
        gecenler = []
        for n in notlar:
            if n >= 50:
                gecenler.append(n)
        print(gecenler)
        print(sum(gecenler) / len(gecenler))
        `,
        `
        [80, 65]
        72.5
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Aynı işi tek satırda: liste üretimi",
        "[ifade for öğe in liste if koşul] yazımı yukarıdaki kalıbın kısasıdır. Önce for ve if kısmını, sonra baştaki ifadeyi oku. İki koşuldan fazlası varsa uzun yazım daha okunaklıdır.",
        `
        notlar = [45, 80, 30, 65]
        gecenler = [n for n in notlar if n >= 50]
        zamli = [n + 5 for n in notlar]
        print(gecenler)
        print(zamli)
        `,
        `
        [80, 65]
        [50, 85, 35, 70]
        `,
      ),
      bolum(
        "Sırayı da istiyorsan: enumerate",
        "enumerate her turda hem sırayı hem öğeyi verir. start ile saymaya kaçtan başlanacağını seçersin.",
        `
        for no, ad in enumerate(["Ada", "Can"], start=1):
            print(f"{no}. {ad}")
        `,
        `
        1. Ada
        2. Can
        `,
      ),
      bolum(
        "Atlayarak almak",
        "Üçüncü sayı adımdır. [::2] birer atlayarak alır, [::-1] ters çevirir. Dilimde sınırı aşmak hata vermez; olan kadarı gelir.",
        `
        harfler = "python"
        print(harfler[::2])
        print(harfler[::-1])
        print(harfler[4:100])
        `,
        `
        pto
        nohtyp
        on
        `,
      ),
    ],
    terimler: [
      ["dilim", "slice", "Topluluğun baş ve son sınırıyla alınan parçası."],
      [
        "liste üretimi",
        "list comprehension",
        "Döngü ve koşulu tek satırda yazıp liste oluşturan ifade.",
      ],
    ],
    hatalar: [
      [
        "liste[1:3] içinde üç öğe beklemek",
        "Son sınır dahil değildir.",
        "Öğe sayısı son eksi baştır: 2.",
      ],
      [
        "Dilimi değiştirince asıl listenin değişeceğini sanmak",
        "Dilim yeni bir listedir.",
        "Asıl listeyi değiştirmek için sırayla ata: liste[0] = ...",
      ],
    ],
    gercek: [
      "Haber sitesi, sayfa numarasına göre haberler[0:10], haberler[10:20] dilimlerini gösterir.",
      "Sensör programı son 60 ölçümün ortalamasını olcumler[-60:] ile hesaplar.",
    ],
    kavram: [
      {
        s: "l[2:5] kaç öğe verir? (l yeterince uzun)",
        d: "3",
        y: {
          "4": "5 numaralı sıra dahil değildir.",
          "5": "Baştaki iki öğe alınmaz.",
        },
        n: "Öğe sayısı son eksi baştır.",
        i: "5 eksi 2.",
      },
      {
        s: "[x * 2 for x in l if x > 0] ne yapar?",
        d: "Sıfırdan büyükleri ikiye katlar",
        y: {
          "Hepsini ikiye katlayıp büyükleri seçer":
            "Önce if süzer, sonra ifade hesaplanır.",
          "Asıl listeyi değiştirir": "Yeni bir liste oluşur.",
        },
        n: "Önce süzme, sonra dönüştürme yapılır.",
        i: "for ve if kısmını önce oku.",
      },
      {
        s: "l[-3:] ne verir?",
        d: "Son üç öğeyi",
        y: {
          "Sondan üçüncü öğeyi": "İki nokta var; tek öğe değil dilim gelir.",
          "İlk üç öğeyi": "Eksi sayılar sondan sayar.",
        },
        n: "Sondan üçüncüden başlayıp sona kadar alır.",
        i: "İki noktanın sağı boş.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 0, 2), int(r, 3, 5)];
        const l = ["a", "b", "c", "d", "e"];
        return {
          k: `
          l = ${yaz(l)}
          print(l[${a}:${b}])
          `,
          c: yaz(l.slice(a, b)),
          n: "Baştaki sıra dahil, sondaki değil.",
          i: `${b} eksi ${a} öğe gelmeli.`,
          t:
            b < 5
              ? [[yaz(l.slice(a, b + 1)), "Son sınırdaki öğe alınmaz."]]
              : [],
        };
      },
      (r) => {
        const l = [int(r, 1, 9), int(r, 10, 20), int(r, 1, 9), int(r, 21, 30)];
        const s = 9;
        return {
          k: `
          l = ${yaz(l)}
          print([x + 1 for x in l if x > ${s}])
          `,
          c: yaz(l.filter((x) => x > s).map((x) => x + 1)),
          n: "Önce koşula uyanlar seçilir, sonra her birine 1 eklenir.",
          i: "Hangi sayılar 9'dan büyük?",
          t: [[yaz(l.map((x) => x + 1)), "if koşulu küçükleri eler."]],
        };
      },
      (r) => {
        const s = pick(r, ["masa", "kitap", "deniz"]);
        return {
          k: `
          s = "${s}"
          print(s[::-1])
          print(s[:2])
          `,
          c: `${[...s].reverse().join("")}\n${s.slice(0, 2)}`,
          n: "Eksi bir adımı ters çevirir; [:2] ilk iki karakterdir.",
          i: "Adım eksi olunca yön ne olur?",
        };
      },
    ],
    bosluk: [
      {
        s: "İlk üç öğeyi al.",
        k: `
        l = [10, 20, 30, 40, 50]
        print(l[___])
        `,
        a: [[":3", "0:3"]],
        c: "[10, 20, 30]",
        n: "Baş yazılmazsa en baştan alınır; 3 dahil değildir.",
        i: "Sıra 3'e gelmeden dur.",
        t: [[0, [":2", "0:2"], "2 dahil olmadığı için yalnız iki öğe gelir."]],
      },
      {
        s: "Yalnız çift sayıları seç.",
        k: `
        l = [1, 2, 3, 4]
        print([n for n in l ___ n % 2 == 0])
        `,
        a: [["if"]],
        c: "[2, 4]",
        n: "Liste üretiminde süzme koşulu if ile yazılır.",
        i: "Koşul sözcüğü.",
        t: [[0, ["while"], "Liste üretiminde yalnız for ve if kullanılır."]],
      },
      {
        s: "Sıra numarasıyla birlikte dolaş.",
        k: `
        for i, ad in ___(["su", "çay"]):
            print(i, ad)
        `,
        a: [["enumerate"]],
        c: "0 su\n1 çay",
        n: "enumerate her turda sırayı ve öğeyi verir.",
        i: "“Numaralandır” anlamında.",
        t: [[0, ["range"], "range listeyi değil sayı alır."]],
      },
    ],
    kaynaklar: [
      egitmen("datastructures.html#list-comprehensions", "Liste üretimi"),
      kitaplik("functions.html#enumerate", "enumerate"),
    ],
  }),

  ders("p03-demet-ve-kume", {
    neden:
      "Her topluluk liste olmak zorunda değildir. Değişmemesi gereken değerler için demet, tekrarı istemediğin yerde küme daha uygundur.",
    nerede:
      "Koordinat, tarih gibi sabit ikililer; benzersiz etiketler; hızlı üyelik denetimi.",
    hedefler: [
      "Demeti ayrı değişkenlere açar.",
      "Küme ile tekrarları atar ve iki topluluğu karşılaştırır.",
    ],
    on: ["p03-dilim-ve-gezme"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Demet: birlikte duran, değişmeyen değerler",
        "Demet virgülle kurulur, çoğu kez yuvarlak ayraçla yazılır. Sıra numarasıyla okunur ama değiştirilemez. Değerleri tek satırda ayrı adlara açabilirsin.",
        `
        konum = (39.9, 32.8)
        print(konum[0])
        enlem, boylam = konum
        print(boylam)
        `,
        `
        39.9
        32.8
        `,
      ),
      bolum(
        "Küme: her değer bir kez",
        "Küme tekrarları atar ve “bunda var mı?” sorusunu çok hızlı yanıtlar. Sırası yoktur; bu yüzden yazdırırken sorted ile sıralamak iyi olur.",
        `
        etiketler = ["python", "ders", "python", "not"]
        tekil = set(etiketler)
        print(len(tekil))
        print(sorted(tekil))
        `,
        `
        3
        ['ders', 'not', 'python']
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Demet değiştirilemez",
        "Atama denemesi TypeError verir. Bu bir eksik değil güvencedir: demeti alan kod, değerlerin sonradan değişmeyeceğini bilir.",
        `
        renk = (120, 200, 40)
        renk[0] = 0
        `,
        "",
        { hata: "TypeError: 'tuple' object does not support item assignment" },
      ),
      bolum(
        "Kümeleri karşılaştırmak",
        "& ortak olanları, | hepsini, - yalnız soldakinde olanları verir.",
        `
        dun = {"Ada", "Can", "Ece"}
        bugun = {"Can", "Ece", "Mert"}
        print(sorted(dun & bugun))
        print(sorted(dun - bugun))
        print(len(dun | bugun))
        `,
        `
        ['Can', 'Ece']
        ['Ada']
        4
        `,
      ),
      bolum(
        "Hangisini seçmeli?",
        "Seçim, veriyle ne yapacağına bağlıdır.",
        undefined,
        undefined,
        {
          table: {
            head: [
              "Yapı",
              "Sırası var mı?",
              "Değişir mi?",
              "Tekrar olur mu?",
              "Örnek",
            ],
            rows: [
              ["Liste [ ]", "Evet", "Evet", "Evet", "Alışveriş sepeti"],
              ["Demet ( )", "Evet", "Hayır", "Evet", "Enlem ve boylam"],
              ["Küme { }", "Hayır", "Evet", "Hayır", "Benzersiz etiketler"],
            ],
          },
        },
      ),
    ],
    terimler: [
      ["demet", "tuple", "Sıralı ve değiştirilemez değerler topluluğu."],
      ["küme", "set", "Sırasız ve tekrarsız değerler topluluğu."],
      [
        "açma",
        "unpacking",
        "Topluluktaki değerleri tek satırda ayrı adlara bağlamak.",
      ],
    ],
    hatalar: [
      [
        "Tek öğeli demeti (5) yazmak",
        "Ayraç yalnız gruplar; sonuç 5 sayısıdır.",
        "Virgül koy: (5,).",
      ],
      ["Boş küme için {} yazmak", "{} boş sözlük oluşturur.", "set() yaz."],
      [
        "Kümede kume[0] istemek",
        "Kümenin sırası yoktur.",
        "Sıra gerekiyorsa sorted ile listeye çevir.",
      ],
    ],
    gercek: [
      "Harita uygulaması her noktayı (enlem, boylam) demetiyle taşır.",
      "Yoklama programı, listedeki adlardan gelenleri küme farkıyla çıkarıp gelmeyenleri bulur.",
    ],
    kavram: [
      {
        s: "Hangisi tekrar eden değerleri kendiliğinden atar?",
        d: "Küme",
        y: {
          Liste: "Listede aynı değer birden çok kez durabilir.",
          Demet: "Demette de tekrar olabilir.",
        },
        n: "Kümede her değer bir kez bulunur.",
        i: "Tablonun dördüncü sütununa bak.",
      },
      {
        s: "Boş küme nasıl oluşturulur?",
        d: "set()",
        y: { "{}": "Bu boş bir sözlüktür.", "()": "Bu boş bir demettir." },
        n: "Boş süslü ayraç sözlüğe ayrılmıştır.",
        i: "Türün adıyla.",
      },
      {
        s: "a, b = (3, 8) satırından sonra b nedir?",
        d: "8",
        y: {
          "3": "İlk değer a'ya gider.",
          "(3, 8)": "Demet açıldı; her ad bir değer aldı.",
        },
        n: "Değerler sırayla adlara dağıtılır.",
        i: "İkinci ad, ikinci değer.",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 1, 5);
        const b = int(r, 6, 9);
        return {
          k: `
          l = [${a}, ${b}, ${a}, ${a}, ${b}]
          k = set(l)
          print(len(l), len(k))
          `,
          c: "5 2",
          n: "Kümede iki farklı değer kalır; liste değişmez.",
          i: "Kaç farklı sayı var?",
          t: [["5 5", "Küme tekrarları atar."]],
        };
      },
      (r) => {
        const [x, y] = [int(r, 1, 9), int(r, 10, 20)];
        return {
          k: `
          nokta = (${x}, ${y})
          en, boy = nokta
          print(en * boy)
          print(nokta[1])
          `,
          c: `${x * y}\n${y}`,
          n: "Demet açılır; 1 numaralı sıra ikinci değerdir.",
          i: "en kaç, boy kaç?",
          t: [[`${x * y}\n${x}`, "nokta[1] ikinci değerdir."]],
        };
      },
      (r) => {
        const o = pick(r, [2, 3, 4]);
        return {
          k: `
          a = {1, 2, 3, 4}
          b = {${o}, 9}
          print(a & b)
          print(len(a | b))
          `,
          c: `{${o}}\n5`,
          n: "Ortak tek değer var; birleşimde o değer bir kez sayılır.",
          i: "Birleşimde ortak olanı iki kez sayma.",
          t: [[`{${o}}\n6`, "Birleşimde ortak değer bir kez bulunur."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Tekrarları at.",
        k: `
        l = ["a", "b", "a"]
        print(len(___(l)))
        `,
        a: [["set"]],
        c: "2",
        n: "set, listeden küme oluşturur.",
        i: "Kümenin İngilizcesi.",
        t: [[0, ["tuple"], "Demet tekrarları korur."]],
      },
      {
        s: "Dün gelip bugün gelmeyenleri bul.",
        k: `
        dun = {"Ada", "Can"}
        bugun = {"Can", "Mert"}
        print(dun ___ bugun)
        `,
        a: [["-"]],
        c: "{'Ada'}",
        n: "Fark işleci soldakinden sağdakileri çıkarır.",
        i: "Çıkarma gibi düşün.",
        t: [
          [0, ["&"], "& ortak olanları verir."],
          [0, ["^"], "^ yalnız bugün gelen Mert'i de verir."],
        ],
      },
      (r) => {
        const [a, b] = [int(r, 1, 12), int(r, 13, 28)];
        return {
          s: "Demeti iki ada aç.",
          k: `
          tarih = (${b}, ${a})
          gun, ay = ___
          print(ay)
          `,
          a: [["tarih"]],
          c: `${a}`,
          n: "Sağdaki demetin değerleri sırayla dağıtılır.",
          i: "Demetin adını yaz.",
          t: [[0, ["tarih[0]"], "Tek sayı iki ada açılamaz."]],
        };
      },
    ],
    kaynaklar: [
      egitmen("datastructures.html#tuples-and-sequences", "Demetler"),
      egitmen("datastructures.html#sets", "Kümeler"),
    ],
  }),

  ders("p03-sozlukler", {
    neden:
      "“Ayşe'nin numarası kaç?” sorusuna yanıt ararken bütün listeyi gezmek gereksizdir. Sözlük, anahtarı verince değeri hemen bulur.",
    nerede:
      "Telefon rehberi, ayarlar, ürün stokları, web'den gelen JSON verisi, sözcük sayma.",
    hedefler: [
      "Anahtarla değer okur, ekler ve siler.",
      "Olmayan anahtarı get ile güvenle sorar.",
      "items ile sözlükte dolaşır.",
    ],
    on: ["p03-demet-ve-kume"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Anahtar ve değer",
        "Her kayıt anahtar: değer biçimindedir. Köşeli ayraca sıra değil anahtar yazılır. Var olan anahtara atama değeri değiştirir, yenisine atama kayıt ekler.",
        `
        stok = {"elma": 12, "süt": 4}
        print(stok["süt"])
        stok["süt"] = 3
        stok["ekmek"] = 20
        print(stok)
        `,
        `
        4
        {'elma': 12, 'süt': 3, 'ekmek': 20}
        `,
      ),
      bolum(
        "Saymak: en kullanışlı kalıp",
        "get, anahtar yoksa hata vermek yerine ikinci değeri döndürür. Böylece ilk kez görülen harf 0 sayılıp bir artırılır. Adım adım izlerken sayac sözlüğünün dolmasına bak.",
        `
        sayac = {}
        for harf in "nane":
            sayac[harf] = sayac.get(harf, 0) + 1
        print(sayac)
        `,
        "{'n': 2, 'a': 1, 'e': 1}",
      ),
    ],
    ayrinti: [
      bolum(
        "Olmayan anahtar",
        "Köşeli ayraçla olmayan anahtar istenirse KeyError çıkar. Anahtarın olup olmadığını in ile sorabilir ya da get kullanabilirsin.",
        `
        rehber = {"Ada": "0555"}
        print("Can" in rehber)
        print(rehber.get("Can", "kayıt yok"))
        print(rehber["Can"])
        `,
        `
        False
        kayıt yok
        `,
        { hata: "KeyError: 'Can'" },
      ),
      bolum(
        "Sözlükte dolaşmak",
        "Doğrudan dolaşınca anahtarlar gelir. items her turda anahtarı ve değeri birlikte verir. Kayıtlar eklendikleri sırayla gelir.",
        `
        fiyat = {"çay": 15, "tost": 60}
        toplam = 0
        for urun, lira in fiyat.items():
            print(urun, lira)
            toplam += lira
        print("Toplam", toplam)
        `,
        `
        çay 15
        tost 60
        Toplam 75
        `,
      ),
      bolum(
        "İç içe veri",
        "Değer bir liste ya da başka bir sözlük olabilir. Web'den gelen JSON verisi de bu biçimdedir; köşeli ayraçlar soldan sağa, dıştan içe okunur.",
        `
        ogrenci = {"ad": "Ece", "notlar": [70, 90], "adres": {"il": "Bursa"}}
        print(ogrenci["notlar"][1])
        print(ogrenci["adres"]["il"])
        `,
        `
        90
        Bursa
        `,
      ),
    ],
    terimler: [
      ["sözlük", "dictionary (dict)", "Anahtarla değere ulaşılan topluluk."],
      ["anahtar", "key", "Değeri bulmaya yarayan, tekrarsız ad."],
      ["değer", "value", "Anahtara bağlı veri."],
    ],
    hatalar: [
      [
        "Olmayan anahtarı köşeli ayraçla okumak",
        "KeyError programı durdurur.",
        "get ya da in kullan.",
      ],
      [
        "Aynı anahtarı iki kez yazmak",
        "Sonraki değer öncekini ezer; uyarı çıkmaz.",
        "Birden çok değer gerekiyorsa listeyi değer yap.",
      ],
      [
        "Listeyi anahtar yapmak",
        "Anahtar değişmeyen bir değer olmalıdır; TypeError çıkar.",
        "Demet kullan.",
      ],
    ],
    gercek: [
      "Kasa programı barkodu anahtar, ürün bilgisini değer olarak tutar; okutunca ürün hemen bulunur.",
      "Oyun ayarları {'ses': 70, 'dil': 'tr'} biçiminde saklanır.",
    ],
    kavram: [
      {
        s: "d.get('x', 0) anahtar yoksa ne verir?",
        d: "0",
        y: {
          "KeyError hatası": "Hatayı köşeli ayraç verir.",
          "Boş metin": "İkinci değer ne ise o döner.",
        },
        n: "get, bulamazsa verdiğin yedek değeri döndürür.",
        i: "İkinci değer ne için yazılır?",
      },
      {
        s: "Var olan bir anahtara yeniden atama yapılırsa ne olur?",
        d: "Değeri değişir",
        y: {
          "İkinci bir kayıt eklenir": "Anahtarlar tekrarsızdır.",
          "Hata verir": "Atama geçerlidir.",
        },
        n: "Bir anahtarın tek değeri olur; sonuncusu kalır.",
        i: "İlk örnekte süt kaç oldu?",
      },
      {
        s: "for x in sozluk: yazınca x ne olur?",
        d: "Anahtar",
        y: {
          Değer: "Değerler için values kullanılır.",
          "Anahtar ve değer çifti": "Çift için items kullanılır.",
        },
        n: "Doğrudan dolaşma anahtarları verir.",
        i: "Dolaşma bölümünün ilk cümlesi.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 10, 20)];
        return {
          k: `
          d = {"elma": ${a}, "muz": ${b}}
          d["elma"] = d["elma"] + 1
          d["kivi"] = 5
          print(len(d), d["elma"])
          `,
          c: `3 ${a + 1}`,
          n: "elma güncellendi, kivi eklendi; üç kayıt var.",
          i: "Hangi atama yeni kayıt ekliyor?",
          t: [[`4 ${a + 1}`, "elma zaten vardı; atama yeni kayıt eklemez."]],
        };
      },
      (r) => {
        const s = pick(r, ["kaka", "baba", "dede"]);
        return {
          k: `
          s = {}
          for h in "${s}":
              s[h] = s.get(h, 0) + 1
          print(s)
          `,
          c: `{'${s[0]}': 2, '${s[1]}': 2}`,
          n: "Her harf ikişer kez geçer; kayıtlar ilk görülme sırasıyla durur.",
          i: "Her harfi kaç kez görüyorsun?",
          t: [
            [
              `{'${s[0]}': 1, '${s[1]}': 1}`,
              "Yeniden görülen harfte sayı artar.",
            ],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 19)];
        return {
          k: `
          d = {"a": ${a}, "b": ${b}}
          for k in d:
              print(k)
          print(d.get("c", 0) + d["b"])
          `,
          c: `a\nb\n${b}`,
          n: "Dolaşma anahtarları verir; c olmadığı için 0 kullanılır.",
          i: "get ne döndürür?",
          t: [
            [
              `${a}\n${b}\n${b}`,
              "Doğrudan dolaşınca değerler değil anahtarlar gelir.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Anahtar yoksa 0 kullan.",
        k: `
        puan = {"Ada": 5}
        print(puan.___("Can", 0))
        `,
        a: [["get"]],
        c: "0",
        n: "get, olmayan anahtar için ikinci değeri verir.",
        i: "“Al” anlamındaki metot.",
      },
      {
        s: "Anahtar ve değeri birlikte dolaş.",
        k: `
        d = {"kg": 3, "m": 2}
        for k, v in d.___():
            print(k, v)
        `,
        a: [["items"]],
        c: "kg 3\nm 2",
        n: "items her turda (anahtar, değer) demeti verir.",
        i: "“Öğeler” anlamında.",
        t: [
          [0, ["values"], "values yalnız değerleri verir; iki ada açılamaz."],
          [0, ["keys"], "keys yalnız anahtarları verir."],
        ],
      },
      (r) => {
        const y = int(r, 20, 60);
        return {
          s: "Yeni kayıt ekle.",
          k: `
          yas = {}
          yas[___] = ${y}
          print(yas)
          `,
          a: [["'Ece'"]],
          c: `{'Ece': ${y}}`,
          n: "Anahtar tırnaklı bir metindir; atama kaydı ekler.",
          i: "Çıktıdaki anahtara bak.",
          t: [
            [
              0,
              ["Ece"],
              "Tırnaksız Ece bir değişken adı sayılır ve NameError verir.",
            ],
          ],
        };
      },
    ],
    kaynaklar: [
      egitmen("datastructures.html#dictionaries", "Sözlükler"),
      kitaplik("stdtypes.html#mapping-types-dict", "dict"),
    ],
  }),
);
