/** J01 Değerler: değişkenler, veri türleri, tür dönüşümleri. */
import { bolum, ders, dersler, int, js, mdn, pick, rehber } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j01-let-const-var", {
    neden:
      "Program, daha sonra kullanacağı değerlere ad verir. Bu adın sonradan değişip değişmeyeceğini baştan belirtmek, yanlışlıkla ezilen değerleri motorun yakalamasını sağlar.",
    nerede:
      "Fiyat, puan, kullanıcı adı, sayaç: programda saklanan her değer bir adla tutulur.",
    hedefler: [
      "let ile const arasında doğru seçimi yapar.",
      "const'un neyi koruduğunu, neyi korumadığını açıklar.",
    ],
    on: ["j00-konsol"],
    sure: 30,
    zorluk: 1,
    giris: [
      bolum(
        "const: değişmeyecek ad",
        [
          "const ile verilen ad, tanımlandığı değere bağlı kalır. Sonradan başka bir değer atamaya çalışırsan program hatayla durur. Bu bir engel değil, korumadır: yanlışlıkla değiştirilen bir oranı hemen fark edersin.",
          "Önce const yaz. Değerin gerçekten değişmesi gerekiyorsa let kullan.",
        ],
        `
        const kdv = 0.2;
        const fiyat = 150;
        console.log(fiyat * kdv);
        kdv = 0.1;
        `,
        "30",
        {
          hata: "TypeError",
          not: "Son satır bilerek hatalıdır: const ile verilen ada yeni değer atanamaz.",
        },
      ),
      bolum(
        "let: değişebilen ad",
        "let ile verilen ada = işaretiyle yeni değer konur. İkinci atamada let yeniden yazılmaz; yazarsan aynı adı iki kez tanımlamış olursun ve yazım hatası oluşur.",
        `
        let puan = 10;
        console.log(puan);
        puan = puan + 5;
        console.log(puan);
        puan += 5;
        console.log(puan);
        `,
        `
        10
        15
        20
        `,
      ),
      bolum(
        "Değer verilmemiş değişken",
        "let ile tanımlanıp değer verilmeyen değişkenin değeri undefined olur. Bu, “henüz bir değer konmadı” demektir. const ise tanımlanırken değer ister.",
        `
        let sonuc;
        console.log(sonuc);
        sonuc = 42;
        console.log(sonuc);
        `,
        `
        undefined
        42
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "const içindeki dizi değişebilir",
        "const adı değere bağlar, değerin içini dondurmaz. Bir diziye öğe eklemek adın başka bir şeye bağlanması değildir; bu yüzden hata oluşmaz. Adı yeni bir diziye bağlamak ise hatadır. Köşeli ayraçla yazılan dizi, sıralı bir değer listesidir; push sonuna öğe ekler. Diziler J05 modülünde işlenir.",
        `
        const sepet = ['defter'];
        sepet.push('kalem');
        console.log(sepet);
        `,
        "[ 'defter', 'kalem' ]",
      ),
      bolum(
        "var neden kullanılmıyor?",
        "var, let ve const gelmeden önceki tanımlama biçimidir. Süslü ayraçların dışına taşar ve aynı adın iki kez tanımlanmasına ses çıkarmaz. Eski kodda görürsün; yeni kodda kullanma.",
        `
        if (true) {
          var disari = 'var dışarı taşar';
          let iceri = 'let içeride kalır';
        }
        console.log(disari);
        console.log(typeof iceri);
        `,
        `
        var dışarı taşar
        undefined
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta değişkenin türünü yazarsın ve tür değişmez. JavaScript'te tür değere aittir: aynı let adına önce sayı, sonra metin koyabilirsin. Dil izin verir ama okuyan şaşırır; bir ad tek tür değer taşısın.",
        `
        let x = 5;
        console.log(typeof x);
        x = 'beş';
        console.log(typeof x);
        `,
        `
        number
        string
        `,
      ),
      bolum(
        "Ad kuralları",
        "Ad harf, _ ya da $ ile başlar; rakamla başlayamaz, boşluk ve tire içeremez. Birden çok sözcük sonAd gibi birleştirilir. Büyük ve küçük harf ayrıdır: puan ile Puan iki ayrı addır.",
      ),
    ],
    terimler: [
      ["değişken", "variable", "Bir değere verilen ad."],
      ["atama", "assignment", "= işaretiyle ada bir değer koymak."],
      ["undefined", "undefined", "Değer verilmemiş değişkenin değeri."],
    ],
    hatalar: [
      [
        "const değere yeniden atama yapmak",
        "const adı ilk değerine bağlıdır; TypeError oluşur.",
        "Değer değişecekse let kullan.",
      ],
      [
        "İkinci atamada let'i yeniden yazmak",
        "Aynı kapsamda aynı ad iki kez tanımlanamaz; program hiç başlamaz.",
        "Yalnız puan = 20 yaz.",
      ],
      [
        "= ile eşitlik sorduğunu sanmak",
        "= atama yapar; eşitlik === ile sorulur.",
        "Karşılaştırmada === kullan.",
      ],
    ],
    gercek: [
      "Ödeme kodunda vergi oranı const ile tanımlanır; başka bir satır onu yanlışlıkla değiştirirse hata yayına çıkmadan görülür.",
      "Oyunda skor sürekli değiştiği için let ile, haritanın genişliği ise const ile tutulur.",
    ],
    kavram: [
      {
        s: "Oyuncunun sürekli artacak puanını hangi satır tanımlamalı?",
        d: "let puan = 0;",
        y: {
          "const puan = 0;": "const ada sonradan yeni değer atanamaz.",
          "puan == 0;": "Bu bir karşılaştırmadır, tanım değildir.",
          "let 1puan = 0;": "Ad rakamla başlayamaz.",
        },
        n: "Değeri değişecek adlar let ile tanımlanır.",
        i: "Bu değer sonradan değişecek mi?",
      },
      {
        s: "Hangi satır hata verir?",
        k: `
        const liste = [1, 2];
        `,
        d: "liste = [3, 4];",
        y: {
          "liste.push(3);":
            "Dizinin içi değişir, adın bağlandığı dizi aynı kalır.",
          "console.log(liste);": "Okumak her zaman serbesttir.",
        },
        n: "const adın başka bir değere bağlanmasını engeller; değerin içini dondurmaz.",
        i: "Hangi satırda adın kendisine = ile yeni değer veriliyor?",
      },
      {
        s: "let toplam; satırından sonra toplam'ın değeri nedir?",
        d: "undefined",
        y: {
          "0": "JavaScript sayıya sıfır koymaz; türü henüz belli değildir.",
          "Bellekte rastgele bir değer":
            "Bu C++'ta olabilir. JavaScript undefined verir.",
          "''": "Boş metin de bir değerdir; kendiliğinden konmaz.",
        },
        n: "Değer verilmeyen let değişkeni undefined taşır.",
        i: "“Tanımsız” sözcüğünün İngilizcesi.",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 5, 20);
        const b = int(r, 2, 9);
        return {
          k: `
          let puan = ${a};
          puan = puan + ${b};
          puan += ${b};
          console.log(puan);
          `,
          c: String(a + 2 * b),
          n: `${a} + ${b} = ${a + b}, sonra ${b} daha eklenir: ${a + 2 * b}.`,
          i: "puan += b, puan = puan + b ile aynıdır.",
          t: [[String(a + b), "Artırma iki kez yapılıyor."]],
        };
      },
      (r) => {
        const a = int(r, 1, 9);
        const b = a + int(r, 1, 9);
        return {
          k: `
          let a = ${a};
          const b = a;
          a = ${b};
          console.log(a, b);
          `,
          c: `${b} ${a}`,
          n: "b, atandığı andaki değeri aldı. a'nın sonradan değişmesi b'yi etkilemez.",
          i: "b, a değişmeden önce mi sonra mı değer aldı?",
          t: [[`${b} ${b}`, "Sayı kopyalanır; b, a'yı izlemez."]],
        };
      },
      {
        k: `
        let ad;
        console.log(ad);
        ad = 'Ece';
        console.log(ad);
        `,
        c: `
        undefined
        Ece
        `,
        n: "Değer verilmeden okunan değişken undefined yazar.",
        i: "İlk satırda henüz bir atama yapılmadı.",
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          s: "Sayaç bir artırılacak. Tanım için doğru sözcüğü yaz.",
          k: `
          ___ sayac = ${n};
          sayac = sayac + 1;
          console.log(sayac);
          `,
          a: [["let"]],
          c: String(n + 1),
          n: "Değeri değişecek ad let ile tanımlanır.",
          i: "İkinci satırda değere yeniden atama var.",
          t: [
            [
              0,
              ["const"],
              "const ada ikinci kez değer atanamaz; program hatayla durur.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 10, 40);
        return {
          s: `Bakiyeye ${n} ekle. Kısa atama işlecini kullan.`,
          k: `
          let bakiye = 100;
          bakiye ___ ${n};
          console.log(bakiye);
          `,
          a: [["+="]],
          c: String(100 + n),
          n: "+= sağdaki değeri ekler ve sonucu aynı ada yazar.",
          i: "Toplama işareti ile atama işaretini birleştir.",
          t: [
            [
              0,
              ["=", "=+"],
              "Bu yazım eskisini ezer; değer yalnız sağdaki sayı olur.",
            ],
          ],
        };
      },
      {
        s: "Diziyi const ile tanımladın. Yeni öğeyi hata almadan ekle.",
        k: `
        const renkler = ['mavi'];
        renkler.___('yeşil');
        console.log(renkler.length);
        `,
        a: [["push", "unshift"]],
        c: "2",
        n: "push dizinin sonuna öğe ekler; ad aynı diziye bağlı kalır.",
        i: "“İtmek” anlamına gelen metot sona ekler.",
        t: [[0, ["add"], "Dizilerde add metodu yoktur."]],
      },
    ],
    kaynaklar: [
      js("Statements/let", "let"),
      js("Statements/const", "const"),
      rehber("Grammar_and_types", "Declarations"),
    ],
  }),

  ders("j01-veri-turleri", {
    neden:
      "Aynı + işareti sayıları toplar, metinleri birleştirir. Bir değerin türünü bilmek, programın neden beklenmedik sonuç verdiğini anlamanın ilk adımıdır.",
    nerede:
      "Formdan gelen her şey metindir, hesap sayı ister, ayarlar doğru ya da yanlış olur. Türler arasındaki fark her programda karşına çıkar.",
    hedefler: [
      "Temel türleri typeof ile ayırır.",
      "undefined ile null arasındaki farkı ve ondalık sayıların sınırını açıklar.",
    ],
    on: ["j01-let-const-var"],
    sure: 35,
    zorluk: 1,
    giris: [
      bolum(
        "En çok kullanacağın türler",
        "number sayıdır; tam ve ondalık sayı ayrımı yoktur. string metindir. boolean yalnız true ya da false olur. typeof işleci bir değerin tür adını verir.",
        `
        console.log(typeof 42);
        console.log(typeof 3.5);
        console.log(typeof 'İzmir');
        console.log(typeof true);
        `,
        `
        number
        number
        string
        boolean
        `,
      ),
      bolum(
        "undefined ve null",
        "undefined “henüz değer konmadı” demektir; motor kendisi verir. null ise “bilerek boş” demektir; programcı yazar. Örneğin telefon numarası sorulmuş ama kullanıcının telefonu yoksa null koyarsın.",
        `
        let sehir;
        const telefon = null;
        console.log(sehir, telefon);
        console.log(typeof sehir, typeof telefon);
        `,
        `
        undefined null
        undefined object
        `,
        {
          not: "typeof null sonucunun object olması dilin ilk sürümünden kalan bir hatadır; eski siteler bozulmasın diye düzeltilmedi. null değerini === null ile sına.",
        },
      ),
      bolum(
        "Diziler ve nesneler",
        "Birden çok değer bir arada duruyorsa tür object olur. Dizi de bir nesnedir; dizi olup olmadığını Array.isArray ile sorarsın.",
        `
        const notlar = [70, 85];
        const ogrenci = { ad: 'Ada' };
        console.log(typeof notlar, typeof ogrenci);
        console.log(Array.isArray(notlar), Array.isArray(ogrenci));
        `,
        `
        object object
        true false
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Ondalık sayılar tam saklanmaz",
        "Sayılar ikili tabanda 64 bitle tutulur. 0.1 bu tabanda tam yazılamaz; en yakın değer saklanır ve küçük farklar toplamda görünür. Para hesabını kuruşla, tam sayı olarak yapmak ya da sonucu toFixed ile yuvarlayarak göstermek bu yüzden yaygındır.",
        `
        console.log(0.1 + 0.2);
        console.log((0.1 + 0.2).toFixed(2));
        console.log((10 + 20) / 100);
        `,
        `
        0.30000000000000004
        0.30
        0.3
        `,
      ),
      bolum(
        "Özel sayılar: NaN ve Infinity",
        "Sonucu sayı olmayan bir hesap NaN verir. Sıfıra bölme hata oluşturmaz, Infinity verir. NaN hiçbir değere, kendisine bile eşit değildir; Number.isNaN ile sınanır.",
        `
        console.log('elma' * 2);
        console.log(10 / 0);
        console.log(NaN === NaN);
        console.log(Number.isNaN('elma' * 2));
        `,
        `
        NaN
        Infinity
        false
        true
        `,
      ),
      bolum(
        "Çok büyük tam sayılar",
        "number türü 9 007 199 254 740 991 değerine kadar bütün tam sayıları kayıpsız tutar. Daha büyüğü gerekiyorsa sayının sonuna n konur; bu ayrı bir türdür: bigint.",
        `
        console.log(Number.MAX_SAFE_INTEGER);
        console.log(9007199254740991 + 2);
        console.log(9007199254740991n + 2n);
        `,
        `
        9007199254740991
        9007199254740992
        9007199254740993n
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta int, double, char ve bool ayrı türlerdir; 7 / 2 tam bölme yapar. JavaScript'te tek sayı türü vardır ve 7 / 2 sonucu 3.5'tir. Tek karakter için ayrı tür yoktur; 'A' bir metindir.",
        "console.log(7 / 2, Math.trunc(7 / 2));",
        "3.5 3",
      ),
    ],
    terimler: [
      [
        "tür",
        "type",
        "Bir değerin ne olduğu ve onunla hangi işlemlerin yapılabileceği.",
      ],
      [
        "ilkel değer",
        "primitive value",
        "Sayı, metin, mantıksal değer, null, undefined gibi parçalanmayan değer.",
      ],
      ["NaN", "Not a Number", "Geçersiz sayı işleminin sonucu."],
    ],
    hatalar: [
      [
        "typeof null sonucunun null olmasını beklemek",
        "typeof null tarihsel nedenle object verir.",
        "deger === null ile sına.",
      ],
      [
        "Ondalık sonucu === ile karşılaştırmak",
        "0.1 + 0.2 === 0.3 false verir; saklanan değerler çok az farklıdır.",
        "Kuruş gibi tam sayı kullan ya da farkın çok küçük olup olmadığına bak.",
      ],
      [
        "deger === NaN yazmak",
        "NaN kendisine eşit değildir; koşul hiçbir zaman doğru olmaz.",
        "Number.isNaN(deger) kullan.",
      ],
    ],
    gercek: [
      "Alışveriş siteleri fiyatı çoğunlukla kuruş cinsinden tam sayı olarak saklar; 19,90 lira 1990 kuruştur.",
      "Kullanıcı profilinde “doğum günü girilmedi” null ile, “alan henüz yüklenmedi” undefined ile ayrılabilir.",
    ],
    kavram: [
      {
        s: "typeof '25' ne verir?",
        d: "string",
        y: {
          number: "Tırnak içindeki 25 bir metindir.",
          object: "Metin ilkel bir değerdir.",
          undefined: "Değer var; tanımsız değil.",
        },
        n: "Tırnak içindeki her şey string türündedir.",
        i: "Tırnak işaretlerine dikkat et.",
      },
      {
        s: "Kullanıcının telefonu olmadığı biliniyor. Hangi değer bunu bilerek belirtir?",
        d: "null",
        y: {
          undefined:
            "undefined değer hiç konmadığını anlatır; bunu genellikle motor verir.",
          NaN: "NaN geçersiz sayı işleminin sonucudur.",
          "'yok'":
            "Bu bir metindir; uzunluğu ve harfleri olan gerçek bir değerdir.",
        },
        n: "null, boşluğun bilinçli olduğunu söyler.",
        i: "Programcının kendi yazdığı boş değer hangisi?",
      },
      {
        s: "7 / 2 işleminin sonucu JavaScript'te nedir?",
        d: "3.5",
        y: {
          "3": "Tam bölme C++'ta iki int arasında olur. JavaScript'te Math.trunc gerekir.",
          "4": "Kendiliğinden yuvarlama yapılmaz.",
          NaN: "İki değer de sayı; işlem geçerli.",
        },
        n: "Tek sayı türü olduğu için bölme ondalık sonuç verir.",
        i: "Tam sayı ve ondalık sayı ayrı türler mi?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          console.log(typeof ${n});
          console.log(typeof '${n}');
          console.log(typeof (${n} > 5));
          `,
          c: `
          number
          string
          boolean
          `,
          n: "Tırnaksız sayı number, tırnaklı olan string, karşılaştırma sonucu boolean olur.",
          i: "Karşılaştırmanın sonucu doğru ya da yanlıştır.",
        };
      },
      (r) => {
        const n = int(r, 3, 9);
        return {
          k: `
          console.log(${n} / 0);
          console.log('kitap' * ${n});
          console.log(typeof NaN);
          `,
          c: `
          Infinity
          NaN
          number
          `,
          n: "Sıfıra bölme Infinity, metinle çarpma NaN verir. NaN'ın türü yine number'dır.",
          i: "JavaScript burada hata fırlatmaz; özel sayılar verir.",
        };
      },
      {
        k: `
        const a = null;
        let b;
        console.log(a, b);
        console.log(a === b);
        `,
        c: `
        null undefined
        false
        `,
        n: "null ile undefined farklı türden iki değerdir; === false verir.",
        i: "=== türleri de karşılaştırır.",
        t: [
          ["null undefined\ntrue", "=== için türlerin de aynı olması gerekir."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Değerin dizi olup olmadığını doğru yolla sor.",
        k: `
        const liste = [1, 2, 3];
        console.log(Array.___(liste));
        `,
        a: [["isArray"]],
        c: "true",
        n: "typeof dizi için object der; Array.isArray diziyi ayırır.",
        i: "“Dizi mi?” sorusunun İngilizcesi.",
      },
      (r) => {
        const n = int(r, 2, 8) * 2 + 1;
        return {
          s: `${n} / 2 sonucunun ondalık kısmını at.`,
          k: `console.log(Math.___(${n} / 2));`,
          a: [["trunc", "floor"]],
          c: String((n - 1) / 2),
          n: "Math.trunc ondalık kısmı atar. Pozitif sayılarda Math.floor da aynı sonucu verir.",
          i: "“Kesmek” anlamına gelen truncate sözcüğünün kısaltması.",
          t: [[0, ["ceil"], "ceil yukarı yuvarlar."]],
        };
      },
      {
        s: "Bölümü iki ondalık basamakla göster.",
        k: `
        const pay = 10 / 3;
        console.log(pay.___(2));
        `,
        a: [["toFixed"]],
        c: "3.33",
        n: "toFixed(2) sayıyı iki ondalıklı bir metne çevirir.",
        i: "Basamak sayısını “sabitleyen” metot.",
        t: [
          [
            0,
            ["toPrecision"],
            "toPrecision toplam anlamlı basamağı belirler; sonuç 3.3 olur.",
          ],
        ],
      },
    ],
    kaynaklar: [
      rehber("Data_structures", "JavaScript data types"),
      js("Operators/typeof", "typeof"),
      js("Global_Objects/Number", "Number"),
    ],
  }),

  ders("j01-tur-donusumleri", {
    neden:
      "Kullanıcının yazdığı 12, programa '12' metni olarak gelir. Çevirmeden 3 eklersen sonuç 15 değil 123 olur. Bu, yeni başlayanların en sık yaşadığı hatadır.",
    nerede:
      "Form alanlarında, prompt yanıtlarında, dosya ve adres çubuğu verilerinde sayılar metin olarak gelir.",
    hedefler: [
      "Metni sayıya, sayıyı metne bilerek çevirir.",
      "Çevrilemeyen girdiyi Number.isNaN ile yakalar.",
    ],
    on: ["j01-veri-turleri"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Metin gelen sayı",
        "prompt yazılanı metin olarak verir; kullanıcı vazgeçerse null döner. + işareti bir yanı metinse birleştirme yapar; -, * ve / ise iki yanı sayıya çevirmeye çalışır. Bu yüzden hata yalnız toplamada görünür.",
        `
        const yanit = prompt('Yaşın kaç?');
        console.log(typeof yanit);
        console.log(yanit + 1);
        console.log(Number(yanit) + 1);
        `,
        `
        string
        201
        21
        `,
        { input: ["20"] },
      ),
      bolum(
        "Bilerek çevirmek",
        "Number(metin) metnin tamamı sayıysa sayıyı, değilse NaN verir. String(deger) metne, Boolean(deger) mantıksal değere çevirir.",
        `
        console.log(Number('45') + 5);
        console.log(Number('45 lira'));
        console.log(String(45) + 5);
        `,
        `
        50
        NaN
        455
        `,
      ),
      bolum(
        "Çevrilemeyen girdiyi yakalamak",
        "Kullanıcı sayı yerine yazı yazabilir. Hesaba başlamadan önce sonucu Number.isNaN ile sına. if, ayraç içindeki koşul doğruysa bloğu çalıştırır; J03 modülünde ayrıntılı işlenir.",
        `
        const yanit = prompt('Adet?');
        const adet = Number(yanit);
        if (Number.isNaN(adet)) {
          console.log('Lütfen sayı yaz.');
        } else {
          console.log('Toplam:', adet * 45);
        }
        `,
        "Lütfen sayı yaz.",
        { input: ["üç"] },
      ),
    ],
    ayrinti: [
      bolum(
        "Number, parseInt ve parseFloat",
        "parseInt baştaki tam sayıyı okur, gerisini atar. '12px' için işe yarar; ama '12abc' gibi hatalı girdiyi de sessizce kabul eder. Kullanıcı girdisinde Number daha güvenlidir. parseInt'e ikinci değer olarak 10 yazmak onluk taban demektir.",
        `
        console.log(Number('12px'), parseInt('12px', 10));
        console.log(Number('3.7'), parseInt('3.7', 10), parseFloat('3.7 m'));
        console.log(Number(''), parseInt('', 10));
        `,
        `
        NaN 12
        3.7 3 3.7
        0 NaN
        `,
        {
          not: "Number('') sonucu 0'dır. Boş alanı ayrıca denetlemen gerekir.",
        },
      ),
      bolum(
        "Doğru ya da yanlış sayılan değerler",
        "if içine yazılan değer mantıksal değere çevrilir. false, 0, '' (boş metin), null, undefined ve NaN yanlış sayılır. Diğer her şey, boş dizi ve '0' metni bile, doğru sayılır.",
        `
        console.log(Boolean(0), Boolean('0'));
        console.log(Boolean(''), Boolean(' '));
        console.log(Boolean([]), Boolean(null));
        `,
        `
        false true
        false true
        true false
        `,
      ),
      bolum(
        "Virgüllü ondalık",
        "JavaScript ondalık ayırıcı olarak nokta bekler. '12,5' metni Number ile NaN verir. Türkçe girdi alıyorsan önce virgülü noktaya çevir.",
        `
        const girdi = '12,5';
        console.log(Number(girdi));
        console.log(Number(girdi.replace(',', '.')));
        `,
        `
        NaN
        12.5
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta std::cin >> yas okuduğu metni değişkenin türüne çevirir ve başarısız olursa akış hata durumuna geçer. JavaScript'te çeviriyi sen yaparsın ve başarısızlık NaN olarak gelir; program durmaz.",
      ),
    ],
    terimler: [
      [
        "tür dönüşümü",
        "type conversion",
        "Bir değerin başka türdeki karşılığını üretmek.",
      ],
      [
        "örtük dönüşüm",
        "implicit coercion",
        "Motorun işlem sırasında kendiliğinden yaptığı dönüşüm.",
      ],
      [
        "yanlış sayılan değer",
        "falsy value",
        "Koşulda false gibi davranan değer: 0, '', null, undefined, NaN, false.",
      ],
    ],
    hatalar: [
      [
        "prompt yanıtını çevirmeden toplamak",
        "'20' + 1 işlemi '201' metnini verir.",
        "Number(yanit) + 1 yaz.",
      ],
      [
        "Kullanıcı girdisini parseInt ile almak",
        "'12abc' 12 kabul edilir; hatalı girdi fark edilmez.",
        "Number kullan ve NaN denetle.",
      ],
      [
        "Boş alanı sayı sanmak",
        "Number('') sonucu 0'dır.",
        "Önce yanit.trim() === '' denetimini yap.",
      ],
    ],
    gercek: [
      "Sepette adet kutusuna yazılan 2 metindir. Çevrilmeden toplanınca 1 + '2' sonucu '12' olur ve ekranda 3 yerine 12 ürün görünür.",
      "CSV dosyasından okunan fiyatlar metin gelir; Türkçe dosyada virgül ondalık ayırıcıdır ve önce noktaya çevrilir.",
    ],
    kavram: [
      {
        s: "'5' + 3 sonucu nedir?",
        d: "'53' metni",
        y: {
          "8 sayısı": "Bir yanı metin olunca + birleştirme yapar.",
          NaN: "Birleştirme geçerli bir işlemdir.",
          Hata: "JavaScript 3'ü metne çevirir, hata vermez.",
        },
        n: "+ işlecinin bir yanı metinse diğer yan da metne çevrilir ve ikisi birleştirilir.",
        i: "Tırnak içinde olan hangisi?",
      },
      {
        s: "Hangisi koşulda doğru (true) sayılır?",
        d: "'0'",
        y: {
          "0": "Sayı olan 0 yanlış sayılır.",
          "''": "Boş metin yanlış sayılır.",
          null: "null yanlış sayılır.",
        },
        n: "İçinde en az bir karakter olan metin doğru sayılır; karakterin 0 olması fark etmez.",
        i: "Boş olmayan metin hangisi?",
      },
      {
        s: "Kullanıcı '12abc' yazarsa hangi satır hatayı fark etmeni sağlar?",
        d: "Number('12abc')",
        y: {
          "parseInt('12abc', 10)":
            "Baştaki 12'yi alır, gerisini sessizce atar.",
          "'12abc' + 0": "Yalnız metin birleştirir.",
        },
        n: "Number metnin tamamının sayı olmasını ister ve NaN verir.",
        i: "Hangisi metnin tamamına bakar?",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 2, 9);
        const b = int(r, 2, 9);
        return {
          k: `
          console.log('${a}' + ${b});
          console.log('${a}' * ${b});
          console.log(Number('${a}') + ${b});
          `,
          c: `
          ${a}${b}
          ${a * b}
          ${a + b}
          `,
          n: "+ metinle birleştirir. * iki yanı sayıya çevirir. Number ile çevrilen değer toplanır.",
          i: "Yalnız + işlecinin metinlerde ayrı bir anlamı var.",
          t: [
            [
              `${a + b}\n${a * b}\n${a + b}`,
              "İlk satırda '…' metindir; + birleştirme yapar.",
            ],
          ],
        };
      },
      (r) => {
        const a = int(r, 10, 50);
        const m = pick(r, ["px", "cm", "kg"]);
        return {
          k: `
          console.log(Number('${a}${m}'));
          console.log(parseInt('${a}${m}', 10));
          `,
          c: `
          NaN
          ${a}
          `,
          n: "Number metnin tamamını ister. parseInt baştaki sayıyı alır.",
          i: "İkisi harflere aynı tepkiyi vermez.",
          t: [[`${a}\n${a}`, "Number harf içeren metni çeviremez."]],
        };
      },
      (r) => {
        const a = int(r, 2, 6);
        const b = int(r, 2, 6);
        return {
          k: `
          const ilk = prompt('İlk sayı');
          const ikinci = prompt('İkinci sayı');
          console.log(ilk + ikinci);
          console.log(ilk - ikinci);
          `,
          g: [String(a), String(b)],
          c: `
          ${a}${b}
          ${a - b}
          `,
          n: "prompt metin verir: + birleştirir, - sayıya çevirip çıkarır.",
          i: "prompt'tan gelen değerin türü nedir?",
          t: [
            [
              `${a + b}\n${a - b}`,
              "prompt sayı değil metin verir; + bu yüzden birleştirir.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const a = int(r, 10, 40);
        return {
          s: "Metin olarak gelen yaşı sayıya çevirip 1 ekle.",
          k: `
          const yanit = '${a}';
          console.log(___(yanit) + 1);
          `,
          a: [["Number", "parseInt", "parseFloat"]],
          c: String(a + 1),
          n: "Number metni sayıya çevirir; böylece + toplama yapar.",
          i: "Sayı anlamına gelen, büyük harfle başlayan ad.",
          t: [[0, ["String"], "String metne çevirir; sonuç yine birleşir."]],
        };
      },
      {
        s: "Çevirinin başarısız olduğunu yakala.",
        k: `
        const adet = Number('beş');
        console.log(Number.___(adet));
        `,
        a: [["isNaN"]],
        c: "true",
        n: "Number.isNaN değerin NaN olup olmadığını söyler.",
        i: "“NaN mı?” sorusu.",
      },
      {
        s: "Türkçe yazılmış ondalık sayıyı çevir.",
        k: `
        const fiyat = '19,90';
        console.log(Number(fiyat.replace(___, ___)));
        `,
        a: [["','"], ["'.'"]],
        c: "19.9",
        n: "Virgül noktaya çevrilince Number metni okuyabilir.",
        i: "JavaScript ondalık ayırıcı olarak hangi işareti bekler?",
      },
    ],
    kaynaklar: [
      js("Global_Objects/Number", "Number()"),
      js("Global_Objects/parseInt", "parseInt"),
      mdn("Glossary/Falsy", "Falsy"),
    ],
  }),
);
