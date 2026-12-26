/** J07 ek dersleri: düzenli ifadeler, tarih ve saat. */
import { bolum, ders, int, js, pick, rehber } from "./ortak.ts";

export const EK = [
  ders("j07-duzenli-ifadeler", {
    neden:
      "“Beş rakamlı mı?”, “içinde tarih geçiyor mu?” gibi soruları karakter karakter döngüyle sormak uzundur. Düzenli ifade aranan biçimi tek satırda anlatır.",
    nerede: "Form denetimi, metinden veri çıkarma, toplu bul ve değiştir.",
    hedefler: [
      "Basit bir kalıbı okur ve yazar.",
      "Bir metnin bütününü ya da içindeki parçaları denetler.",
    ],
    on: ["j07-metin-islemleri"],
    sure: 45,
    zorluk: 3,
    giris: [
      bolum(
        "Kalıp iki eğik çizgi arasına yazılır",
        "/kalıp/ bir düzenli ifadedir (regular expression). test, kalıbın metinde geçip geçmediğini söyler. \\d bir rakam demektir, + ise “bir ya da daha çok”.",
        String.raw`
        const rakam = /\d+/;
        console.log(rakam.test('oda 12'));
        console.log(rakam.test('oda'));
        `,
        `
        true
        false
        `,
      ),
      bolum(
        "Bütün metni denetlemek",
        "test, kalıbı metnin herhangi bir yerinde arar. ^ başı, $ sonu gösterir; ikisini birden yazınca metnin tamamı kalıba uymak zorundadır.",
        String.raw`
        console.log(/\d{5}/.test('no: 06100!'));
        console.log(/^\d{5}$/.test('no: 06100!'));
        console.log(/^\d{5}$/.test('06100'));
        `,
        `
        true
        false
        true
        `,
      ),
      bolum(
        "En çok kullanılan parçalar",
        "Kalıbı soldan sağa, parça parça oku.",
        undefined,
        undefined,
        {
          table: {
            head: ["Parça", "Anlamı"],
            rows: [
              ["\\d", "bir rakam"],
              ["\\s", "bir boşluk karakteri"],
              ["[abc]", "a, b ya da c"],
              ["[^abc]", "a, b ve c dışında bir karakter"],
              ["{2,4}", "önceki parçadan 2 ile 4 arası"],
              ["+ , * , ?", "en az bir, hiç ya da çok, olsa da olur"],
              ["^ ve $", "metnin başı ve sonu"],
              ["a|b", "a ya da b"],
            ],
          },
        },
      ),
    ],
    ayrinti: [
      bolum(
        "Eşleşen parçayı almak",
        "match ilk eşleşmeyi dizi olarak verir, eşleşme yoksa null. Kalıpta ayraç içine aldığın bölümler gruptur ve dizide sırayla gelir.",
        String.raw`
        const m = 'Teslim: 24.12.2026'.match(/(\d{2})\.(\d{2})\.(\d{4})/);
        console.log(m[0]);
        console.log(m[3], m[2], m[1]);
        console.log('yarın'.match(/\d/));
        `,
        `
        24.12.2026
        2026 12 24
        null
        `,
      ),
      bolum(
        "Hepsini bulmak: g",
        "Kalıbın sonundaki harflere bayrak denir. g bütün eşleşmeleri, i büyük-küçük harf ayırmadan arar.",
        String.raw`
        const metin = '#js ile #css';
        console.log(metin.match(/#\w+/g));
        console.log('Elma'.match(/e/i)[0]);
        `,
        `
        [ '#js', '#css' ]
        E
        `,
      ),
      bolum(
        "Bul ve değiştir",
        "replace kalıp da kabul eder. Yerine yazılacak metinde $1 ilk grubu gösterir.",
        String.raw`
        console.log('a   b  c'.replace(/\s+/g, ' '));
        console.log('2026-12-24'.replace(/(\d+)-(\d+)-(\d+)/, '$3.$2.$1'));
        `,
        `
        a b c
        24.12.2026
        `,
      ),
      bolum(
        "Türkçe harfler",
        "\\w yalnız İngilizce harfleri, rakamı ve alt çizgiyi tanır. Bütün dillerin harfleri için u bayrağıyla \\p{L} yaz.",
        String.raw`
        console.log(/^\w+$/.test('ışık'));
        console.log(/^\p{L}+$/u.test('ışık'));
        `,
        `
        false
        true
        `,
      ),
      bolum(
        "Nokta her karakterdir",
        "Kalıpta nokta “herhangi bir karakter” demektir. Gerçek noktayı aramak için önüne ters bölü koy.",
        String.raw`
        console.log(/a.c/.test('abc'), /a\.c/.test('abc'));
        `,
        "true false",
      ),
      bolum(
        "Ne zaman kullanma?",
        "Tek bir sözcük arıyorsan includes daha okunaklıdır. HTML ve JSON gibi iç içe biçimleri düzenli ifadeyle çözme; onların kendi okuyucuları vardır. E-posta denetimini de kısa tut: gerçek doğrulama, adrese gönderilen iletidir.",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta std::regex vardır ve kalıp metin olarak verilir, bu yüzden ters bölüler iki kez yazılır. JavaScript'te /…/ yazımı dilin parçasıdır.",
      ),
    ],
    terimler: [
      [
        "düzenli ifade",
        "regular expression",
        "Metinde aranan biçimi anlatan kalıp; kısaca regex.",
      ],
      [
        "yakalama grubu",
        "capturing group",
        "Kalıpta ayraç içine alınan ve ayrıca saklanan bölüm.",
      ],
      [
        "bayrak",
        "flag",
        "Kalıbın sonuna yazılan ve aramanın kuralını değiştiren harf.",
      ],
    ],
    hatalar: [
      [
        "/\\d{5}/ ile posta kodu denetlemek",
        "İçinde beş rakam geçen her metin kabul edilir.",
        "Başına ^, sonuna $ koy.",
      ],
      [
        "metin.match(kalıp)[0] yazmak",
        "Eşleşme yoksa match null verir ve hata çıkar.",
        "metin.match(kalıp)?.[0] yaz ya da önce denetle.",
      ],
      [
        "Türkçe ad için \\w kullanmak",
        "ç, ğ, ı, ö, ş, ü tanınmaz.",
        "\\p{L} ve u bayrağını kullan.",
      ],
    ],
    gercek: [
      "Kod editörünün “Bul” kutusundaki düzenli ifade seçeneği aynı yazımı kullanır.",
      "Kayıt dosyasından hata satırlarını ayıklamak çoğu zaman tek bir kalıptır.",
    ],
    kavram: [
      {
        s: "/^\\d+$/ hangi metne uyar?",
        d: "2026",
        y: {
          "yıl 2026": "^ metnin başında rakam ister.",
          "20.26": "Nokta rakam değildir.",
          "boş metin": "+ en az bir rakam ister.",
        },
        n: "Baştan sona yalnız rakam olmalıdır.",
        i: "^ ve $ ne istiyor?",
      },
      {
        s: "Kalıpta gerçek bir nokta nasıl aranır?",
        d: "\\.",
        y: {
          ".": "Tek başına nokta her karaktere uyar.",
          "'.'": "Tırnak da kalıbın parçası sayılır.",
        },
        n: "Özel anlamı olan karakterin önüne ters bölü konur.",
        i: "Özel anlamı kaldıran işaret.",
      },
      {
        s: "Eşleşme yokken match ne verir?",
        d: "null",
        y: {
          "[]": "Boş dizi değil, null gelir.",
          false: "Doğru-yanlış veren metot test'tir.",
        },
        n: "Bu yüzden sonucu kullanmadan önce denetle.",
        i: "“Yok” anlamındaki değer.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 10, 99), int(r, 100, 999)];
        return {
          k: String.raw`
          const m = 'kod ${a} ve ${b}'.match(/\d+/g);
          console.log(m.length, m[1]);
          `,
          c: `2 ${b}`,
          n: "g bayrağı bütün sayı parçalarını bulur.",
          i: "Kaç rakam topluluğu var?",
          t: [[`5 ${b}`, "+ yan yana rakamları tek parça sayar."]],
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        const m = pick(r, ["1234", "12345", "123"]);
        return {
          k: String.raw`
          console.log(/^\d{${n}}$/.test('${m}'));
          console.log(/^\d{2,}$/.test('${m}'));
          `,
          c: `
          ${m.length === n}
          true
          `,
          n: `Metinde ${m.length} rakam var. {${n}} tam ${n}, {2,} en az 2 ister.`,
          i: "Rakamları say.",
        };
      },
      (r) => {
        const [a, b] = [
          pick(r, ["Ada", "Can", "Ece"]),
          pick(r, ["Kaya", "Demir", "Aksoy"]),
        ];
        return {
          k: String.raw`
        console.log('${b}, ${a}'.replace(/(\w+), (\w+)/, '$2 $1'));
        `,
          c: `${a} ${b}`,
          n: "İlk grup soyad, ikinci grup addır; ters sırayla yazılır.",
          i: "$1 ve $2 hangi sözcükler?",
        };
      },
    ],
    bosluk: [
      {
        s: "Metnin tamamı dört rakam mı?",
        k: String.raw`
        const pin = /^\d___$/;
        console.log(pin.test('1234'), pin.test('12345'));
        `,
        a: [["{4}", "{4,4}", "\\d\\d\\d", "\\d{3}"]],
        c: "true false",
        n: "{4}, önceki parçadan tam dört tane ister.",
        i: "Süslü ayraç içinde sayı.",
        t: [
          [0, ["+"], "+ beş rakamı da kabul eder."],
          [0, ["{4,}"], "{4,} dört ya da daha çok demektir."],
        ],
      },
      (r) => {
        const l = [int(r, 1, 3), int(r, 4, 6), int(r, 7, 9)];
        return {
          s: "Bütün eşleşmeleri bul.",
          k: String.raw`
        console.log('a${l[0]}b${l[1]}c${l[2]}'.match(/\d/___).join('+'));
        `,
          a: [["g"]],
          c: l.join("+"),
          n: "g olmadan yalnız ilk eşleşme gelir.",
          i: "“Global” sözcüğünün ilk harfi.",
          t: [[0, ["i"], "i yalnız büyük-küçük harf ayrımını kaldırır."]],
        };
      },
      {
        s: "Kalıbın metinde geçip geçmediğini sor.",
        k: String.raw`
        const bosluk = /\s/;
        console.log(bosluk.___('iki sözcük'));
        `,
        a: [["test"]],
        c: "true",
        n: "test true ya da false verir.",
        i: "Denemek, sınamak.",
        t: [[0, ["match"], "match metnin metodudur; kalıbın değil."]],
      },
    ],
    kaynaklar: [
      rehber("Regular_expressions", "Regular expressions"),
      js("Global_Objects/RegExp/test", "RegExp.prototype.test()"),
      js("Global_Objects/String/match", "String.prototype.match()"),
    ],
  }),
  ders("j07-tarih-ve-saat", {
    neden:
      "Ocak ayının numarası 0'dır, “2026-12-24” metni saat dilimine göre bir gün önceyi gösterebilir. Tarih hataları çoğu zaman yılda birkaç gün görünür ve zor bulunur.",
    nerede: "Son teslim günü, kalan süre, sıralama, sunucu kayıtları.",
    hedefler: [
      "Tarih kurar, parçalarını okur ve iki tarihin farkını bulur.",
      "Saklanan an ile ekranda yazılan yerel tarihi ayırır.",
    ],
    on: ["j07-metin-islemleri", "j06-nesneler"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Date bir anı saklar",
        "Date nesnesi, 1 Ocak 1970'ten (UTC) beri geçen milisaniye sayısını tutar. UTC, dünyanın ortak saatidir. getTime bu sayıyı verir.",
        `
        const t = new Date('2026-12-24T09:30:00Z');
        console.log(t.toISOString());
        console.log(t.getTime());
        `,
        `
        2026-12-24T09:30:00.000Z
        1798104600000
        `,
      ),
      bolum(
        "Aylar 0'dan başlar",
        "Ay numarası 0 ile 11 arasındadır; gün 1'den başlar. getUTCDay haftanın gününü verir ve 0 pazardır.",
        `
        const t = new Date(Date.UTC(2026, 11, 24));
        console.log(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
        const gunler = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
        console.log(gunler[t.getUTCDay()]);
        `,
        `
        2026 12 24
        Pe
        `,
      ),
      bolum(
        "İki tarihin farkı",
        "Tarihleri çıkarınca milisaniye farkı çıkar. Güne çevirmek için bir gündeki milisaniyeye böl.",
        `
        const GUN = 24 * 60 * 60 * 1000;
        const bas = new Date('2026-12-24T00:00:00Z');
        const son = new Date('2027-01-01T00:00:00Z');
        console.log((son - bas) / GUN);
        `,
        "8",
      ),
    ],
    ayrinti: [
      bolum(
        "Gün eklemek",
        "Ayın son gününü sen hesaplama. setUTCDate taşan günü sonraki aya kendisi geçirir. Bu metot nesneyi yerinde değiştirir; kopya üzerinde çalış.",
        `
        function gunEkle(t, n) {
            const y = new Date(t);
            y.setUTCDate(y.getUTCDate() + n);
            return y;
        }
        const t = new Date('2026-12-30T00:00:00Z');
        console.log(gunEkle(t, 3).toISOString().slice(0, 10));
        console.log(t.toISOString().slice(0, 10));
        `,
        `
        2027-01-02
        2026-12-30
        `,
      ),
      bolum(
        "UTC mi, yerel saat mi?",
        "getHours ve getDate bilgisayarın saat dilimini, getUTCHours ve getUTCDate ortak saati kullanır. Türkiye saati ortak saatten üç saat ileridedir: UTC 22.30, Türkiye'de ertesi gün 01.30'dur.",
        `
        const t = new Date('2026-12-24T22:30:00Z');
        console.log(t.getUTCDate(), t.getUTCHours());
        const tr = new Date(t.getTime() + 3 * 60 * 60 * 1000);
        console.log(tr.getUTCDate(), tr.getUTCHours());
        `,
        `
        24 22
        25 1
        `,
      ),
      bolum(
        "Saklarken ve gösterirken",
        "Dosyaya ve sunucuya toISOString ile yaz: biçimi tektir ve metin olarak sıralanınca da doğru sıraya girer. Ekranda ise tarayıcıda toLocaleDateString('tr-TR') kullan; ay adlarını ve sırayı kendisi düzenler.",
        `
        const l = ['2027-01-02', '2026-12-30', '2026-02-11'];
        console.log(l.toSorted());
        `,
        "[ '2026-02-11', '2026-12-30', '2027-01-02' ]",
      ),
      bolum(
        "Geçersiz tarih",
        "Okunamayan metin hata vermez, geçersiz bir Date üretir. getTime NaN verir; kullanmadan önce bunu denetle.",
        `
        const t = new Date('yarın');
        console.log(Number.isNaN(t.getTime()));
        `,
        "true",
      ),
      bolum(
        "Yalnız tarih, yalnız metin",
        "new Date('2026-12-24') UTC gece yarısı, new Date('2026-12-24T00:00') yerel gece yarısı sayılır. Doğum günü gibi saati olmayan bir bilgiyi 'YYYY-AA-GG' metni olarak saklamak çoğu zaman daha güvenlidir.",
      ),
      bolum(
        "C++ ile farkı",
        "C++20'de std::chrono takvim ve saat dilimi türleri sunar; gün ile saniye karışırsa derleyici uyarır. JavaScript'te her şey milisaniyedir, birimi sen takip edersin.",
      ),
    ],
    terimler: [
      [
        "eşgüdümlü evrensel zaman",
        "UTC",
        "Saat dilimlerinin ortak başlangıç saati.",
      ],
      [
        "zaman damgası",
        "timestamp",
        "Bir anı, 1970 başından beri geçen süreyle anlatan sayı.",
      ],
      [
        "ISO 8601",
        "ISO 8601",
        "Tarihi 2026-12-24T09:30:00Z biçiminde yazan ortak kural.",
      ],
    ],
    hatalar: [
      [
        "new Date(2026, 12, 24) yazmak",
        "Ay 0'dan başlar; 12 sonraki yılın ocağıdır.",
        "Aralık için 11 yaz.",
      ],
      [
        "getDay ile ayın gününü okumak",
        "getDay haftanın gününü verir.",
        "Ayın günü için getDate kullan.",
      ],
      [
        "İki tarihi === ile karşılaştırmak",
        "İki ayrı nesne hiçbir zaman eşit değildir.",
        "a.getTime() === b.getTime() yaz.",
      ],
    ],
    gercek: [
      "Sunucu kayıtları UTC tutulur, ekranda kullanıcının saatine çevrilir.",
      "Dosya adını 2026-12-24-yedek diye yazmak, dosyaları kendiliğinden sıraya sokar.",
    ],
    kavram: [
      {
        s: "Date.UTC(2026, 0, 1) hangi gündür?",
        d: "1 Ocak 2026",
        y: {
          "1 Aralık 2025": "0 bir önceki ay değil, ilk aydır.",
          "Geçersiz tarih": "0 geçerli bir ay numarasıdır.",
        },
        n: "Ay numarası 0'dan başlar.",
        i: "Dizilerdeki ilk sıra numarası gibi.",
      },
      {
        s: "Tarihi dosyaya yazarken hangisi en sağlamdır?",
        d: "toISOString()",
        y: {
          "toLocaleDateString()": "Sonuç dile ve bölgeye göre değişir.",
          "getDay()": "Yalnız haftanın gününü verir.",
        },
        n: "Her bilgisayarda aynı metni üretir.",
        i: "Biçimi hiç değişmeyen.",
      },
      {
        s: "Geçersiz bir tarihin getTime sonucu nedir?",
        d: "NaN",
        y: {
          "0": "0 geçerli bir andır: 1970'in başı.",
          null: "Sayı veren metot null döndürmez.",
        },
        n: "Number.isNaN ile denetle.",
        i: "“Sayı değil”.",
      },
    ],
    cikti: [
      (r) => {
        const g = int(r, 1, 20);
        const f = int(r, 2, 8);
        return {
          k: `
          const a = new Date(Date.UTC(2026, 4, ${g}));
          const b = new Date(Date.UTC(2026, 4, ${g + f}));
          console.log((b - a) / 86400000);
          `,
          c: `${f}`,
          n: "86400000, bir gündeki milisaniyedir.",
          i: "Günleri çıkar.",
        };
      },
      (r) => {
        const ay = int(r, 0, 10);
        return {
          k: `
          const t = new Date(Date.UTC(2026, ${ay}, 5));
          console.log(t.toISOString().slice(0, 10));
          `,
          c: `2026-${String(ay + 1).padStart(2, "0")}-05`,
          n: `${ay} numaralı ay, yılın ${ay + 1}. ayıdır.`,
          i: "Ay numarası kaçtan başlıyor?",
          t: [
            [
              `2026-${String(ay).padStart(2, "0")}-05`,
              "Yazılı biçimde ay 1'den, kodda 0'dan başlar.",
            ],
          ],
        };
      },
      {
        k: `
        const t = new Date(Date.UTC(2026, 0, 31));
        t.setUTCDate(t.getUTCDate() + 1);
        console.log(t.getUTCMonth(), t.getUTCDate());
        `,
        c: "1 1",
        n: "31 Ocak'tan sonraki gün 1 Şubat'tır; şubatın numarası 1'dir.",
        i: "Taşan gün ne olur?",
        t: [
          ["0 32", "setUTCDate taşan günü sonraki aya geçirir."],
          ["2 1", "Şubatın numarası 1'dir."],
        ],
      },
    ],
    bosluk: [
      {
        s: "24 Aralık 2026 tarihini kur.",
        k: `
        const t = new Date(Date.UTC(2026, ___, 24));
        console.log(t.toISOString().slice(0, 10));
        `,
        a: [["11", "12 - 1"]],
        c: "2026-12-24",
        n: "Aralık 11 numaralı aydır.",
        i: "Ay sırasından bir çıkar.",
        t: [[0, ["12"], "12, sonraki yılın ocağıdır."]],
      },
      (r) => {
        const s = int(r, 2, 9);
        return {
          s: "Farkı saate çevir.",
          k: `
          const a = new Date('2026-05-01T08:00:00Z');
          const b = new Date('2026-05-01T${String(8 + s).padStart(2, "0")}:00:00Z');
          console.log((b - a) / (60 * 60 * ___));
          `,
          a: [["1000"]],
          c: `${s}`,
          n: "Fark milisaniyedir: 60 × 60 × 1000.",
          i: "Bir saniyede kaç milisaniye var?",
          t: [[0, ["1", "60"], "Date farkı saniye değil milisaniye verir."]],
        };
      },
      {
        s: "Tarihin geçerli olup olmadığını denetle.",
        k: `
        const t = new Date('2026-99-99');
        console.log(Number.isNaN(t.___()));
        `,
        a: [["getTime", "valueOf"]],
        c: "true",
        n: "Geçersiz tarihin zaman sayısı NaN'dir.",
        i: "Milisaniye sayısını veren metot.",
      },
    ],
    kaynaklar: [
      js("Global_Objects/Date", "Date"),
      js("Global_Objects/Date/toISOString", "Date.prototype.toISOString()"),
      js("Global_Objects/Date/UTC", "Date.UTC()"),
    ],
  }),
];
