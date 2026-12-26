/** P11 Algoritma ve otomasyon: arama ve hız, sıralama, özyineleme, düzenli ifade, uçtan uca betik. */
import {
  belge,
  bolum,
  ders,
  dersler,
  int,
  kitaplik,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("p11-arama-ve-hiz", {
    neden:
      "Yüz kayıtta fark edilmeyen yöntem, bir milyon kayıtta programı dakikalarca bekletir. Hangi yöntemin veri büyüyünce ne kadar yavaşladığını bilmek, doğru yapıyı baştan seçtirir.",
    nerede: "Büyük listelerde arama ve eşleştirme yaparken.",
    hedefler: [
      "Doğrusal ve ikili aramayı yazar, adımlarını sayar.",
      "Büyüme hızını O(n), O(log n), O(n²) ile anlatır.",
      "Tekrarlanan arama için küme ya da sözlük seçer.",
    ],
    on: ["p10-okunur-kod"],
    sure: 45,
    zorluk: 4,
    giris: [
      bolum(
        "Baştan sona ve yarıya bölerek",
        "Doğrusal arama tek tek bakar. İkili arama sıralı listenin ortasına bakar ve aranan değerin olamayacağı yarıyı atar. Adımları say: liste iki katına çıkınca ikili arama yalnız bir adım uzar.",
        `
        def ikili(l, x):
            sol, sag, adim = 0, len(l) - 1, 0
            while sol <= sag:
                adim += 1
                orta = (sol + sag) // 2
                if l[orta] == x:
                    return orta, adim
                if l[orta] < x:
                    sol = orta + 1
                else:
                    sag = orta - 1
            return -1, adim

        l = [3, 8, 12, 20, 31, 45, 60]
        print(ikili(l, 45))
        print(ikili(l, 5))
        `,
        `
        (5, 2)
        (-1, 3)
        `,
      ),
      bolum(
        "Büyümeyi karşılaştırmak",
        "O yazımı, veri büyüyünce adım sayısının nasıl arttığını söyler; saniye söylemez. n kayıt sayısıdır.",
        undefined,
        undefined,
        tablo(
          ["Büyüme", "1.000 kayıt", "1.000.000 kayıt", "Örnek"],
          ["O(1)", "1", "1", "Sözlükte anahtarla bulma"],
          ["O(log n)", "yaklaşık 10", "yaklaşık 20", "İkili arama"],
          ["O(n)", "1.000", "1.000.000", "Listeyi baştan gezme"],
          ["O(n log n)", "yaklaşık 10.000", "yaklaşık 20.000.000", "sorted"],
          ["O(n²)", "1.000.000", "1.000.000.000.000", "İç içe iki döngü"],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        "Liste yerine küme",
        "in listede sırayla bakar, kümede doğrudan yerine gider. Aynı listede çok kez arama yapılıyorsa bir kez küme kurmak yeter. Aşağıdaki sınıf karşılaştırma sayısını tutar.",
        `
        class Say:
            n = 0

            def __init__(self, v):
                self.v = v

            def __eq__(self, o):
                Say.n += 1
                return self.v == o.v

            def __hash__(self):
                return hash(self.v)

        veri = [Say(i) for i in range(12)]
        kume = set(veri)
        Say.n = 0
        Say(11) in veri
        a = Say.n
        Say.n = 0
        Say(11) in kume
        print(a, Say.n)
        `,
        "12 1",
      ),
      bolum(
        "İç içe döngüyü sözlükle açmak",
        "Her sipariş için bütün müşterileri gezmek O(n × m) adımdır. Müşterileri önce koda göre sözlüğe koyarsan her sipariş tek adımda eşleşir.",
        `
        musteri = [(1, "Ada"), (2, "Can")]
        siparis = [(10, 2), (11, 1), (12, 2)]

        ada_gore = {no: ad for no, ad in musteri}
        print([(s, ada_gore[m]) for s, m in siparis])
        `,
        "[(10, 'Can'), (11, 'Ada'), (12, 'Can')]",
      ),
      bolum(
        "Önce ölç",
        "Yavaşlığı tahmin etme. timeit bir işi istediğin kadar yineler ve geçen saniyeyi verir. En çok süreyi alan yeri düzelt. Küçük veride basit ve okunur kod çoğu zaman doğru seçimdir.",
        `
        from timeit import timeit

        print(timeit(lambda: sum(range(1000)), number=10) > 0)
        `,
        "True",
      ),
    ],
    terimler: [
      [
        "algoritma",
        "algorithm",
        "Bir sorunu çözen, sonlu ve açık adımlar dizisi.",
      ],
      [
        "ikili arama",
        "binary search",
        "Sıralı veride her adımda aralığı yarıya indiren arama.",
      ],
      [
        "zaman karmaşıklığı",
        "time complexity",
        "Veri büyüdükçe adım sayısının nasıl arttığı.",
      ],
    ],
    hatalar: [
      [
        "Sırasız listede ikili arama",
        "Yanlış yarı atılır, var olan değer bulunamaz.",
        "Önce sırala ya da küme kullan.",
      ],
      [
        "sol = orta yazmak",
        "Aralık küçülmeyebilir; döngü bitmez.",
        "sol = orta + 1 yaz.",
      ],
      [
        "Döngü içinde x in liste",
        "Fark edilmeden O(n²) olur.",
        "Listeyi döngüden önce kümeye çevir.",
      ],
    ],
    gercek: [
      "İki müşteri listesini karşılaştıran betik liste ile 40 dakika, küme ile birkaç saniye sürer.",
      "Telefon rehberinde ada ortadan açıp yarısını atarak ulaşırsın: ikili arama.",
    ],
    kavram: [
      {
        s: "Sıralı 1.000 kayıt 2.000'e çıkarsa ikili aramanın en çok adımı ne kadar artar?",
        d: "1 adım",
        y: {
          "İki katına çıkar": "Bu doğrusal aramada olur.",
          "1.000 adım":
            "Her adım yarıyı attığı için fazladan bir yarılama yeter.",
        },
        n: "log₂ 1.000 ≈ 10, log₂ 2.000 ≈ 11.",
        i: "Bir kez daha yarıya bölmek ne sağlar?",
      },
      {
        s: "O(n) olan yöntem her zaman O(n²) olandan hızlı mıdır?",
        d: "Hayır, küçük veride tersi olabilir",
        y: {
          "Evet, her zaman": "O yazımı büyüme hızını söyler, saniyeyi değil.",
          "İkisi karşılaştırılamaz":
            "Veri büyüdükçe O(n) kesinlikle öne geçer.",
        },
        n: "Bu yüzden önce ölçülür.",
        i: "Tabloda saniye yazıyor mu?",
      },
      {
        s: "10.000 kez aynı listede in ile arama yapılıyor. İlk iyileştirme ne olmalı?",
        d: "Listeyi bir kez kümeye çevirmek",
        y: {
          "Listeyi ters çevirmek": "Ortalama adım sayısı değişmez.",
          "Her aramada set(liste) yazmak":
            "Küme her seferinde yeniden kurulur; daha yavaştır.",
        },
        n: "Dönüşüm döngüden önce bir kez yapılır.",
        i: "Kümede arama kaç adım?",
      },
    ],
    cikti: [
      (r) => {
        const i = int(r, 0, 6);
        const l = [2, 4, 6, 8, 10, 12, 14];
        const x = l[i] as number;
        let a = 0;
        let b = 6;
        const yol: number[] = [];
        while (a <= b) {
          const o = (a + b) >> 1;
          yol.push(l[o] as number);
          if (l[o] === x) break;
          if ((l[o] as number) < x) a = o + 1;
          else b = o - 1;
        }
        return {
          k: `
          l = [2, 4, 6, 8, 10, 12, 14]
          a, b, yol = 0, 6, []
          while a <= b:
              o = (a + b) // 2
              yol.append(l[o])
              if l[o] == ${x}:
                  break
              if l[o] < ${x}:
                  a = o + 1
              else:
                  b = o - 1
          print(yol)
          `,
          c: `[${yol.join(", ")}]`,
          n: "Her adımda ortadaki değere bakılır, yarı atılır.",
          i: "İlk orta: (0 + 6) // 2.",
          ...(yol.length > 1
            ? {
                t: [
                  [
                    `[${x}]`,
                    "Aranana gelene kadar bakılan değerler de listededir.",
                  ],
                ] as [string, string][],
              }
            : {}),
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        return {
          k: `
          s = 0
          for i in range(${n}):
              for j in range(${n}):
                  s += 1
          print(s)
          `,
          c: `${n * n}`,
          n: "İçteki döngü dıştakinin her turunda baştan çalışır: O(n²).",
          i: "Her dış turda kaç iç tur var?",
          t: [[`${n * 2}`, "Turlar toplanmaz, çarpılır."]],
        };
      },
      (r) => {
        const x = pick(r, [1, 9]);
        return {
          k: `
          def var(l, x):
              a, b = 0, len(l) - 1
              while a <= b:
                  o = (a + b) // 2
                  if l[o] == x:
                      return True
                  if l[o] < x:
                      a = o + 1
                  else:
                      b = o - 1
              return False

          print(var([9, 5, 1], ${x}))
          `,
          c: "False",
          n: "Liste sıralı değil; ortadaki 5 ile karşılaştırınca aranan değerin bulunduğu yarı atılır.",
          i: `${x}, 5 ile karşılaştırılınca hangi yöne gidilir?`,
        };
      },
    ],
    bosluk: [
      {
        s: "Aralığı doğru daralt.",
        k: `
        l, x = [1, 3, 5, 7, 9], 7
        a, b = 0, len(l) - 1
        while a <= b:
            o = (a + b) // 2
            if l[o] == x:
                print(o)
                break
            if l[o] < x:
                a = o ___ 1
            else:
                b = o ___ 1
        `,
        a: [["+"], ["-"]],
        c: "3",
        n: "Bakılan orta eleman aralığın dışında bırakılır.",
        i: "Küçükse sağa, büyükse sola.",
      },
      {
        s: "Aramaları hızlandır.",
        k: `
        izinli = ___(["a", "b", "c"])
        print([x for x in ["b", "z"] if x ___ izinli])
        `,
        a: [["set", "frozenset"], ["in"]],
        c: "['b']",
        n: "Küme üyeliğe tek adımda bakar.",
        i: "Tekrarsız topluluk; “içinde mi?”",
        t: [[1, ["not in"], "İzinli olmayanları seçer."]],
      },
      {
        s: "Kodla müşteriye giden sözlük kur.",
        k: `
        m = [(7, "Ada"), (8, "Can")]
        ada_gore = {no___ ad for no, ad in m}
        print(ada_gore[___])
        `,
        a: [[":"], ["8"]],
        c: "Can",
        n: "Sözlük anahtarla doğrudan ulaşır.",
        i: "Sözlük üretimi; Can'ın kodu.",
      },
    ],
    kaynaklar: [
      kitaplik("bisect.html", "bisect: sıralı listede arama"),
      {
        title: "Python wiki: Zaman karmaşıklığı",
        where: "TimeComplexity",
        url: "https://wiki.python.org/moin/TimeComplexity",
      },
    ],
  }),
  ders("p11-siralama-algoritmalari", {
    neden:
      "Günlük işte sorted yeter. Yine de sıralamayı elle yazmak; döngü, değer değiştirme ve adım sayma düşüncesini en iyi öğreten alıştırmadır ve iş görüşmelerinde sorulur.",
    nerede:
      "Algoritma düşüncesini kurarken, hazır aracın neden hızlı olduğunu anlarken.",
    hedefler: [
      "Kabarcık ve seçmeli sıralamayı adım adım izler.",
      "Birleştirmeli sıralamanın neden hızlı olduğunu açıklar.",
      "Kendi sıralamasını sorted ile sınar.",
    ],
    on: ["p11-arama-ve-hiz"],
    sure: 45,
    zorluk: 4,
    giris: [
      bolum(
        "Kabarcık sıralama",
        "Komşu iki değer yanlış sıradaysa yer değiştirir. Her turun sonunda kalanların en büyüğü sona yerleşir. Python'da yer değiştirme tek satırdır: a, b = b, a. Adım adım izleyerek değerlerin kayışını gör.",
        `
        def kabarcik(l):
            n = len(l)
            for tur in range(n - 1):
                for i in range(n - 1 - tur):
                    if l[i] > l[i + 1]:
                        l[i], l[i + 1] = l[i + 1], l[i]
                print(l)

        kabarcik([5, 1, 4, 2])
        `,
        `
        [1, 4, 2, 5]
        [1, 2, 4, 5]
        [1, 2, 4, 5]
        `,
      ),
      bolum(
        "Seçmeli sıralama",
        "Sıralanmamış bölümün en küçüğü bulunur ve o bölümün başındakiyle yer değiştirir. Karşılaştırma sayısı yine çoktur ama yer değiştirme azdır.",
        `
        def secmeli(l):
            for i in range(len(l) - 1):
                k = i
                for j in range(i + 1, len(l)):
                    if l[j] < l[k]:
                        k = j
                l[i], l[k] = l[k], l[i]
            return l

        print(secmeli([29, 10, 14, 37]))
        `,
        "[10, 14, 29, 37]",
      ),
    ],
    ayrinti: [
      bolum(
        "Birleştirmeli sıralama",
        "Listeyi ikiye böl, her yarıyı sırala, iki sıralı yarıyı baştan karşılaştırarak birleştir. Birleştirme tek geçiştir; bölme derinliği log n olduğu için toplam O(n log n) adım çıkar.",
        `
        def birlestir(a, b):
            s, i, j = [], 0, 0
            while i < len(a) and j < len(b):
                if a[i] <= b[j]:
                    s.append(a[i])
                    i += 1
                else:
                    s.append(b[j])
                    j += 1
            return s + a[i:] + b[j:]

        def sirala(l):
            if len(l) <= 1:
                return l
            o = len(l) // 2
            return birlestir(sirala(l[:o]), sirala(l[o:]))

        print(sirala([38, 27, 43, 3, 9]))
        `,
        "[3, 9, 27, 38, 43]",
      ),
      bolum(
        "Rastgele veriyle sına",
        "Elle seçtiğin üç örnek her durumu kapsamaz. Yüzlerce küçük rastgele liste üretip sonucu sorted ile karşılaştır. Tohum sabit olursa kalan örneği yeniden üretebilirsin.",
        `
        import random

        def secmeli(l):
            l = l[:]
            for i in range(len(l) - 1):
                k = min(range(i, len(l)), key=l.__getitem__)
                l[i], l[k] = l[k], l[i]
            return l

        z = random.Random(1)
        ok = all(
            secmeli(v) == sorted(v)
            for v in ([z.randint(0, 9) for _ in range(3)] for _ in range(4))
        )
        print(ok)
        `,
        "True",
      ),
      bolum(
        "Hangisini kullanmalı?",
        "Kendi programında sorted ya da sort kullan: C ile yazılmıştır, kararlıdır ve kısmen sıralı veride daha da hızlanır. Elle yazılan sıralama öğrenmek ve özel yapıları anlamak içindir.",
        undefined,
        undefined,
        tablo(
          ["Yöntem", "En kötü durumda adım", "Kararlı mı?"],
          ["Kabarcık", "O(n²)", "Evet"],
          ["Seçmeli", "O(n²)", "Hayır"],
          ["Birleştirmeli", "O(n log n)", "Evet"],
          ["sorted (Timsort)", "O(n log n)", "Evet"],
        ),
      ),
    ],
    terimler: [
      [
        "yer değiştirme",
        "swap",
        "İki konumdaki değeri birbirinin yerine koymak.",
      ],
      [
        "böl ve yönet",
        "divide and conquer",
        "Sorunu küçük parçalara bölüp çözümleri birleştirme yöntemi.",
      ],
      [
        "rastgele sınama",
        "randomized testing",
        "Çok sayıda rastgele girdiyle sonucu bilinen bir yöntemle karşılaştırmak.",
      ],
    ],
    hatalar: [
      [
        "l[i] = l[i+1]; l[i+1] = l[i]",
        "İlk atama eski değeri siler; iki yerde aynı değer kalır.",
        "l[i], l[i+1] = l[i+1], l[i] yaz.",
      ],
      [
        "İç döngüyü len(l)'e kadar götürmek",
        "l[i + 1] listenin dışına çıkar.",
        "Bir eksiğine kadar git.",
      ],
      [
        "Verilen listeyi habersiz değiştirmek",
        "Çağıranın listesi bozulur.",
        "Kopya üzerinde çalış ya da yerinde sıraladığını belirt.",
      ],
    ],
    gercek: [
      "Büyük dosyalar belleğe sığmayınca parçalar ayrı ayrı sıralanır, sonra birleştirilir: birleştirmeli sıralamanın aynısı.",
      "Veritabanı ORDER BY için diziniyle hazır sıralı veriyi kullanır; hiç sıralamamak en hızlı sıralamadır.",
    ],
    kavram: [
      {
        s: "Kabarcık sıralamada ilk turdan sonra kesin olan nedir?",
        d: "En büyük değer sondadır",
        y: {
          "En küçük değer baştadır":
            "Küçükler her turda yalnız bir adım sola gelir.",
          "Liste sıralıdır": "Yalnız son konum kesinleşir.",
        },
        n: "Bu yüzden iç döngü her turda kısalır.",
        i: "İlk satırda 5 nereye gitti?",
      },
      {
        s: "Birleştirmeli sıralama neden O(n log n)'dir?",
        d: "log n düzeyin her birinde n değer birleştirilir",
        y: {
          "Her değer bir kez karşılaştırılır": "O zaman O(n) olurdu.",
          "n değer n kez karşılaştırılır": "Bu kabarcık sıralamadır.",
        },
        n: "8 değer 3 düzeyde birleşir.",
        i: "Liste kaç kez ikiye bölünür?",
      },
      {
        s: "Kendi sıralamanı en güvenli nasıl sınarsın?",
        d: "Rastgele listelerde sonucu sorted ile karşılaştırarak",
        y: {
          "Bir örnek çalıştırıp bakarak":
            "Boş, tek elemanlı ve yinelenen değerli durumlar kaçar.",
          "Kodu yeniden okuyarak": "Okumak yararlıdır ama kanıt değildir.",
        },
        n: "Güvenilir bir yöntem karşılaştırma ölçütü olur.",
        i: "Doğru sonucu hangi hazır araç verir?",
      },
    ],
    cikti: [
      (r) => {
        const l = pick(r, [
          [4, 1, 3],
          [9, 2, 5],
          [7, 8, 1],
        ]);
        const s = [...l] as number[];
        for (let i = 0; i < 2; i++)
          if ((s[i] as number) > (s[i + 1] as number))
            [s[i], s[i + 1]] = [s[i + 1] as number, s[i] as number];
        return {
          k: `
          l = [${l.join(", ")}]
          for i in range(2):
              if l[i] > l[i + 1]:
                  l[i], l[i + 1] = l[i + 1], l[i]
          print(l)
          `,
          c: `[${s.join(", ")}]`,
          n: "Tek tur en büyüğü sona taşır; geri kalanı sıralanmış olmayabilir.",
          i: "İki komşu karşılaştırması yap.",
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 19)];
        return {
          k: `
          l = [${a}, ${b}]
          l[0] = l[1]
          l[1] = l[0]
          print(l)
          `,
          c: `[${b}, ${b}]`,
          n: "İlk atama eski değeri siler; ikinci atama artık yeni değeri kopyalar.",
          i: `İlk satırdan sonra ${a} nerede?`,
          t: [
            [
              `[${b}, ${a}]`,
              "Yer değiştirmek için iki atama aynı anda yapılmalıdır.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        return {
          k: `
          s = 0
          for i in range(${n} - 1):
              for j in range(i + 1, ${n}):
                  s += 1
          print(s)
          `,
          c: `${(n * (n - 1)) / 2}`,
          n: `Seçmeli sıralamanın karşılaştırma sayısı n(n - 1) / 2'dir.`,
          i: "İç döngü her turda bir kısalır.",
          t: [[`${n * n}`, "İç döngü i + 1'den başlar, baştan değil."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Komşu değerleri doğru yer değiştir.",
        k: `
        l = [8, 3]
        if l[0] ___ l[1]:
            l[0], l[1] = ___, l[0]
        print(l)
        `,
        a: [[">"], ["l[1]"]],
        c: "[3, 8]",
        n: "Sağ taraf bütünüyle hesaplanır, sonra atanır.",
        i: "Küçükten büyüğe; karşı değer.",
        t: [[0, ["<"], "Koşul yanlış olur, yer değişmez."]],
      },
      {
        s: "En küçüğün sırasını bul.",
        k: `
        l = [7, 2, 9]
        k = 0
        for j in range(1, len(l)):
            if l[j] < l[___]:
                k = ___
        print(k)
        `,
        a: [["k"], ["j"]],
        c: "1",
        n: "k, o ana kadarki en küçüğün sırasıdır.",
        i: "Değeri değil sırayı tut.",
      },
      {
        s: "Listeyi ikiye böl.",
        k: `
        l = [4, 1, 3, 2]
        o = len(l) ___ 2
        print(l[:o], l[___:])
        `,
        a: [["//"], ["o"]],
        c: "[4, 1] [3, 2]",
        n: "Dilim sınırı tam sayı olmalıdır; // tam sayı verir.",
        i: "Tam bölme; aynı sınır.",
        t: [[0, ["/"], "2.0 dilim sınırı olamaz; TypeError çıkar."]],
      },
    ],
    kaynaklar: [
      belge("howto/sorting.html", "Sıralama rehberi"),
      kitaplik("heapq.html", "heapq"),
    ],
  }),
  ders("p11-ozyineleme", {
    neden:
      "Klasörün içindeki klasör, yorumun altındaki yorum gibi derinliği bilinmeyen yapıları tek döngüyle gezmek zordur. Özyineleme, aynı işi küçülen parçaya uygular.",
    nerede:
      "Ağaç biçimli veride, klasörlerde, iç içe listelerde, bazı arama sorunlarında.",
    hedefler: [
      "Durma koşulu ve küçülen adımı ayırt eder.",
      "Çağrı yığınını adım adım izler.",
      "Tekrarlanan hesabı önbellekle azaltır; döngünün daha uygun olduğu yeri bilir.",
    ],
    on: ["p11-siralama-algoritmalari"],
    sure: 45,
    zorluk: 5,
    giris: [
      bolum(
        "Durma koşulu ve küçülen sorun",
        "Özyineli fonksiyon iki bölümden oluşur: yanıtın bilindiği en küçük durum ve sorunu küçültüp kendini çağıran adım. Her çağrı kendi yerel değişkenleriyle bekler. İzlerken yığının büyüyüp küçüldüğünü gör.",
        `
        def fakt(n):
            if n <= 1:
                return 1
            return n * fakt(n - 1)

        print(fakt(4))
        `,
        "24",
      ),
      bolum(
        "Derinliği bilinmeyen liste",
        "Eleman listeyse aynı fonksiyon onun için çağrılır; değilse sayı eklenir. Kaç kat olduğu önemli değildir.",
        `
        def topla(l):
            t = 0
            for x in l:
                t += topla(x) if isinstance(x, list) else x
            return t

        print(topla([1, [2, [3, 4]], 5]))
        `,
        "15",
      ),
    ],
    ayrinti: [
      bolum(
        "Durma koşulu yoksa",
        "Her çağrı bellekte yer tutar. Python yaklaşık 1000 iç içe çağrıdan sonra durdurur ve RecursionError verir. Bu hata çoğu zaman durma koşulunun eksik ya da hiç ulaşılmaz olduğunu gösterir.",
        `
        import sys

        def say(n):
            return say(n - 1)

        sys.setrecursionlimit(40)  # kısa izlemek için küçültüldü
        try:
            say(5)
        except RecursionError as e:
            print(type(e).__name__)
        `,
        "RecursionError",
      ),
      bolum(
        "Aynı hesabı yinelememek",
        "Fibonacci'nin yalın özyinelemesi aynı değerleri tekrar tekrar hesaplar. lru_cache sonucu saklar; çağrı sayısı üstel büyümeden doğrusala iner.",
        `
        from functools import lru_cache

        sayac = 0

        def fib(n):
            global sayac
            sayac += 1
            return n if n < 2 else fib(n - 1) + fib(n - 2)

        @lru_cache(maxsize=None)
        def hizli(n):
            return n if n < 2 else hizli(n - 1) + hizli(n - 2)

        print(fib(6), sayac)
        print(hizli(6), hizli.cache_info().misses)
        `,
        `
        8 25
        8 7
        `,
      ),
      bolum(
        "Ağacı gezmek",
        "Her klasör bir ad ve alt öğelerdir. Fonksiyon girintiyi parametreyle taşır; böylece her kat bir adım içeri yazılır.",
        `
        agac = {"belgeler": {"okul": {"ödev.txt": None}, "not.txt": None}}

        def yaz(d, kat=0):
            for ad, alt in d.items():
                print("  " * kat + ad)
                if alt:
                    yaz(alt, kat + 1)

        yaz(agac)
        `,
        `
        belgeler
          okul
            ödev.txt
          not.txt
        `,
      ),
    ],
    terimler: [
      [
        "özyineleme",
        "recursion",
        "Fonksiyonun aynı işi daha küçük parça için kendisini çağırarak yapması.",
      ],
      [
        "durma koşulu",
        "base case",
        "Yeni çağrı yapmadan yanıt veren en küçük durum.",
      ],
      [
        "çağrı yığını",
        "call stack",
        "Bitmeyi bekleyen fonksiyon çağrılarının üst üste durduğu yapı.",
      ],
      [
        "önbellekleme",
        "memoization",
        "Hesaplanan sonucu saklayıp aynı girdide yeniden kullanma.",
      ],
    ],
    hatalar: [
      [
        "Kendini çağırıp sonucu döndürmemek",
        "return yazılmazsa None gelir.",
        "return n * fakt(n - 1) yaz.",
      ],
      [
        "Durma koşulunu yalnız n == 0 yapmak",
        "Eksi ya da kesirli değer koşulu atlar.",
        "n <= 0 gibi kapsayan koşul yaz.",
      ],
      [
        "Uzun listeyi özyinelemeyle gezmek",
        "Derinlik sınırı aşılır.",
        "Düz tekrarda döngü kullan.",
      ],
    ],
    gercek: [
      "Disk çözümleyici her klasörün boyutunu alt klasörlerinin toplamı olarak özyinelemeyle bulur.",
      "Forum sayfası yorumların yanıtlarını, onların yanıtlarını aynı fonksiyonla çizer.",
    ],
    kavram: [
      {
        s: "fakt(4) hesaplanırken aynı anda en çok kaç fakt çağrısı açıktır?",
        d: "4",
        y: {
          "1": "Her çağrı, altındaki bitene kadar bekler.",
          "24": "24 sonuçtur, çağrı sayısı değil.",
        },
        n: "fakt(4), fakt(3), fakt(2), fakt(1).",
        i: "Hangi çağrıda durma koşulu sağlanır?",
      },
      {
        s: "Hangi iş özyinelemeye en uygundur?",
        d: "Kaç kat iç içe olduğu bilinmeyen klasörleri gezmek",
        y: {
          "1'den 100.000'e saymak": "Düz tekrar; derinlik sınırını da aşar.",
          "Listenin ilk elemanını almak": "Tekrar gerektirmez.",
        },
        n: "Yapının kendisi özyineliyse yöntem de doğal olur.",
        i: "Hangisinin içinde aynı türden parça var?",
      },
      {
        s: "lru_cache neden işe yaradı?",
        d: "Aynı girdi ikinci kez hesaplanmadığı için",
        y: {
          "Çağrıları aynı anda çalıştırdığı için":
            "Sıra değişmez; yalnız sonuç saklanır.",
          "Durma koşulunu kaldırdığı için": "Koşul aynı duruyor.",
        },
        n: "Yan etkisi olmayan fonksiyonlarda güvenlidir.",
        i: "25 ile 7 arasındaki fark nereden geldi?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 3, 6);
        return {
          k: `
          def f(n):
              if n == 0:
                  return 0
              return n + f(n - 1)

          print(f(${n}))
          `,
          c: `${(n * (n + 1)) / 2}`,
          n: `1 ile ${n} arasındaki sayılar, iki uç da dahil, toplanır.`,
          i: "Çağrıları alt alta yaz.",
          t: [["0", "0 yalnız en içteki çağrının sonucudur."]],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        const asagi = Array.from({ length: n }, (_, i) => n - i);
        return {
          k: `
          def f(n):
              if n == 0:
                  return
              print(n, end=" ")
              f(n - 1)
              print(n, end=" ")

          f(${n})
          `,
          c: [...asagi, ...[...asagi].reverse()].join(" "),
          n: "Çağrıdan sonraki satır, içteki çağrı bitince çalışır; sayılar ters sırayla geri gelir.",
          i: "İkinci print ne zaman çalışır?",
          t: [[asagi.join(" "), "Her çağrı dönüşte bir kez daha yazar."]],
        };
      },
      (r) => {
        const [a, b, c] = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          def derinlik(l):
              if not isinstance(l, list):
                  return 0
              return 1 + max(derinlik(x) for x in l)

          print(derinlik([${a}, [${b}, [${c}]]]))
          `,
          c: "3",
          n: "Her liste bir kat ekler; en derindeki yol sayılır.",
          i: "Kaç köşeli ayraç iç içe?",
          t: [["2", "En dıştaki liste de bir kattır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Durma koşulunu ve küçülen çağrıyı yaz.",
        k: `
        def us(a, n):
            if n == ___:
                return 1
            return a * us(a, ___)

        print(us(2, 5))
        `,
        a: [["0"], ["n - 1", "n-1"]],
        c: "32",
        n: "a üzeri 0 birdir; üs her adımda bir azalır.",
        i: "En küçük üs; bir eksiği.",
        t: [[0, ["1"], "a üzeri 1 için 1 dönerdi; sonuç yarıya düşer: 16."]],
      },
      {
        s: "Metni ters çevir.",
        k: `
        def ters(s):
            if len(s) <= 1:
                ___ s
            return ters(s[___:]) + s[0]

        print(ters("kod"))
        `,
        a: [["return"], ["1"]],
        c: "dok",
        n: "İlk harf sona, geri kalanın tersi başa gelir.",
        i: "En küçük durumda metnin kendisi döner.",
      },
      {
        s: "Tekrarlanan hesabı sakla.",
        k: `
        from functools import ___

        @lru_cache(maxsize=None)
        def fib(n):
            return n if n < 2 else fib(n - 1) + fib(___)

        print(fib(30))
        `,
        a: [["lru_cache"], ["n - 2", "n-2"]],
        c: "832040",
        n: "Her terim önceki ikisinin toplamıdır.",
        i: "Bezeyicinin adı; iki önceki.",
      },
    ],
    kaynaklar: [
      kitaplik("functools.html#functools.lru_cache", "lru_cache"),
      kitaplik("exceptions.html#RecursionError", "RecursionError"),
    ],
  }),
  ders("p11-duzenli-ifadeler", {
    neden:
      "“Satırdaki telefon numarasını bul” işi split ile yapılamaz; yeri ve çevresi değişir. Düzenli ifade, aranan metnin biçimini tarif eder.",
    nerede:
      "Günlük dosyası incelerken, form denetlerken, toplu metin düzeltirken.",
    hedefler: [
      "Rakam, tekrar ve grup içeren desen yazar.",
      "search, findall ve sub arasından seçim yapar.",
      "Açgözlü eşleşmeyi tanır; ne zaman metin yöntemine döneceğini bilir.",
    ],
    on: ["p11-ozyineleme", "p05-metin-yontemleri"],
    sure: 45,
    zorluk: 4,
    giris: [
      bolum(
        "Deseni tarif et",
        "\\d bir rakam, + bir ya da daha çok, {2} tam iki kez demektir. Desenin başına r koy; ters bölüler Python'a değil desene ulaşsın. search ilk eşleşmeyi verir, bulamazsa None döner.",
        `
        import re

        s = "Sipariş 1042, teslim 05.03.2026"
        e = re.search(r"\\d{2}\\.\\d{2}\\.\\d{4}", s)
        print(e.group())
        print(re.findall(r"\\d+", s))
        print(re.search(r"iade", s))
        `,
        `
        05.03.2026
        ['1042', '05', '03', '2026']
        None
        `,
      ),
      bolum(
        "Gruplarla parça almak",
        "Yuvarlak ayraç, eşleşmenin içinden parça alır. (?P<ad>…) yazarsan parçaya adıyla ulaşırsın.",
        `
        import re

        satir = "12:40 HATA baglanti koptu"
        d = re.match(r"(?P<saat>\\d\\d:\\d\\d) (?P<tur>\\w+) (?P<ileti>.*)", satir)
        print(d["saat"], d["tur"])
        print(d["ileti"])
        `,
        `
        12:40 HATA
        baglanti koptu
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Sık kullanılan işaretler",
        "Desenin tamamını ezberlemek gerekmez; bu on işaret günlük işlerin çoğuna yeter.",
        undefined,
        undefined,
        tablo(
          ["İşaret", "Anlamı"],
          ["\\d  \\w  \\s", "rakam; harf, rakam ya da alt çizgi; boşluk"],
          [".", "satır sonu dışında herhangi bir karakter"],
          ["+  *  ?", "bir ya da çok; sıfır ya da çok; sıfır ya da bir"],
          ["{2,4}", "en az 2, en çok 4 kez"],
          ["[abc]  [^abc]", "bunlardan biri; bunların dışında biri"],
          ["^  $", "metnin başı; metnin sonu"],
          ["\\.", "noktanın kendisi"],
        ),
      ),
      bolum(
        "Açgözlü eşleşme",
        "* ve + alabildiği kadar uzun alır. Sonuna ? koyarsan en kısa eşleşmeyi verir.",
        `
        import re

        s = "<b>bir</b> <b>iki</b>"
        print(re.findall(r"<b>.*</b>", s))
        print(re.findall(r"<b>(.*?)</b>", s))
        `,
        `
        ['<b>bir</b> <b>iki</b>']
        ['bir', 'iki']
        `,
      ),
      bolum(
        "Değiştirmek ve denetlemek",
        "sub eşleşenleri değiştirir; \\1 ilk grubu geri koyar. Bir değerin tamamen desene uyduğunu denetlemek için fullmatch kullan; search yalnız bir yerinde geçmesine bakar.",
        `
        import re

        print(re.sub(r"(\\d{4}) \\d{4} \\d{4} (\\d{4})", r"\\1 **** **** \\2", "1111 2222 3333 4444"))
        for k in ["AB-123", "xAB-1234"]:
            print(bool(re.search(r"[A-Z]{2}-\\d{3}", k)), bool(re.fullmatch(r"[A-Z]{2}-\\d{3}", k)))
        `,
        `
        1111 **** **** 4444
        True True
        True False
        `,
      ),
    ],
    terimler: [
      [
        "düzenli ifade",
        "regular expression",
        "Aranan metnin biçimini işaretlerle tarif eden desen.",
      ],
      [
        "yakalama grubu",
        "capturing group",
        "Eşleşmenin yuvarlak ayraçla ayrılan ve ayrıca alınabilen parçası.",
      ],
      [
        "açgözlü eşleşme",
        "greedy matching",
        "Desenin alabildiği en uzun metni alması.",
      ],
    ],
    hatalar: [
      [
        "Deseni r'siz yazmak",
        "\\b gibi işaretler Python kaçışına dönüşür.",
        "Her desende r'...' kullan.",
      ],
      [
        "Sonucu denetlemeden .group() çağırmak",
        "Eşleşme yoksa None gelir; AttributeError çıkar.",
        "Önce if e: ile bak.",
      ],
      [
        "Noktayı kaçışsız yazmak",
        ". her karaktere uyar; 05x03 de kabul edilir.",
        "Noktayı \\. diye kaçışla yaz.",
      ],
    ],
    gercek: [
      "Destek ekibi 200 MB günlükten yalnız HATA satırlarının saatini çıkarır ve saat başına sayar.",
      "Ekran görüntüsü paylaşmadan önce betik, kart numaralarının ortasını yıldızlar.",
    ],
    kavram: [
      {
        s: "re.search eşleşme bulamazsa ne döner?",
        d: "None",
        y: {
          "Boş metin": "Boş metin geçerli bir eşleşme olabilir.",
          "-1": "-1 find yönteminin sonucudur.",
        },
        n: "Bu yüzden .group() öncesinde denetlenir.",
        i: "“iade” aranınca ne yazdı?",
      },
      {
        s: "Posta kodunun tam 5 rakam olduğunu hangisi denetler?",
        d: "re.fullmatch(r'\\d{5}', s)",
        y: {
          "re.search(r'\\d{5}', s)":
            "7 rakamlı metnin içinde de 5 rakam bulur.",
          "re.findall(r'\\d', s)": "Rakamları listeler, uzunluğu denetlemez.",
        },
        n: "fullmatch metnin tamamının uymasını ister.",
        i: "Baştan sona uyma koşulu.",
      },
      {
        s: "'elma' in metin yetiyorken düzenli ifade yazmak?",
        d: "Gereksizdir; metin yöntemi daha okunurdur",
        y: {
          "Her zaman daha iyidir": "Basit aramada yalnız karmaşıklık ekler.",
          "Daha doğru sonuç verir": "Sabit metin için sonuç aynıdır.",
        },
        n: "Desen, biçim değişkense gereklidir.",
        i: "Aranan şey değişiyor mu?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 10, 99), int(r, 100, 999)];
        return {
          k: `
          import re
          print(re.findall(r"\\d+", "a${a}b${b}"))
          `,
          c: `['${a}', '${b}']`,
          n: "Yan yana rakamlar tek eşleşmedir ve sonuç metindir.",
          i: "+ olmasaydı ne olurdu?",
          t: [[`[${a}, ${b}]`, "findall metin verir; sayı için int gerekir."]],
        };
      },
      (r) => {
        const s = pick(r, ["AB12", "XY7", "K99"]);
        return {
          k: `
          import re
          e = re.fullmatch(r"([A-Z]+)(\\d+)", "${s}")
          print(e[2], e[1])
          `,
          c: `${s.replace(/[A-Z]/g, "")} ${s.replace(/\d/g, "")}`,
          n: "Gruplar soldan sağa 1'den numaralanır.",
          i: "İkinci ayraç neyi alıyor?",
          t: [
            [
              `${s.replace(/\d/g, "")} ${s.replace(/[A-Z]/g, "")}`,
              "Önce ikinci grup yazdırılıyor.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          import re
          s = "(${n}) ve (${n + 1})"
          print(len(re.findall(r"\\(.*\\)", s)), len(re.findall(r"\\(.*?\\)", s)))
          `,
          c: "1 2",
          n: "Açgözlü desen ilk ayraçtan son ayraca kadar alır; ? ile en kısa eşleşmeler ayrılır.",
          i: ".* nerede durur?",
          t: [["2 2", "İlk desen açgözlüdür, ikisini birden alır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Bütün sayıları bul.",
        k: `
        import re
        print(re.___(r"\\d___", "3 elma 12 armut"))
        `,
        a: [["findall"], ["+"]],
        c: "['3', '12']",
        n: "findall hepsini verir, + rakamları birleştirir.",
        i: "Hepsini bul; bir ya da çok.",
        t: [[1, ["?"], "Rakamlar tek tek ayrılır."]],
      },
      {
        s: "Fazla boşlukları teke indir.",
        k: `
        import re
        print(re.___(r"\\___+", " ", "çok   boş   yer"))
        `,
        a: [["sub"], ["s"]],
        c: "çok boş yer",
        n: "\\s boşluk karakterleridir; sub eşleşeni değiştirir.",
        i: "Yerine koy; space.",
        t: [[1, ["w"], "Harfler silinir, boşluklar kalır."]],
      },
      {
        s: "Eşleşme yoksa çökme.",
        k: `
        import re
        e = re.search(r"\\d", "yok")
        print(e.group() ___ e ___ "bulunamadı")
        `,
        a: [["if"], ["else"]],
        c: "bulunamadı",
        n: "None yanlış sayılır; group çağrılmaz.",
        i: "Tek satırda koşullu seçim.",
      },
    ],
    kaynaklar: [
      kitaplik("re.html", "re"),
      belge("howto/regex.html", "Düzenli ifade rehberi"),
    ],
  }),
  ders("p11-otomasyon-betigi", {
    neden:
      "Her hafta elle yapılan on dakikalık iş, bir kez yazılan betikle saniyelere iner. Bu ders öğrendiklerini tek bir kullanışlı programda birleştirir.",
    nerede:
      "Rapor çıkarma, dosya düzenleme, kayıt inceleme gibi yinelenen her işte.",
    hedefler: [
      "İşi oku, işle, yaz adımlarına ayırır.",
      "Komut satırı değerlerini argparse ile alır.",
      "Betiği güvenle yeniden çalıştırılabilir yapar ve test eder.",
    ],
    on: ["p11-duzenli-ifadeler", "p07-csv"],
    sure: 50,
    zorluk: 5,
    giris: [
      bolum(
        "Oku, işle, yaz",
        "Dosyayla uğraşan bölümü hesaptan ayır. Hesap fonksiyonu yalnız liste alıp sözlük döndürürse dosya olmadan test edilir ve başka kaynakla da çalışır.",
        `
        import csv
        from collections import defaultdict
        from pathlib import Path

        def oku(yol):
            with open(yol, encoding="utf-8", newline="") as d:
                return list(csv.DictReader(d))

        def ozetle(satirlar):
            t = defaultdict(float)
            for s in satirlar:
                t[s["tur"]] += float(s["tutar"])
            return dict(t)

        def rapor(ozet):
            return "\\n".join(f"{k:<8}{v:>8.2f}" for k, v in sorted(ozet.items()))

        Path("h.csv").write_text("tur,tutar\\nmarket,120.5\\nulaşım,40\\nmarket,30\\n", encoding="utf-8")
        print(rapor(ozetle(oku("h.csv"))))
        `,
        `
        market    150.50
        ulaşım     40.00
        `,
      ),
      bolum(
        "Komut satırından değer almak",
        "argparse gereken değerleri tanımlar, yardım metnini kendisi üretir ve eksik değerde anlaşılır ileti verir. Gerçek kullanımda parse_args() boş çağrılır ve komut satırını okur; burada denemek için liste veriyoruz.",
        `
        import argparse

        p = argparse.ArgumentParser(description="Harcama özeti")
        p.add_argument("dosya")
        p.add_argument("--en-az", type=float, default=0)
        p.add_argument("--dene", action="store_true")

        a = p.parse_args(["h.csv", "--en-az", "50"])
        print(a.dosya, a.en_az, a.dene)
        `,
        "h.csv 50.0 False",
      ),
    ],
    ayrinti: [
      bolum(
        "Yeniden çalıştırılabilir olmak",
        "Betik yarıda kesilip yeniden başlatılabilir. İkinci çalıştırma aynı işi iki kez yapmamalıdır: hedef varsa atla, yazarken önce geçici dosyaya yaz, sonra adını değiştir.",
        `
        from pathlib import Path

        def arsivle(kaynak, hedef):
            hedef.mkdir(exist_ok=True)
            tasinan = 0
            for p in sorted(kaynak.glob("*.log")):
                if (hedef / p.name).exists():
                    continue
                p.rename(hedef / p.name)
                tasinan += 1
            return tasinan

        for ad in ["a.log", "b.log"]:
            Path(ad).write_text("x")
        print(arsivle(Path("."), Path("arsiv")), arsivle(Path("."), Path("arsiv")))
        `,
        "2 0",
      ),
      bolum(
        "Çıkış kodu",
        "Betiği başka program ya da zamanlayıcı çağırıyorsa başarıyı çıkış kodundan anlar: 0 başarılı, başka sayı başarısız demektir. sys.exit(1) bunu bildirir.",
        `
        import sys

        def main(satirlar):
            if not satirlar:
                print("Dosyada kayıt yok")
                return 1
            print(len(satirlar), "kayıt işlendi")
            return 0

        try:
            sys.exit(main([]))
        except SystemExit as e:
            print("çıkış kodu", e.code)
        `,
        `
        Dosyada kayıt yok
        çıkış kodu 1
        `,
      ),
      bolum(
        "Bitirme listesi",
        "Kullanıma vermeden önce: hesap fonksiyonlarının testi var mı, boş ve bozuk dosyada ne yapıyor, silme ve taşıma için deneme kipi var mı, yolu ve dosya adını kodun içine mi yazdın, bir ay sonra nasıl çalıştırılacağını hatırlatan bir belge metni var mı? Python ortamında ek paket gerekiyorsa python -m venv ile projeye özel ortam kurulur.",
      ),
    ],
    terimler: [
      [
        "betik",
        "script",
        "Belirli bir işi baştan sona yapan, doğrudan çalıştırılan küçük program.",
      ],
      [
        "komut satırı değeri",
        "command-line argument",
        "Program başlatılırken adından sonra yazılan değer.",
      ],
      [
        "yinelenebilir işlem",
        "idempotent operation",
        "İkinci kez çalıştırılınca sonucu değiştirmeyen işlem.",
      ],
      [
        "sanal ortam",
        "virtual environment",
        "Projeye özel Python paketlerinin ayrı tutulduğu klasör.",
      ],
    ],
    hatalar: [
      [
        "Yolu kodun içine yazmak",
        "Betik yalnız senin bilgisayarında çalışır.",
        "Yolu komut satırından al.",
      ],
      [
        "Hesap ile dosya okumayı aynı fonksiyona koymak",
        "Test için gerçek dosya gerekir.",
        "Hesap yalnız veri alsın.",
      ],
      [
        "Hata olunca 0 ile çıkmak",
        "Zamanlayıcı işi başarılı sanır.",
        "sys.exit(1) ile bildir.",
      ],
    ],
    gercek: [
      "Muhasebe her pazartesi banka dökümünü klasöre bırakır; betik türlere göre özet çıkarıp raporlar klasörüne yazar.",
      "Sunucu gece eski günlükleri arşivler; elektrik kesilip yeniden başlasa da hiçbir dosya iki kez taşınmaz.",
    ],
    kavram: [
      {
        s: "ozetle fonksiyonunun dosya yolu değil liste alması ne kazandırır?",
        d: "Dosya olmadan test edilebilir",
        y: {
          "Daha az bellek kullanır": "Satırlar yine listede durur.",
          "Dosya hatasını önler": "Hata okuma adımında kalır, yok olmaz.",
        },
        n: "Hesap, verinin nereden geldiğini bilmemelidir.",
        i: "Test için ne hazırlamak gerekirdi?",
      },
      {
        s: "Betik ikinci kez çalışınca 0 dosya taşıdı. Bu neyi gösterir?",
        d: "Güvenle yeniden çalıştırılabildiğini",
        y: {
          "Bozuk olduğunu": "Taşınacak dosya kalmamıştı.",
          "Dosyaların silindiğini": "Dosyalar arşiv klasöründe duruyor.",
        },
        n: "Yarıda kalan iş kaldığı yerden tamamlanır.",
        i: "İlk çalıştırma ne yaptı?",
      },
      {
        s: "Çıkış kodu 1 ne anlatır?",
        d: "İşin başarısız bittiğini",
        y: {
          "Bir kayıt işlendiğini": "Kod sayı değil durum bildirir.",
          "Başarılı bittiğini": "Başarı 0 ile bildirilir.",
        },
        n: "Zamanlayıcı buna bakarak uyarı gönderir.",
        i: "Hangi sayı “sorun yok” demek?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b, c] = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          from collections import defaultdict
          t = defaultdict(int)
          for tur, n in [("x", ${a}), ("y", ${b}), ("x", ${c})]:
              t[tur] += n
          print(dict(t))
          `,
          c: `{'x': ${a + c}, 'y': ${b}}`,
          n: "Aynı türdeki tutarlar tek anahtarda toplanır.",
          i: "x kaç kez geçiyor?",
          t: [
            [`{'x': ${c}, 'y': ${b}}`, "+= eski değere ekler, yerine geçmez."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          import argparse
          p = argparse.ArgumentParser()
          p.add_argument("--kac", type=int, default=1)
          p.add_argument("--sessiz", action="store_true")
          a = p.parse_args(["--kac", "${n}"])
          print(a.kac + 1, a.sessiz)
          `,
          c: `${n + 1} False`,
          n: "type=int değeri çevirir; verilmeyen seçenek False kalır.",
          i: "--sessiz yazıldı mı?",
          t: [
            [`${n + 1} True`, "store_true ancak seçenek yazılırsa True olur."],
          ],
        };
      },
      (r) => {
        const l = pick(r, [["a", "b"], ["a", "b", "c"], ["a"]]);
        return {
          k: `
          yapilan = set()

          def isle(l):
              n = 0
              for x in l:
                  if x in yapilan:
                      continue
                  yapilan.add(x)
                  n += 1
              return n

          print(isle([${l.map((x) => `"${x}"`).join(", ")}]), isle(["a", "z"]))
          `,
          c: `${l.length} 1`,
          n: "İkinci çağrıda a daha önce yapıldığı için atlanır, yalnız z işlenir.",
          i: "a ikinci kez sayılır mı?",
          t: [[`${l.length} 2`, "Yapılan iş yinelenmez."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Seçimlik sayı değeri tanımla.",
        k: `
        import argparse
        p = argparse.ArgumentParser()
        p.___("--yil", type=___, default=2026)
        print(p.parse_args([]).yil)
        `,
        a: [["add_argument"], ["int"]],
        c: "2026",
        n: "add_argument beklenen değeri tanımlar, type çevirir.",
        i: "Değer ekle; tam sayı.",
      },
      {
        s: "Zaten taşınanı atla.",
        k: `
        yapilan = {"a"}
        for x in ["a", "b"]:
            if x in yapilan:
                ___
            print("işlendi", x)
        `,
        a: [["continue"]],
        c: "işlendi b",
        n: "continue sonraki tura geçer.",
        i: "Turu atlayan sözcük.",
        t: [
          [0, ["break"], "Döngü tamamen biter, b işlenmez."],
          [0, ["pass"], "Hiçbir şey yapmaz; a da işlenir."],
        ],
      },
      {
        s: "Başarısızlığı bildir.",
        k: `
        import sys
        try:
            sys.___(1)
        except SystemExit as e:
            print(e.___)
        `,
        a: [["exit"], ["code"]],
        c: "1",
        n: "exit programı verilen kodla bitirir.",
        i: "Çıkış; kod.",
      },
    ],
    kaynaklar: [
      kitaplik("argparse.html", "argparse"),
      kitaplik("venv.html", "venv: sanal ortam"),
      kitaplik("sys.html#sys.exit", "sys.exit"),
    ],
  }),
);
