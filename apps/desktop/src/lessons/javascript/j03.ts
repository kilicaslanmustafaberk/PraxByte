/** J03 Karar ve döngü: if, switch, for, while. */
import { bolum, ders, dersler, int, js, pick, rehber } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j03-if-else", {
    neden:
      "Aynı program yağmurda şemsiye, güneşte gözlük önermelidir. if, programın duruma göre yol seçmesini sağlar.",
    nerede:
      "Not harfi, kargo ücreti, giriş denetimi, stok uyarısı: kuralı olan her yerde.",
    hedefler: [
      "if, else if ve else ile sıralı kararlar yazar.",
      "Koşulların sırasının sonucu nasıl değiştirdiğini açıklar.",
    ],
    on: ["j02-mantiksal"],
    sure: 30,
    zorluk: 1,
    giris: [
      bolum(
        "Bir koşul, iki yol",
        "Parantezdeki koşul doğruysa ilk süslü ayraç, değilse else bölümü çalışır. İkisi birden çalışmaz. else isteğe bağlıdır.",
        `
        const tutar = 180;
        if (tutar >= 200) {
          console.log('Kargo bedava');
        } else {
          console.log('Kargo 40 lira');
        }
        console.log('Sipariş hazır');
        `,
        `
        Kargo 40 lira
        Sipariş hazır
        `,
      ),
      bolum(
        "Sıralı koşullar",
        "else if yukarıdan aşağıya denenir ve ilk doğru koşulda durur. Bu yüzden 85 puan için yalnız B yazılır; 85 >= 50 de doğrudur ama oraya gelinmez.",
        `
        const puan = 85;
        if (puan >= 90) {
          console.log('A');
        } else if (puan >= 75) {
          console.log('B');
        } else if (puan >= 50) {
          console.log('C');
        } else {
          console.log('Kaldı');
        }
        `,
        "B",
      ),
    ],
    ayrinti: [
      bolum(
        "Sıra yanlış olursa",
        "En geniş koşul başa yazılırsa diğerlerine sıra gelmez. Aşağıda 95 puan C alır. Büyükten küçüğe sıralamak ya da aralığı tam yazmak sorunu çözer.",
        `
        const puan = 95;
        if (puan >= 50) {
          console.log('C');
        } else if (puan >= 90) {
          console.log('A');
        }
        `,
        "C",
      ),
      bolum(
        "Erken çıkış",
        "İç içe if yazmak yerine geçersiz durumları baştan elemek kodu düzleştirir. return fonksiyondan hemen çıkar; fonksiyonları ileride ayrıntılı göreceksin.",
        `
        function girisDenetle(ad, parola) {
          if (!ad) return 'Adını yaz';
          if (parola.length < 8) return 'Parola en az 8 karakter olmalı';
          return 'Hoş geldin ' + ad;
        }
        console.log(girisDenetle('', '12345678'));
        console.log(girisDenetle('Ada', '123'));
        console.log(girisDenetle('Ada', '12345678'));
        `,
        `
        Adını yaz
        Parola en az 8 karakter olmalı
        Hoş geldin Ada
        `,
      ),
      bolum(
        "Süslü ayraç koy",
        "Tek satır için ayraç zorunlu değildir; ama ikinci satırı eklediğinde o satır if'in dışında kalır. Aşağıda ikinci satır koşul yanlış olsa da çalışır.",
        `
        const stok = 5;
        if (stok === 0)
          console.log('Tükendi');
          console.log('Satışı kapat');
        `,
        "Satışı kapat",
        {
          not: "Girinti motor için anlam taşımaz; blok yalnız süslü ayraçla kurulur.",
        },
      ),
      bolum(
        "C++ ile farkı",
        "Yazım aynıdır. Fark koşulun değerindedir: JavaScript'te metin, dizi ya da null da koşul olabilir ve doğru ya da yanlış sayılır.",
      ),
    ],
    terimler: [
      ["koşul", "condition", "Doğru ya da yanlış sayılan ifade."],
      ["blok", "block", "Süslü ayraçlar arasındaki deyimler."],
      [
        "erken çıkış",
        "early return",
        "Geçersiz durumda fonksiyondan hemen dönmek.",
      ],
    ],
    hatalar: [
      [
        "if (puan >= 50); yazmak",
        "Koşuldan sonraki noktalı virgül boş bir deyimdir; altındaki blok her zaman çalışır.",
        "Koşuldan sonra noktalı virgül koyma.",
      ],
      [
        "Koşulları küçükten büyüğe sıralamak",
        "İlk doğru koşul seçilir; geniş koşul diğerlerini gizler.",
        "En dar koşulu başa yaz.",
      ],
    ],
    gercek: [
      "Banka uygulaması para gönderirken sırayla sorar: tutar geçerli mi, bakiye yeterli mi, günlük sınır aşıldı mı. İlk sorun kullanıcıya gösterilir.",
      "Hava durumu uygulaması dereceye göre simge seçer.",
    ],
    kavram: [
      {
        s: "puan 95 iken ne yazılır?",
        k: `
        if (puan >= 50) console.log('C');
        else if (puan >= 90) console.log('A');
        `,
        d: "Yalnız C",
        y: {
          "Yalnız A": "İlk koşul da doğru; ikinciye hiç bakılmaz.",
          "C ve A": "else if zincirinde yalnız bir bölüm çalışır.",
        },
        n: "Zincir ilk doğru koşulda biter.",
        i: "Koşullar hangi sırayla denenir?",
      },
      {
        s: "else ne zaman çalışır?",
        d: "Üstündeki koşulların hiçbiri doğru değilse",
        y: {
          "Her zaman en sonda":
            "Üstteki koşullardan biri doğruysa else atlanır.",
          "Son koşul doğruysa": "O zaman o koşulun kendi bloğu çalışır.",
        },
        n: "else, geriye kalan bütün durumları karşılar.",
        i: "“Yoksa” sözcüğünü düşün.",
      },
      {
        s: "if (ad) koşulu ad = '' iken nasıl davranır?",
        d: "Yanlış sayılır, blok çalışmaz",
        y: {
          "Doğru sayılır": "Boş metin yanlış sayılan değerlerdendir.",
          "Hata verir": "Her değer koşul olabilir.",
        },
        n: "Boş metin yanlış sayılır; bu, alanın doldurulup doldurulmadığını sormanın kısa yoludur.",
        i: "Yanlış sayılan değerleri hatırla.",
      },
    ],
    cikti: [
      (r) => {
        const p = int(r, 20, 100);
        return {
          k: `
          const puan = ${p};
          if (puan >= 85) {
            console.log('Pekiyi');
          } else if (puan >= 50) {
            console.log('Geçti');
          } else {
            console.log('Kaldı');
          }
          console.log('Bitti');
          `,
          c: `
          ${p >= 85 ? "Pekiyi" : p >= 50 ? "Geçti" : "Kaldı"}
          Bitti
          `,
          n: "Zincirden yalnız bir satır çalışır. Son satır zincirin dışındadır.",
          i: "Koşulları yukarıdan aşağıya dene; ilk doğruda dur.",
          t:
            p >= 85
              ? [
                  [
                    "Pekiyi\nGeçti\nBitti",
                    "İlk doğru koşuldan sonra zincir biter.",
                  ],
                ]
              : [],
        };
      },
      (r) => {
        const s = int(r, 1, 9);
        return {
          k: `
          const stok = ${s};
          if (stok === 0)
            console.log('Tükendi');
            console.log('Sayfa hazır');
          `,
          c: "Sayfa hazır",
          n: "Süslü ayraç olmadığı için if yalnız ilk satırı kapsar.",
          i: "Girintiye değil ayraçlara bak.",
          t: [["", "İkinci satır if'in içinde değil; her durumda çalışır."]],
        };
      },
      (r) => {
        const a = int(r, 1, 20);
        const b = int(r, 1, 20);
        return {
          k: `
          const a = ${a};
          const b = ${b};
          let buyuk = a;
          if (b > buyuk) {
            buyuk = b;
          }
          console.log(buyuk);
          `,
          c: String(Math.max(a, b)),
          n: "Önce a büyük sayılır; b daha büyükse yerine geçer.",
          i: "if bloğu çalışacak mı?",
        };
      },
    ],
    bosluk: [
      (r) => {
        const y = int(r, 18, 60);
        return {
          s: "18 yaşını dolduranlar girebilsin. (18 dahil)",
          k: `
          const giris = (yas) => {
            if (yas ___ 18) return 'Girebilir';
            return 'Giremez';
          };
          console.log(giris(18), giris(${y}), giris(17));
          `,
          a: [[">="]],
          c: "Girebilir Girebilir Giremez",
          n: "18 dahil olduğu için büyük ya da eşit işleci gerekir.",
          i: "Sınır değerin kendisi de kabul edilmeli.",
          t: [[0, [">"], "Tam 18 yaşındaki dışarıda kalır."]],
        };
      },
      {
        s: "Üç yollu kararı tamamla.",
        k: `
        const derece = 5;
        if (derece > 25) {
          console.log('Sıcak');
        } ___ (derece > 10) {
          console.log('Ilık');
        } ___ {
          console.log('Soğuk');
        }
        `,
        a: [["else if"], ["else"]],
        c: "Soğuk",
        n: "Ara koşul else if, kalan her durum else ile yazılır.",
        i: "İkinci yolun koşulu var, üçüncünün yok.",
      },
      {
        s: "Boş adı erken yakala.",
        k: `
        function selam(ad) {
          if (___ad) return 'Adını yaz';
          return 'Merhaba ' + ad;
        }
        console.log(selam(''));
        console.log(selam('Ece'));
        `,
        a: [["!"]],
        c: `
        Adını yaz
        Merhaba Ece
        `,
        n: "Boş metin yanlış sayılır; ! onu doğruya çevirir ve uyarı döner.",
        i: "“Değil” işleci.",
      },
    ],
    kaynaklar: [
      js("Statements/if...else", "if...else"),
      rehber("Control_flow_and_error_handling", "Control flow"),
    ],
  }),

  ders("j03-switch", {
    neden:
      "Aynı değeri beş ayrı seçenekle karşılaştırırken else if zinciri kalabalıklaşır. switch seçenekleri alt alta, tek bakışta görünür yazar.",
    nerede:
      "Menü seçimleri, komut adları, sipariş durumları gibi belirli sayıda seçeneği olan değerlerde.",
    hedefler: [
      "switch, case, break ve default kullanır.",
      "break unutulunca ne olduğunu açıklar.",
    ],
    on: ["j03-if-else"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Seçenekleri sıralamak",
        "switch parantezdeki değeri case satırlarıyla sırayla karşılaştırır. Eşleşen satırdan başlar, break görünce çıkar. Hiçbiri eşleşmezse default çalışır.",
        `
        const durum = 'kargoda';
        switch (durum) {
          case 'hazırlanıyor':
            console.log('Paketleniyor');
            break;
          case 'kargoda':
            console.log('Yola çıktı');
            break;
          default:
            console.log('Bilinmeyen durum');
        }
        `,
        "Yola çıktı",
      ),
      bolum(
        "break yoksa sonraki case de çalışır",
        "Motor eşleşen yerden aşağı doğru devam eder ve break görene kadar durmaz. Unutulan break'in belirtisi, fazladan yazılan satırlardır.",
        `
        const secim = 1;
        switch (secim) {
          case 1:
            console.log('Çay');
          case 2:
            console.log('Kahve');
            break;
          case 3:
            console.log('Su');
        }
        `,
        `
        Çay
        Kahve
        `,
      ),
      bolum(
        "Birkaç değere aynı yanıt",
        "Bu davranış bilerek de kullanılır: boş case'ler alt alta yazılır ve ortak satıra düşer.",
        `
        const gun = 'Pazar';
        switch (gun) {
          case 'Cumartesi':
          case 'Pazar':
            console.log('Hafta sonu');
            break;
          default:
            console.log('Hafta içi');
        }
        `,
        "Hafta sonu",
      ),
    ],
    ayrinti: [
      bolum(
        "Karşılaştırma === ile yapılır",
        "switch tür çevirmez. Kullanıcıdan gelen '1' metni, case 1 ile eşleşmez.",
        `
        const secim = '1';
        switch (secim) {
          case 1:
            console.log('Sayı olan 1');
            break;
          default:
            console.log('Eşleşme yok');
        }
        `,
        "Eşleşme yok",
      ),
      bolum(
        "Nesneyle eşleme",
        "Her seçeneğin yanıtı yalnız bir değerse, nesneden okumak daha kısadır. Nesneleri J06 modülünde ayrıntılı göreceksin.",
        `
        const adlar = { tr: 'Türkçe', en: 'İngilizce' };
        console.log(adlar['en'] ?? 'Bilinmeyen dil');
        console.log(adlar['de'] ?? 'Bilinmeyen dil');
        `,
        `
        İngilizce
        Bilinmeyen dil
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta case yalnız tam sayı, char ve enum gibi sabitler alır. JavaScript'te metin ve her tür değer yazılabilir. break kuralı aynıdır.",
      ),
    ],
    terimler: [
      [
        "aşağı düşme",
        "fall-through",
        "break olmadığı için sonraki case'in de çalışması.",
      ],
      [
        "varsayılan bölüm",
        "default",
        "Hiçbir case eşleşmeyince çalışan bölüm.",
      ],
    ],
    hatalar: [
      [
        "break yazmayı unutmak",
        "Eşleşen case'ten sonraki satırlar da çalışır.",
        "Her case'i break ya da return ile bitir.",
      ],
      [
        "case puan > 50: yazmak",
        "case bir koşul değil, karşılaştırılacak değer alır; sonuç true/false ile puan karşılaştırılır.",
        "Aralıklar için if / else if kullan.",
      ],
    ],
    gercek: [
      "Oyunda basılan tuşa göre yön seçmek: ArrowUp, ArrowDown, ArrowLeft, ArrowRight.",
      "Sohbet botunda /yardim, /temizle gibi komut adlarını ayırmak.",
    ],
    kavram: [
      {
        s: "Eşleşen case'te break yoksa ne olur?",
        d: "Sonraki case'in satırları da çalışır",
        y: {
          "Program hata verir": "Yazım geçerlidir; hata oluşmaz.",
          "switch başa döner": "switch döngü değildir.",
        },
        n: "break olmadan yürütme aşağı doğru sürer.",
        i: "“Aşağı düşme” davranışını düşün.",
      },
      {
        s: "Hangisi switch için uygun değildir?",
        d: "Puanın 0-49, 50-84, 85-100 aralıklarından hangisinde olduğu",
        y: {
          "Basılan ok tuşunun adı":
            "Belirli sayıda metin değeri var; switch'e uygundur.",
          "Siparişin durum kodu": "Belirli kodlar switch'e uygundur.",
        },
        n: "case tek değer karşılaştırır; aralıklar if ile daha açık yazılır.",
        i: "Hangisinde tek tek değer değil, aralık var?",
      },
      {
        s: "switch ('2') içinde case 2: çalışır mı?",
        d: "Hayır, karşılaştırma === ile yapılır",
        y: {
          "Evet, metin sayıya çevrilir": "switch tür çevirmez.",
          "Hata oluşur": "Eşleşme olmaz, hata da olmaz.",
        },
        n: "'2' metin, 2 sayıdır; === false verir.",
        i: "Eşitliğin hangi türü kullanılıyor?",
      },
    ],
    cikti: [
      (r) => {
        const s = int(r, 1, 3);
        const l = ["Bir", "İki", "Üç"];
        return {
          k: `
          switch (${s}) {
            case 1:
              console.log('Bir');
            case 2:
              console.log('İki');
            case 3:
              console.log('Üç');
          }
          `,
          c: l.slice(s - 1).join("\n"),
          n: "Hiç break yok; eşleşen satırdan sona kadar hepsi çalışır.",
          i: "break satırlarını ara.",
          t:
            s < 3
              ? [
                  [
                    l[s - 1] as string,
                    "break olmadığı için sonraki case'ler de çalışır.",
                  ],
                ]
              : [],
        };
      },
      (r) => {
        const a = pick(r, ["Ocak", "Şubat", "Mart", "Nisan"]);
        return {
          k: `
          const ay = '${a}';
          switch (ay) {
            case 'Aralık':
            case 'Ocak':
            case 'Şubat':
              console.log('Kış');
              break;
            default:
              console.log('Kış değil');
          }
          `,
          c: /Ocak|Şubat/.test(a) ? "Kış" : "Kış değil",
          n: "Alt alta yazılan boş case'ler aynı satıra düşer.",
          i: "Ay listede var mı?",
        };
      },
      (r) => {
        const n = int(r, 1, 2);
        return {
          k: `
          const girilen = '${n}';
          switch (Number(girilen)) {
            case 1:
              console.log('Kayıt');
              break;
            case 2:
              console.log('Çıkış');
              break;
            default:
              console.log('Geçersiz');
          }
          `,
          c: n === 1 ? "Kayıt" : "Çıkış",
          n: "Number ile çevrilen değer case'teki sayıyla eşleşir.",
          i: "Metin, switch'e girmeden önce sayıya çevriliyor.",
          t: [["Geçersiz", "Number metni sayıya çevirdiği için eşleşme olur."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Yalnız 'Sol' yazılması için eksik deyimi koy.",
        k: `
        const tus = 'ArrowLeft';
        switch (tus) {
          case 'ArrowLeft':
            console.log('Sol');
            ___;
          case 'ArrowRight':
            console.log('Sağ');
        }
        `,
        a: [["break"]],
        c: "Sol",
        n: "break switch'ten çıkar.",
        i: "“Kırmak” anlamına gelen sözcük.",
        t: [[0, ["continue"], "continue yalnız döngülerde kullanılır."]],
      },
      {
        s: "Tanınmayan komutlar için son bölümü yaz.",
        k: `
        const komut = '/dans';
        switch (komut) {
          case '/yardim':
            console.log('Komut listesi');
            break;
          ___:
            console.log('Böyle bir komut yok');
        }
        `,
        a: [["default"]],
        c: "Böyle bir komut yok",
        n: "default, eşleşme olmadığında çalışır.",
        i: "“Varsayılan” sözcüğünün İngilizcesi.",
        t: [[0, ["else"], "else yalnız if ile kullanılır."]],
      },
      (r) => {
        const d = pick(r, ["evet", "Evet"]);
        return {
          s: "'evet' ile 'Evet' aynı yanıtı alsın.",
          k: `
          const yanit = '${d}';
          switch (yanit) {
            ___ 'evet':
            ___ 'Evet':
              console.log('Onaylandı');
              break;
            default:
              console.log('Vazgeçildi');
          }
          `,
          a: [["case"], ["case"]],
          c: "Onaylandı",
          n: "İki case alt alta yazılınca ikisi de aynı satıra düşer.",
          i: "Her seçenek aynı sözcükle başlar.",
        };
      },
    ],
    kaynaklar: [
      js("Statements/switch", "switch"),
      js("Statements/break", "break"),
    ],
  }),

  ders("j03-for", {
    neden:
      "Yüz satır yazdırmak için yüz satır kod yazılmaz. for, bir işi belirli sayıda tekrarlar.",
    nerede: "Listedeki her öğeyi işlerken, toplam alırken, tablo çizerken.",
    hedefler: [
      "for döngüsünün üç bölümünü ve çalışma sırasını açıklar.",
      "for...of ile dizi gezer; break ve continue kullanır.",
    ],
    on: ["j03-if-else"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Döngünün üç bölümü",
        [
          "for (başlangıç; koşul; artırma) yazılır. Başlangıç bir kez çalışır. Sonra koşul sorulur; doğruysa gövde, ardından artırma çalışır ve yeniden koşula dönülür.",
          "Aşağıdaki program 1'den 5'e kadar olan sayıları toplar. toplam döngüden önce tanımlanır; içeride tanımlansaydı her turda sıfırlanırdı.",
        ],
        `
        let toplam = 0;

        for (let i = 1; i <= 5; i++) {
          toplam += i;
        }

        console.log(toplam);
        `,
        "15",
      ),
      bolum(
        "Dizi gezmek",
        "Dizinin ilk öğesi 0 numaradadır; son öğenin numarası uzunluktan bir eksiktir. Dizi, köşeli ayraçla yazılan sıralı bir listedir ve J05 modülünde ayrıntılı işlenir. Bu yüzden koşul i < dizi.length olur.",
        `
        const sehirler = ['İzmir', 'Bursa', 'Van'];
        for (let i = 0; i < sehirler.length; i++) {
          console.log(i, sehirler[i]);
        }
        `,
        `
        0 İzmir
        1 Bursa
        2 Van
        `,
      ),
      bolum(
        "for...of",
        "Sıra numarası gerekmiyorsa for...of öğeleri doğrudan verir. Sınırı yanlış yazma olasılığı da kalmaz.",
        `
        const fiyatlar = [45, 15, 420];
        let toplam = 0;
        for (const fiyat of fiyatlar) {
          toplam += fiyat;
        }
        console.log(toplam);
        `,
        "480",
      ),
    ],
    ayrinti: [
      bolum(
        "break ve continue",
        "break döngüyü bitirir. continue yalnız o turu keser ve sonraki tura geçer.",
        `
        for (const n of [3, -1, 8, 0, 5]) {
          if (n < 0) continue;
          if (n === 0) break;
          console.log(n);
        }
        `,
        `
        3
        8
        `,
      ),
      bolum(
        "İç içe döngü",
        "İçteki döngü, dıştakinin her turunda baştan sona çalışır. İki döngü 3 ve 2 tur atıyorsa gövde 6 kez çalışır.",
        `
        for (let satir = 1; satir <= 3; satir++) {
          let yazi = '';
          for (let sutun = 1; sutun <= satir; sutun++) {
            yazi += '*';
          }
          console.log(yazi);
        }
        `,
        `
        *
        **
        ***
        `,
      ),
      bolum(
        "for...in dizi için değildir",
        "for...in nesnenin özellik adlarını verir. Dizide kullanırsan sıra numaralarını metin olarak alırsın; toplama birleştirmeye döner.",
        `
        for (const i in ['a', 'b']) {
          console.log(i, typeof i, i + 1);
        }
        `,
        `
        0 string 01
        1 string 11
        `,
      ),
      bolum(
        "C++ ile farkı",
        "Klasik for aynıdır; yalnız int i yerine let i yazılır. C++'taki for (int x : dizi) karşılığı for (const x of dizi) biçimidir. Dizinin sınırını aşmak C++'ta tanımsız davranıştır, JavaScript'te undefined verir.",
        `
        const d = [1, 2];
        console.log(d[2]);
        `,
        "undefined",
      ),
    ],
    terimler: [
      ["döngü", "loop", "Bir bloğu koşul sürdükçe tekrarlayan yapı."],
      ["tur", "iteration", "Döngü gövdesinin bir kez çalışması."],
      ["sıra numarası", "index", "Öğenin dizideki yeri; 0'dan başlar."],
    ],
    hatalar: [
      [
        "i <= dizi.length yazmak",
        "Son turda dizi[length] okunur ve undefined gelir.",
        "i < dizi.length yaz.",
      ],
      [
        "Toplamı döngünün içinde tanımlamak",
        "Her turda yeniden sıfırlanır; dışarıdan da görünmez.",
        "let toplam = 0 satırını döngüden önce yaz.",
      ],
      [
        "Artırmayı yanlış yöne yazmak",
        "i = 10; i > 0; i++ koşulu hep doğru kalır ve döngü bitmez.",
        "Azalan döngüde i-- kullan.",
      ],
    ],
    gercek: [
      "Fatura toplamı, satır tutarları tek tek eklenerek bulunur.",
      "Müzik listesinde aranan şarkı bulununca break ile aramaya son verilir.",
    ],
    kavram: [
      {
        s: "for (let i = 0; i < 4; i++) gövdesi kaç kez çalışır?",
        d: "4",
        y: {
          "3": "0 da sayılır: 0, 1, 2, 3.",
          "5": "i 4 olunca koşul yanlış olur; gövde çalışmaz.",
        },
        n: "i sırasıyla 0, 1, 2, 3 olur.",
        i: "i'nin aldığı değerleri yaz.",
      },
      {
        s: "Beş öğeli dizinin son öğesi hangisidir?",
        d: "dizi[4]",
        y: {
          "dizi[5]": "Numaralar 0'dan başlar; 5 numarada öğe yoktur.",
          "dizi[-1]":
            "Köşeli ayraçta eksi numara çalışmaz; dizi.at(-1) kullanılır.",
        },
        n: "Son öğe length - 1 numarasındadır.",
        i: "İlk öğenin numarası kaç?",
      },
      {
        s: "Turu atlayıp sonrakiyle devam eden deyim hangisi?",
        d: "continue",
        y: {
          break: "break döngüyü tamamen bitirir.",
          return: "return fonksiyondan çıkar.",
        },
        n: "continue yalnız o anki turu keser.",
        i: "“Devam et” sözcüğünün İngilizcesi.",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 3, 7);
        const t = (n * (n + 1)) / 2;
        return {
          k: `
          let toplam = 0;
          for (let i = 1; i <= ${n}; i++) {
            toplam += i;
          }
          console.log(toplam);
          `,
          c: String(t),
          n: `1'den ${n} dahil toplam ${t} olur.`,
          i: `Koşul <= olduğu için ${n} de toplanır.`,
          t: [[String(t - n), `i <= ${n} koşulunda ${n} de toplama girer.`]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        return {
          k: `
          for (let i = ${a}; i < 10; i += 3) {
            console.log(i);
          }
          `,
          c: [a, a + 3, a + 6, a + 9].filter((x) => x < 10).join("\n"),
          n: "i her turda 3 artar; 10'a ulaşınca ya da geçince döngü biter.",
          i: "Artırma bölümü i++ değil.",
          t: [[[a, a + 1, a + 2].join("\n"), "i birer değil üçer artıyor."]],
        };
      },
      {
        k: `
        for (const n of [4, 7, 10, 3]) {
          if (n % 2 === 1) continue;
          if (n === 10) break;
          console.log(n);
        }
        console.log('son');
        `,
        c: `
        4
        son
        `,
        n: "4 yazılır, 7 tek olduğu için atlanır, 10'da döngü biter.",
        i: "continue atlar, break bitirir.",
        t: [["4\n10\nson", "10'da yazdırmadan önce break çalışır."]],
      },
    ],
    bosluk: [
      {
        s: "Dizinin bütün öğelerini yazdıracak koşulu tamamla.",
        k: `
        const d = ['a', 'b', 'c'];
        for (let i = 0; i ___ d.length; i++) {
          console.log(d[i]);
        }
        `,
        a: [["<", "!=="]],
        c: `
        a
        b
        c
        `,
        n: "Son geçerli numara length - 1'dir.",
        i: "Numaralar 0'dan başlıyor.",
        t: [
          [0, ["<="], "Son turda olmayan bir öğe okunur ve undefined yazılır."],
        ],
      },
      (r) => {
        const l = [int(r, 5, 30), int(r, 5, 30), int(r, 5, 30)];
        return {
          s: "for...of ile dizinin toplamını al.",
          k: `
          let toplam = 0;
          for (const x ___ [${l.join(", ")}]) {
            toplam ___ x;
          }
          console.log(toplam);
          `,
          a: [["of"], ["+="]],
          c: String(l.reduce((a, b) => a + b, 0)),
          n: "of öğelerin kendisini verir; += toplama ekler.",
          i: "Öğeleri veren sözcük iki harflidir.",
          t: [[0, ["in"], "in sıra numaralarını metin olarak verir."]],
        };
      },
      (r) => {
        const n = int(r, 3, 5);
        return {
          s: "Geriye doğru say.",
          k: `
          for (let i = ${n}; i > 0; i___) {
            console.log(i);
          }
          `,
          a: [["--", "-=1"]],
          c: Array.from({ length: n }, (_, i) => n - i).join("\n"),
          n: "Her turda i bir azalır; 0 olunca koşul yanlış olur.",
          i: "Sayı her turda azalmalı.",
          t: [
            [0, ["++"], "Sayı büyür, koşul hep doğru kalır ve döngü bitmez."],
          ],
        };
      },
    ],
    kaynaklar: [
      js("Statements/for", "for"),
      js("Statements/for...of", "for...of"),
      rehber("Loops_and_iteration", "Loops and iteration"),
    ],
  }),

  ders("j03-while", {
    neden:
      "Kaç tur gerektiğini baştan bilmediğin işler vardır: doğru parola girilene kadar sormak, hedefe ulaşana kadar biriktirmek.",
    nerede:
      "Kullanıcıdan geçerli girdi alırken, oyun döngülerinde, bir sayıyı basamaklarına ayırırken.",
    hedefler: [
      "while ve do...while arasında seçim yapar.",
      "Sonsuz döngünün nedenini bulur.",
    ],
    on: ["j03-for"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Koşul sürdükçe",
        "while önce koşulu sorar, doğruysa gövdeyi çalıştırır, sonra yeniden sorar. Koşulu değiştiren satır gövdenin içinde olmalıdır.",
        `
        let birikim = 0;
        let ay = 0;
        while (birikim < 1000) {
          birikim += 300;
          ay++;
        }
        console.log(ay, birikim);
        `,
        "4 1200",
      ),
      bolum(
        "Önce yap, sonra sor",
        "do...while gövdeyi en az bir kez çalıştırır. Kullanıcıya soru sormak için uygundur; çünkü yanıtı görmeden geçerli olup olmadığını bilemezsin.",
        `
        let yanit;
        do {
          yanit = Number(prompt('1 ile 5 arasında bir sayı'));
          console.log('Girilen:', yanit);
        } while (!(yanit >= 1 && yanit <= 5));
        console.log('Teşekkürler');
        `,
        `
        Girilen: 9
        Girilen: 0
        Girilen: 3
        Teşekkürler
        `,
        { input: ["9", "0", "3"] },
      ),
    ],
    ayrinti: [
      bolum(
        "Bir sayının basamakları",
        "10'a bölümden kalan son basamağı, tam bölüm ise geri kalan sayıyı verir. Kaç basamak olduğunu bilmeden döngü 0'a ulaşınca biter.",
        `
        let sayi = 472;
        let toplam = 0;
        while (sayi > 0) {
          toplam += sayi % 10;
          sayi = Math.floor(sayi / 10);
        }
        console.log(toplam);
        `,
        "13",
      ),
      bolum(
        "Bitmeyen döngü",
        "Koşulu değiştiren satır unutulursa döngü bitmez. Tarayıcıda sayfa donar. Bu laboratuvar 3 saniye ara vermeden çalışan programı durdurur. Bilerek sonsuz yazılan while (true) döngüsünde mutlaka break olmalıdır.",
        `
        let deneme = 0;
        while (true) {
          deneme++;
          if (deneme === 3) break;
        }
        console.log(deneme);
        `,
        "3",
      ),
      bolum(
        "for mu, while mı?",
        "Tur sayısı belliyse ya da bir liste geziyorsan for; bitişi bir olaya bağlıysa while daha açıktır. İkisi birbirinin yerine yazılabilir. C++'taki kurallar aynıdır.",
      ),
    ],
    terimler: [
      [
        "sonsuz döngü",
        "infinite loop",
        "Koşulu hiçbir zaman yanlış olmayan döngü.",
      ],
      [
        "girdi doğrulama",
        "input validation",
        "Gelen değerin kurala uyup uymadığını denetlemek.",
      ],
    ],
    hatalar: [
      [
        "Gövdede koşulu etkileyen değişkeni değiştirmemek",
        "Koşul hep doğru kalır; program donar.",
        "Her turda bitişe yaklaşan bir satır olduğundan emin ol.",
      ],
      [
        "while (yanit = 'evet') yazmak",
        "Atama her zaman doğru sayılan bir değer verir.",
        "=== kullan.",
      ],
    ],
    gercek: [
      "Kredi hesabında borç sıfırlanana kadar ay ay taksit düşülür; kaç ay süreceği sonunda ortaya çıkar.",
      "Oyun, oyuncunun canı bitene kadar sürer.",
    ],
    kavram: [
      {
        s: "Gövdesi en az bir kez çalışan döngü hangisi?",
        d: "do...while",
        y: {
          while: "Koşul baştan yanlışsa gövde hiç çalışmaz.",
          for: "Koşul baştan yanlışsa gövde hiç çalışmaz.",
        },
        n: "do...while koşulu gövdeden sonra sorar.",
        i: "Hangisinde koşul en sonda yazılır?",
      },
      {
        s: "Bu döngü neden bitmez?",
        k: `
        let n = 5;
        while (n > 0) {
          console.log(n);
        }
        `,
        d: "n hiç azalmıyor",
        y: {
          "Koşul ters yazılmış": "n > 0 doğru koşuldur; sorun gövdede.",
          "let yerine const gerekir":
            "const ile n hiç değişemez; sorun çözülmez.",
        },
        n: "Gövdeye n--; eklenmeli.",
        i: "Koşulun değerini değiştiren satır nerede?",
      },
      {
        s: "Hedefe ulaşana kadar para biriktiren programda tur sayısı bilinmiyor. Hangi yapı daha açık?",
        d: "while",
        y: {
          switch: "switch tekrar yapmaz.",
          "for...of": "Gezilecek bir liste yok.",
        },
        n: "Bitiş bir koşula bağlı; while bunu doğrudan anlatır.",
        i: "“… olduğu sürece” cümlesini düşün.",
      },
    ],
    cikti: [
      (r) => {
        const h = int(r, 3, 9) * 100;
        const a = int(r, 1, 2) * 100 + 50;
        let b = 0;
        let ay = 0;
        while (b < h) {
          b += a;
          ay++;
        }
        return {
          k: `
          let para = 0;
          let ay = 0;
          while (para < ${h}) {
            para += ${a};
            ay++;
          }
          console.log(ay, para);
          `,
          c: `${ay} ${b}`,
          n: `Her ay ${a} eklenir; ${ay}. ayda ${b} olur ve ${h} hedefine ulaşılır.`,
          i: "Her tur için para değerini yaz.",
        };
      },
      (r) => {
        const n = int(r, 10, 20);
        return {
          k: `
          let n = ${n};
          do {
            console.log(n);
            n++;
          } while (n < 10);
          console.log('bitti', n);
          `,
          c: `
          ${n}
          bitti ${n + 1}
          `,
          n: "Koşul baştan yanlış olsa da gövde bir kez çalışır.",
          i: "Koşul gövdeden sonra soruluyor.",
          t: [[`bitti ${n}`, "do...while gövdeyi en az bir kez çalıştırır."]],
        };
      },
      (r) => {
        const s = int(r, 11, 99) * 10 + int(r, 1, 9);
        return {
          k: `
          let sayi = ${s};
          let basamak = 0;
          while (sayi > 0) {
            sayi = Math.floor(sayi / 10);
            basamak++;
          }
          console.log(basamak, sayi);
          `,
          c: "3 0",
          n: "Her turda son basamak atılır; 3 turda sayı 0 olur.",
          i: "Math.floor(sayi / 10) son basamağı atar.",
        };
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 3, 6);
        return {
          s: "Geri sayımın bitmesi için eksik satırı yaz.",
          k: `
          let n = ${n};
          while (n > 0) {
            n___;
          }
          console.log('Başla', n);
          `,
          a: [["--", "-=1"]],
          c: "Başla 0",
          n: "Her turda n bir azalır ve koşul sonunda yanlış olur.",
          i: "Koşulun yanlış olmasını sağlayacak yönde değiştir.",
          t: [[0, ["++"], "n büyürse döngü hiç bitmez."]],
        };
      },
      {
        s: "Gövdenin en az bir kez çalışması için döngüyü tamamla.",
        k: `
        let zar = 6;
        ___ {
          console.log('Zar:', zar);
        } ___ (zar < 6);
        `,
        a: [["do"], ["while"]],
        c: "Zar: 6",
        n: "do bloğu önce çalışır, koşul sonra sorulur.",
        i: "“Yap … sürdükçe”.",
      },
      {
        s: "Sonsuz döngüden aranan değer bulununca çık.",
        k: `
        let x = 1;
        while (true) {
          x *= 2;
          if (x > 50) ___;
        }
        console.log(x);
        `,
        a: [["break"]],
        c: "64",
        n: "x 64 olunca koşul sağlanır ve döngü biter.",
        i: "Döngüyü bitiren deyim.",
        t: [[0, ["continue"], "continue yalnız turu atlar; döngü hiç bitmez."]],
      },
    ],
    kaynaklar: [
      js("Statements/while", "while"),
      js("Statements/do...while", "do...while"),
    ],
  }),
);
