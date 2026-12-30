import {
  bolum,
  ders,
  dersler,
  int,
  pick,
  say,
  sparkfun,
  tablo,
  UNO,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("e04-dijital-ve-analog", {
    neden:
      "Bilgisayar yalnız sayılarla çalışır; dünya ise kesintisiz değişir. Kartın bir gerilimi nasıl 1, 0 ya da 512 gibi bir sayıya çevirdiğini bilmeden okuduğun değer anlam kazanmaz.",
    nerede:
      "Dijital saatte, ses kaydında, buton okurken ve Arduino’nun A0 girişinde.",
    hedefler: [
      "Dijital ile analog sinyali ayırmak",
      "Gerilimi analogRead sayısına ve geriye çevirmek",
      "Bit sayısı ile basamak sayısı arasındaki ilişkiyi kurmak",
    ],
    on: ["e03-sensorler"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum("Merdiven ve rampa", [
        "Analog sinyal rampa gibidir: iki değer arasındaki her noktada durabilir. Dijital sinyal merdivendir: yalnız basamaklarda durur.",
        "En sade dijital sinyalin iki basamağı vardır: LOW (0) ve HIGH (1). Uno’da 0 volta yakın olan LOW, 5 volta yakın olan HIGH sayılır.",
      ]),
      bolum(
        "Aradaki gerilim ne olur?",
        "Kart kesin bir sınır değil, iki bölge kullanır. Aradaki bölgede sonuç belirsizdir; devre orada durmamalıdır.",
        tablo(
          ["Gerilim (5 V’luk Uno)", "Okunan"],
          ["1,5 V ve altı", "LOW"],
          ["1,5 V ile 3 V arası", "Belirsiz"],
          ["3 V ve üstü", "HIGH"],
        ),
      ),
      bolum(
        "Gerilimden sayıya",
        [
          "Uno’nun A0–A5 girişlerinde analog-dijital çevirici vardır. 0–5 voltu 1024 basamağa böler ve 0 ile 1023 arasında bir sayı verir.",
          "Sayı ≈ gerilim / 5 × 1023. 2,5 volt yaklaşık 511 okunur. Potansiyometreyi çevirip orta ucun gerilimini izle; kart bunu sayıya çevirecek.",
        ],
        { sahne: "gerilim-bolucu" },
      ),
    ],
    ayrinti: [
      bolum("Bit ve basamak", [
        "Bir bit iki değer alır. Her yeni bit olasılıkları ikiye katlar: 2 bit 4, 8 bit 256, 10 bit 1024 değer.",
        "Uno 10 bit okur: 5 / 1024 ≈ 0,005 volt, yani yaklaşık 5 milivoltluk basamaklar. Bundan küçük değişim görünmez.",
      ]),
      bolum("Sayıdan gerilime", [
        "Programda ters yönde hesap yaparsın: gerilim = okunan × 5.0 / 1023.0. 205 okunduysa 205 × 5 / 1023 ≈ 1,0 volt.",
        "Noktalı yazmak önemlidir. C++’ta 205 * 5 / 1023 tam sayılarla yapılır ve sonuç 1 olur; 300 * 5 / 1023 de 1 olur, oysa gerçek değer 1,47’dir.",
      ]),
      bolum("Neden dijital tercih edilir?", [
        "Uzun kabloda analog sinyal biraz değişir ve gerçek değeri bozulur. Dijital sinyal de değişir ama HIGH yine HIGH olarak okunur.",
        "Bu dayanıklılık, bilgisayarların iki basamakla çalışmasının temel nedenidir. Assembly 8086 eğitiminde gördüğün 0 ve 1’ler bu iki gerilim bölgesidir.",
      ]),
    ],
    terimler: [
      ["analog", "analog", "İki değer arasında kesintisiz değişebilen sinyal."],
      [
        "dijital",
        "digital",
        "Yalnız belirli basamakları alan sinyal; en sadesi 0 ve 1.",
      ],
      [
        "analog-dijital çevirici",
        "analog-to-digital converter",
        "Gerilimi sayıya çeviren devre; ADC diye yazılır.",
      ],
      [
        "çözünürlük",
        "resolution",
        "Çeviricinin ayırabildiği basamak sayısı ya da bit sayısı.",
      ],
    ],
    hatalar: [
      [
        "analogRead sonucunu volt sanmak",
        "Dönen sayı 0 ile 1023 arasındaki basamaktır; 512 volt anlamına gelmez.",
        "Gerilim istiyorsan 5.0 / 1023.0 ile çarp.",
      ],
      [
        "Uno’nun girişine 5 volttan fazlasını vermek",
        "Girişin koruması küçük akımlar içindir; 9 volt bacağı bozar.",
        "Yüksek gerilimi önce bölücüyle 5 voltun altına indir.",
      ],
      [
        "Hesabı yalnız tam sayılarla yapmak",
        "C++ iki tam sayının bölümünde kesri atar.",
        "5.0 ve 1023.0 yaz.",
      ],
    ],
    gercek: [
      "Müzik kaydında mikrofonun gerilimi saniyede 44.100 kez 16 bitlik sayıya çevrilir; CD’deki ses bu sayılardır.",
      "Fabrikadaki basınç sensörleri 0–10 volt verir; kart girişinden önce iki dirençle 5 voltun altına indirilir.",
    ],
    kavram: [
      {
        s: "Hangisi doğası gereği analogdur?",
        d: "Odanın sıcaklığı",
        y: {
          "Butonun basılı olup olmaması": "Yalnız iki durum vardır.",
          "Kapının açık olması": "Açık ya da kapalı: iki değer.",
          "Zarın üst yüzü": "Altı ayrı değer; ara değer yok.",
        },
        n: "Sıcaklık 21,3 ile 21,4 arasında her değeri alabilir.",
        i: "Ara değer alabilen hangisi?",
      },
      {
        s: "10 bitlik çevirici yerine 12 bitlik kullandın. Ne değişir?",
        d: "Basamaklar küçülür, daha ince değişimi görürsün",
        y: {
          "Daha yüksek gerilim ölçersin":
            "Bit sayısı ölçülebilecek en yüksek gerilimi değiştirmez.",
          "Ölçüm hızlanır": "Genellikle yavaşlar; asıl kazanç inceliktir.",
          "Sensör daha doğru olur": "Sensörün kendi payı değişmez.",
        },
        n: "12 bit 4096 basamaktır; aynı aralık dört kat ince bölünür.",
        i: "Cetveldeki çizgilerin sıklaşmasını düşün.",
      },
      {
        s: "Dijital girişe 2,2 volt geldi. Program ne okur?",
        d: "Belirsiz: 0 da 1 de olabilir",
        y: {
          "Her zaman 0": "LOW bölgesi 1,5 voltun altındadır.",
          "Her zaman 1": "HIGH için yaklaşık 3 volt gerekir.",
          "0,44": "Dijital giriş ara değer döndürmez.",
        },
        n: "Bu gerilim iki bölgenin arasındadır; devre böyle bir değerde bırakılmaz.",
        i: "İki bölgenin sınırlarına bak.",
      },
    ],
    cikti: [
      (r) => {
        const v = pick(r, [0, 1, 2, 2.5, 3, 4, 5]);
        const c = Math.floor((v * 1023) / 5);
        return {
          s: "analogRead ne döndürür? Kesirli kısmı atarak tam sayı yaz.",
          k: `A0’daki gerilim = ${say(v)} V\nsayı = gerilim * 1023 / 5`,
          c: String(c),
          n: `${say(v)} × 1023 / 5 = ${say((v * 1023) / 5)}; tam kısmı ${c}.`,
          i: "5 volt 1023 okunur.",
        };
      },
      (r) => {
        const b = int(r, 3, 12);
        return {
          s: `Bu kadar bit kaç ayrı değer gösterir? ${YALNIZ}`,
          k: `bit sayısı = ${b}`,
          c: String(2 ** b),
          n: `Her bit olasılıkları ikiye katlar: 2 üssü ${b} = ${2 ** b}.`,
          i: "1 bit 2, 2 bit 4, 3 bit 8…",
          t: [
            [
              String(2 * b),
              "İkiyle çarptın; her bit için ikiye katlaman gerekir.",
            ],
          ],
        };
      },
      (r) => {
        const v = pick(r, [0.4, 1.2, 3.6, 4.5, 4.9]);
        return {
          s: "Dijital girişte ne okunur? HIGH ya da LOW yaz.",
          k: `Bacaktaki gerilim = ${say(v)} V`,
          c: v < 1.5 ? "LOW" : "HIGH",
          n: v < 1.5 ? "1,5 voltun altı LOW’dur." : "3 voltun üstü HIGH’tır.",
          i: "Sınırlar: 1,5 V ve 3 V.",
        };
      },
    ],
    bosluk: [
      {
        s: "Uno için tamamla.",
        k: "analogRead en küçük: 0\nanalogRead en büyük: ___\nBit sayısı: ___",
        a: [["1023", "1.023"], ["10"]],
        c: "1023, 10 bit",
        n: "10 bit 1024 değer eder; sayma 0’dan başladığı için en büyüğü 1023’tür.",
        i: "0 da bir değerdir.",
        t: [
          [
            0,
            ["1024"],
            "1024 değer sayısıdır; 0’dan başlayınca sonuncusu bir eksiktir.",
          ],
        ],
      },
      {
        s: "Kesirli sonuç için tamamla.",
        k: "float volt = okunan * ___ / 1023.0;",
        a: [["5.0", "5.0f"]],
        c: "float volt = okunan * 5.0 / 1023.0;",
        n: "5.0 ondalıklı sayı olduğu için işlem kesirli yapılır.",
        i: "Uno’nun besleme gerilimi, noktalı.",
        t: [[0, ["3.3"], "Uno varsayılan olarak 5 volta göre ölçer."]],
      },
      {
        s: "analog ya da dijital yaz.",
        k: "Potansiyometrenin çıkışı: ___\nButonun durumu: ___",
        a: [["analog"], ["dijital"]],
        c: "analog, dijital",
        n: "Potansiyometre ara değerleri de verir; buton yalnız iki durum.",
        i: "Ara değeri olan hangisi?",
      },
    ],
    kaynaklar: [
      sparkfun("analog-vs-digital", "Analog vs. Digital"),
      sparkfun("analog-to-digital-conversion", "Analog to Digital Conversion"),
      sparkfun("logic-levels", "Logic Levels"),
    ],
  }),
  ders("e04-mantik-kapilari", {
    neden:
      "Bütün işlemciler çok sayıda basit kapıdan kurulur. VE, VEYA ve DEĞİL’i anlayınca hem if koşulların netleşir hem de Assembly’de gördüğün AND ve OR komutlarının neden var olduğunu bilirsin.",
    nerede:
      "Asansörün güvenlik devresinde, işlemcinin toplama biriminde ve programlardaki koşullarda.",
    hedefler: [
      "VE, VEYA, DEĞİL kapılarının sonuç tablolarını yazmak",
      "Anahtarlarla VE ve VEYA kurmak",
      "Kapıları C++ koşullarıyla eşleştirmek",
    ],
    on: ["e02-paralel-baglanti", "e04-dijital-ve-analog"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum(
        "Anahtarla mantık",
        [
          "Seri iki anahtarda LED yalnız ikisi de kapalıyken yanar: bu VE işlemidir. Paralel iki anahtarda biri yeter: bu VEYA işlemidir.",
          "Aşağıda dört anahtarı deneyip iki LED’in ne zaman yandığını yaz.",
        ],
        { sahne: "mantik-kapilari" },
      ),
      bolum(
        "Sonuç tabloları",
        "Girişlerin her olası birleşimi için çıkışı yazan tabloya doğruluk tablosu denir.",
        tablo(
          ["A", "B", "A VE B", "A VEYA B", "A ÖZEL VEYA B"],
          ["0", "0", "0", "0", "0"],
          ["0", "1", "0", "1", "1"],
          ["1", "0", "0", "1", "1"],
          ["1", "1", "1", "1", "0"],
        ),
      ),
      bolum("DEĞİL kapısı", [
        "DEĞİL kapısının tek girişi vardır ve onu çevirir: 0 ise 1, 1 ise 0 verir.",
        "VE’nin çıkışına DEĞİL eklenince VE-DEĞİL (NAND) olur. Yalnız NAND kullanarak bütün öteki kapılar kurulabilir; üretimde bu yüzden çok kullanılır.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Kapı, koşul ve komut",
        "Aynı işlem üç yerde üç yazılışla karşına çıkar.",
        tablo(
          ["Kapı", "C++ koşulu", "Bit işlemi (C++)", "8086 komutu"],
          ["VE", "a && b", "a & b", "AND"],
          ["VEYA", "a || b", "a | b", "OR"],
          ["DEĞİL", "!a", "~a", "NOT"],
          ["ÖZEL VEYA", "a != b (true/false için)", "a ^ b", "XOR"],
        ),
      ),
      bolum("İki sayıyı kapılarla toplamak", [
        "Tek bitlik iki sayıyı topla: 1 + 1 = 10 (ikilik). Sonuç biti ÖZEL VEYA, elde biti VE kapısının çıkışıdır.",
        "Bu iki kapılık düzene yarım toplayıcı denir. Birkaç tanesi yan yana gelince 8 ya da 16 bitlik toplama yapılır; 8086’nın ADD komutunun arkasında bu fikir vardır.",
      ]),
      bolum("Gerçek hayatta koşul kurmak", [
        "Cümleyi önce Türkçe kur: “Kapı kapalı VE düğmeye basılmışsa asansör kalksın.” Bağlaç hangi kapıyı kullanacağını söyler.",
        "“Kapı açık VEYA aşırı yük varsa dursun” cümlesi, birincinin güvenlik tarafıdır. İki cümleyi birlikte okuyunca boşluk kalıp kalmadığını görürsün.",
      ]),
    ],
    terimler: [
      [
        "mantık kapısı",
        "logic gate",
        "Bir ya da daha çok ikili girişten tek ikili çıkış üreten devre.",
      ],
      [
        "doğruluk tablosu",
        "truth table",
        "Girişlerin bütün birleşimleri için çıkışı gösteren tablo.",
      ],
      [
        "özel veya",
        "exclusive or",
        "Girişler farklıyken 1, aynıyken 0 veren işlem; XOR yazılır.",
      ],
      [
        "yarım toplayıcı",
        "half adder",
        "İki biti toplayıp sonuç ve elde üreten devre.",
      ],
    ],
    hatalar: [
      [
        "Günlük dildeki “ya da”yı hep VEYA sanmak",
        "“Çay ya da kahve” çoğunlukla ikisinden yalnız biri demektir; bu ÖZEL VEYA’dır.",
        "İkisi birden olunca ne istediğini sor, kapıyı ona göre seç.",
      ],
      [
        "C++’ta && yerine & yazmak",
        "& bitleri tek tek işler; 1 & 2 sonucu 0’dır, oysa ikisi de doğru sayılır.",
        "Koşullarda && ve || kullan.",
      ],
      [
        "DEĞİL’i bütün cümleye değil bir parçaya uygulamak",
        "DEĞİL (A VE B), DEĞİL A VE DEĞİL B ile aynı değildir.",
        "Ayracı koy ve doğruluk tablosuyla dört satırı da denetle.",
      ],
    ],
    gercek: [
      "Pres makinesi, işçinin iki eli de iki ayrı düğmedeyken çalışır: iki düğme VE ile bağlıdır, böylece el kalıbın altında kalamaz.",
      "Ev alarmında kapı VEYA pencere sensörünün biri bile yeterlidir; kurulu olma koşulu ise VE ile eklenir.",
    ],
    kavram: [
      {
        s: "Merdiven lambası iki anahtardan herhangi birinin durumu değişince değişiyor. Bu hangi işlemdir?",
        d: "ÖZEL VEYA",
        y: {
          VE: "VE’de yalnız ikisi birden kapalıyken yanardı.",
          VEYA: "VEYA’da biri açıkken öteki söndüremezdi.",
          DEĞİL: "DEĞİL’in tek girişi vardır.",
        },
        n: "Girişlerden biri değişince çıkış her zaman değişiyorsa işlem ÖZEL VEYA’dır.",
        i: "İki anahtar da yukarıdayken lamba sönebiliyor.",
      },
      {
        s: "Üç anahtar seri bağlı. LED’in yandığı kaç ayrı durum vardır?",
        d: "1",
        y: {
          "3": "Seride birinin kapalı olması yetmez.",
          "7": "Bu, üç girişli VEYA’dır.",
          "8": "8, bütün durumların sayısıdır.",
        },
        n: "Seri bağlantı VE’dir; sekiz birleşimden yalnız 1-1-1 LED’i yakar.",
        i: "Seri bağlantı hangi kapı?",
      },
      {
        s: "DEĞİL (A VEYA B) hangi durumda 1 olur?",
        d: "A ve B ikisi de 0 iken",
        y: {
          "A ve B ikisi de 1 iken": "O zaman VEYA 1, DEĞİL’i 0’dır.",
          "Yalnız A 1 iken": "VEYA 1 olur, tersi 0’dır.",
          "Her zaman": "Dört durumdan yalnız birinde 1’dir.",
        },
        n: "VEYA yalnız ikisi de 0 iken 0 verir; tersi yalnız o zaman 1 olur.",
        i: "Önce VEYA’nın 0 olduğu satırı bul.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 0, 1), int(r, 0, 1)];
        const [ad, f] = pick(r, [
          ["VE", (x: number, y: number) => x & y],
          ["VEYA", (x: number, y: number) => x | y],
          ["ÖZEL VEYA", (x: number, y: number) => x ^ y],
        ] as [string, (x: number, y: number) => number][]);
        return {
          s: "Çıkış kaçtır? 0 ya da 1 yaz.",
          k: `A = ${a}\nB = ${b}\nçıkış = A ${ad} B`,
          c: String(f(a, b)),
          n: `${ad} tablosunda ${a}, ${b} satırının sonucu ${f(a, b)}.`,
          i: "Doğruluk tablosunun o satırını bul.",
        };
      },
      (r) => {
        const [a, b, c] = [int(r, 0, 1), int(r, 0, 1), int(r, 0, 1)];
        return {
          s: "Önce ayracı hesapla. Sonuç 0 mı, 1 mi?",
          k: `A = ${a}, B = ${b}, C = ${c}\nçıkış = (A VE B) VEYA C`,
          c: String((a & b) | c),
          n: `(${a} VE ${b}) = ${a & b}; ${a & b} VEYA ${c} = ${(a & b) | c}.`,
          i: "Ayracın sonucunu bir kenara yaz.",
        };
      },
      (r) => {
        const n = int(r, 2, 5);
        return {
          s: `Doğruluk tablosunda kaç satır olur? ${YALNIZ}`,
          k: `giriş sayısı = ${n}`,
          c: String(2 ** n),
          n: `Her giriş iki değer alır: 2 üssü ${n} = ${2 ** n}.`,
          i: "Bit sayısı ile değer sayısı ilişkisi.",
        };
      },
    ],
    bosluk: [
      {
        s: "Koşul işaretlerini yaz (C++).",
        k: "if (kapiKapali ___ dugmeBasili) kalk();\nif (kapiAcik ___ asiriYuk) dur();",
        a: [
          ["&&", "and"],
          ["||", "or"],
        ],
        c: "&&, ||",
        n: "İkisi birden gerekiyorsa &&, biri yetiyorsa || kullanılır.",
        i: "Cümleleri VE ve VEYA ile oku.",
        t: [
          [0, ["&"], "Tek & bitleri işler; koşulda && yazılır."],
          [1, ["|"], "Tek | bitleri işler; koşulda || yazılır."],
        ],
      },
      {
        s: "seri ya da paralel yaz.",
        k: "VE kapısı: anahtarlar ___\nVEYA kapısı: anahtarlar ___",
        a: [["seri"], ["paralel"]],
        c: "seri, paralel",
        n: "Seri yolda hepsi gerekir, paralel yolda biri yeter.",
        i: "Hangisinde bir anahtar yeterli?",
      },
      {
        s: "Yarım toplayıcıyı tamamla (VE, ÖZEL VEYA).",
        k: "sonuç biti = A ___ B\nelde biti = A ___ B",
        a: [
          ["ÖZEL VEYA", "özel veya", "XOR", "xor", "^"],
          ["VE", "ve", "AND", "and", "&"],
        ],
        c: "sonuç: ÖZEL VEYA, elde: VE",
        n: "1 + 1 = 10: sonuç 0, elde 1. Bu iki sütun ÖZEL VEYA ile VE’nin tablosudur.",
        i: "1 + 1’in son basamağı kaç?",
      },
    ],
    kaynaklar: [sparkfun("digital-logic", "Digital Logic")],
  }),
  ders("e04-mikrodenetleyici", {
    neden:
      "Arduino’nun üstündeki siyah çip küçük bir bilgisayardır. Onun masaüstündeki işlemciden farkını bilmek, hangi işi karta, hangisini bilgisayara vereceğini belirler.",
    nerede:
      "Çamaşır makinesinde, klavyede, elektrikli diş fırçasında ve arabadaki onlarca küçük kontrol biriminde.",
    hedefler: [
      "Mikrodenetleyici ile mikroişlemciyi ayırmak",
      "Uno’nun bellek türlerini tanımak",
      "Bir iş için doğru platformu seçmek",
    ],
    on: ["e04-dijital-ve-analog"],
    sure: 15,
    zorluk: 1,
    giris: [
      bolum("Tek çipte küçük bilgisayar", [
        "Mikrodenetleyici işlemciyi, belleği ve giriş çıkış bacaklarını tek çipte toplar. Enerji verince saniyeler beklemeden tek bir programı çalıştırır.",
        "Mikroişlemci yalnız işlem birimidir. Yanına ayrı bellek, depolama ve başka çipler gerekir; karşılığında çok daha hızlıdır ve işletim sistemi çalıştırır.",
      ]),
      bolum(
        "Yan yana",
        "Sayılar yaklaşıktır; amaç büyüklük farkını görmek.",
        tablo(
          ["", "Arduino Uno (ATmega328P)", "Dizüstü işlemcisi"],
          ["Hız", "16 MHz", "3000–5000 MHz"],
          ["Veri belleği", "2 KB, çipin içinde", "16 GB, ayrı"],
          ["Program yeri", "32 KB, çipin içinde", "Disk"],
          ["İşletim sistemi", "Yok", "Windows, Linux…"],
          ["Enerji", "Pille günlerce", "Pille saatlerce"],
          ["Bacağa erişim", "Doğrudan", "Aygıt sürücüsüyle"],
        ),
      ),
      bolum("8086 nerede durur?", [
        "Assembly eğitimindeki 8086 bir mikroişlemcidir: RAM’i ve giriş çıkış birimleri ayrı çiplerdedir. Uno’daki ATmega328P ise bunları içinde taşır.",
        "İkisinin de yazmaçları, komutları ve belleği vardır. C++ ile yazdığın satır, 8086’da olduğu gibi burada da makine komutlarına çevrilir.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Uno’nun üç belleği",
        "Hangi verinin nerede durduğunu bilmek, “program yüklendi ama saçmalıyor” sorununu çözer.",
        tablo(
          ["Bellek", "Boyut", "Ne tutar", "Enerji kesilince"],
          ["Flash", "32 KB", "Program", "Kalır"],
          ["SRAM", "2 KB", "Değişkenler", "Silinir"],
          ["EEPROM", "1 KB", "Senin sakladığın ayarlar", "Kalır"],
        ),
      ),
      bolum("2 KB ne kadardır?", [
        "2 KB 2048 bayttır. Uno’da int 2 bayt yer kaplar; 1000 elemanlı bir int dizisi 2000 bayt ister ve belleği neredeyse bitirir.",
        "Bu uygulamanın laboratuvarında programın bilgisayarda çalışır; bellek sınırı yoktur ve int 4 bayttır. Gerçek karta geçerken bu iki farkı hesaba kat.",
      ]),
      bolum("Hangisini seçmeli?", [
        "LED, sensör, motor gibi tek ve sürekli bir iş için mikrodenetleyici uygundur: ucuzdur, az enerji harcar, hemen açılır.",
        "Görüntü tanıma, internet sitesi ya da birden çok program gerekiyorsa işletim sistemi çalıştıran bir kart ya da bilgisayar seçilir. Birçok üründe ikisi birlikte çalışır.",
      ]),
    ],
    terimler: [
      [
        "mikrodenetleyici",
        "microcontroller",
        "İşlemci, bellek ve giriş çıkış birimlerini tek çipte toplayan küçük bilgisayar.",
      ],
      [
        "mikroişlemci",
        "microprocessor",
        "Bellek ve giriş çıkışı ayrı çiplerde olan işlem birimi.",
      ],
      [
        "flash bellek",
        "flash memory",
        "Enerji kesilince silinmeyen, programın durduğu bellek.",
      ],
      [
        "gömülü sistem",
        "embedded system",
        "Bir cihazın içinde belirli bir işi yapan bilgisayar.",
      ],
    ],
    hatalar: [
      [
        "Arduino’yu küçük bir Windows bilgisayarı gibi düşünmek",
        "İşletim sistemi yoktur; dosya, pencere ve aynı anda çalışan programlar da yoktur.",
        "Tek program yaz; bütün işleri loop içinde sırayla yap.",
      ],
      [
        "Uno’da büyük diziler ayırmak",
        "Yalnız 2 KB veri belleği vardır; taşınca değişkenler birbirini bozar.",
        "Verileri geldikçe işle, saklama; sabit metinleri flash’ta bırak.",
      ],
      [
        "Değişkendeki sayacın elektrik kesilince kalacağını sanmak",
        "Değişkenler SRAM’dedir ve enerji kesilince silinir.",
        "Kalması gereken değeri EEPROM’a yaz.",
      ],
    ],
    gercek: [
      "Yeni bir arabada elliden fazla mikrodenetleyici vardır; cam motorunu yöneten ile fren sistemini yöneten ayrı çalışır.",
      "Akıllı termostatta ekranı ve interneti güçlü işlemci, sensör okumayı ve röleyi küçük mikrodenetleyici üstlenir.",
    ],
    kavram: [
      {
        s: "Pille aylarca çalışacak, saatte bir sıcaklık ölçecek bir cihaz için hangisi uygundur?",
        d: "Mikrodenetleyici",
        y: {
          "Dizüstü işlemcisi":
            "Çok enerji harcar ve bu iş için gereksiz güçlüdür.",
          "Yalnız 8086 işlemcisi":
            "Yanına ayrı bellek ve giriş çıkış çipleri gerekir.",
          "Ekran kartı": "Sensör okumak için uygun değildir.",
        },
        n: "Tek iş, az enerji ve doğrudan bacak erişimi mikrodenetleyicinin güçlü yanlarıdır.",
        i: "Tek ve basit bir iş var.",
      },
      {
        s: "Uno’nun fişini çekip taktın. Hangisi yerinde durur?",
        d: "Yüklenen program",
        y: {
          "Sayaç değişkeninin değeri": "Değişkenler SRAM’dedir ve silinir.",
          "Seri monitörde yazanlar kartta kalır":
            "Yazılanlar bilgisayara gitmişti; kart saklamaz.",
          "Bacakların son durumu": "Kart yeniden başlar ve setup’tan geçer.",
        },
        n: "Program flash bellektedir; enerji kesilince silinmez ve kart baştan başlar.",
        i: "Hangi bellek kalıcı?",
      },
      {
        s: "Mikroişlemciyi mikrodenetleyiciden ayıran nedir?",
        d: "Belleği ve giriş çıkışı ayrı çiplerde olması",
        y: {
          "Komut çalıştırması": "İkisi de komut çalıştırır.",
          "Elektrikle çalışması": "İkisi de elektrikle çalışır.",
          "Yalnız C++ ile programlanması":
            "İkisi de birçok dille programlanır.",
        },
        n: "Mikrodenetleyicide bunlar tek çiptedir; mikroişlemcide anakart üzerindeki ayrı parçalardır.",
        i: "Tek çipte ne var, ne yok?",
      },
    ],
    cikti: [
      (r) => {
        const n = pick(r, [50, 100, 200, 500]);
        return {
          s: `Uno’da bu dizi kaç bayt yer tutar? ${YALNIZ}`,
          k: `int olcum[${n}];   // Uno'da int 2 bayt`,
          c: String(n * 2),
          n: `${n} × 2 = ${n * 2} bayt; toplam veri belleği 2048 bayttır.`,
          i: "Eleman sayısı × eleman boyutu.",
          t: [[String(n * 4), "Bilgisayarda int 4 bayttır; Uno’da 2 bayt."]],
        };
      },
      {
        s: "Uno, dizüstünden kaç kat yavaş? Yalnız sayıyı yaz.",
        k: "Uno: 16 MHz\nDizüstü: 3200 MHz",
        c: "200",
        n: "3200 / 16 = 200. LED yakmak ya da sensör okumak için bu hız yine de fazlasıyla yeterlidir.",
        i: "Büyüğü küçüğe böl.",
      },
      {
        s: "Hangi bellek? flash, SRAM ya da EEPROM yaz.",
        k: "Değişkenler burada durur; enerji kesilince silinir.",
        c: "SRAM",
        n: "Uno’nun 2 KB’lık SRAM’i değişkenleri tutar ve enerji kesilince boşalır.",
        i: "Üçü içinde kalıcı olmayan tek bellek.",
        t: [["flash", "Flash programı tutar ve silinmez."]],
      },
    ],
    bosluk: [
      {
        s: "Kısaltmasız yaz: mikrodenetleyici ya da mikroişlemci.",
        k: "Uno’nun çipi: ___\n8086: ___",
        a: [["mikrodenetleyici"], ["mikroişlemci", "mikroislemci"]],
        c: "mikrodenetleyici, mikroişlemci",
        n: "ATmega328P belleğini içinde taşır; 8086 taşımaz.",
        i: "Hangisinin belleği içinde?",
      },
      {
        s: "Uno’nun belleklerini tamamla.",
        k: "Program: ___ (32 KB)\nKalıcı ayarlar: ___ (1 KB)",
        a: [
          ["flash", "Flash", "FLASH"],
          ["EEPROM", "eeprom"],
        ],
        c: "flash, EEPROM",
        n: "Program flash’ta, senin sakladığın küçük veriler EEPROM’dadır; ikisi de kalıcıdır.",
        i: "İkisi de enerji kesilince kalır.",
        t: [[1, ["SRAM", "sram"], "SRAM enerji kesilince silinir."]],
      },
      {
        s: "Sayıları tamamla.",
        k: "Uno veri belleği: ___ KB\nSaat hızı: ___ MHz",
        a: [["2"], ["16"]],
        c: "2 KB, 16 MHz",
        n: "ATmega328P 2 KB SRAM ile 16 MHz’te çalışır.",
        i: "Tabloya dön: iki küçük sayı.",
      },
    ],
    kaynaklar: [
      UNO,
      {
        title: "Arduino: Digital Pins",
        where: "Microcontrollers",
        url: "https://docs.arduino.cc/learn/microcontrollers/digital-pins/",
      },
    ],
  }),
);
