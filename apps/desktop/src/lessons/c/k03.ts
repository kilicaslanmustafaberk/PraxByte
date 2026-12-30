/** K03 Karar ve döngü: if, switch, while, for. */
import { basvuru, bolum, ders, dersler, int, r } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k03-if", {
    neden:
      "Program farklı durumlarda farklı davranmalıdır: not yeterliyse geçir, stok bittiyse uyar.",
    nerede: "Girdi denetimi, yetki, fiyat hesabı, oyun kuralları.",
    hedefler: [
      "if, else if ve else zinciri kurar.",
      "0 ile 0 dışı değerin anlamını bilir.",
      "&& ve || ile koşul birleştirir.",
    ],
    on: ["k02-scanf"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Koşul ve gövde",
        "Koşul ayraç içinde yazılır. Doğruysa süslü ayraçtaki satırlar çalışır, değilse else bölümü. Zincirde yukarıdan aşağı ilk doğru koşulun gövdesi çalışır, ötekilere bakılmaz.",
        r`
        int puan = 72;
        if (puan >= 85) {
            printf("Pekiyi\n");
        } else if (puan >= 60) {
            printf("Geçti\n");
        } else {
            printf("Kaldı\n");
        }
        `,
        "Geçti",
      ),
      bolum(
        "Doğru ve yanlış birer sayıdır",
        "C’de 0 yanlış, 0 dışındaki her sayı doğru sayılır. Karşılaştırmanın sonucu da sayıdır: doğruysa 1, yanlışsa 0. stdbool.h eklersen bool, true ve false adlarını kullanabilirsin.",
        r`
        #include <stdbool.h>
        printf("%d %d\n", 5 > 3, 5 == 3);
        if (-1) {
            printf("-1 de doğru sayılır\n");
        }
        bool uye = true;
        printf("%d\n", uye);
        `,
        "1 0\n-1 de doğru sayılır\n1",
      ),
    ],
    ayrinti: [
      bolum(
        "Koşulları birleştirmek",
        "&& iki koşulun da, || en az birinin doğru olmasını ister; ! tersine çevirir. && solda yanlış bulursa sağa hiç bakmaz. Bu sayede sıfıra bölmeden önce denetlemek tek satırda yapılır.",
        r`
        int adet = 0, toplam = 50;
        if (adet != 0 && toplam / adet > 10) {
            printf("yüksek\n");
        } else {
            printf("hesaplanmadı ya da düşük\n");
        }
        `,
        "hesaplanmadı ya da düşük",
      ),
      bolum(
        "Aralık sorusu",
        "Matematikteki 18 < yas < 65 yazımı C’de derlenir ama yanlış çalışır: önce 18 < yas hesaplanır, çıkan 0 ya da 1 ile 65 karşılaştırılır ve sonuç hep doğru olur.",
        r`
        int yas = 80;
        if (yas > 18 && yas < 65) {
            printf("aralıkta\n");
        } else {
            printf("aralık dışında\n");
        }
        `,
        "aralık dışında",
      ),
      bolum(
        "Kısa seçim: ? :",
        "Yalnız iki değerden birini seçiyorsan koşul işleci satırı kısaltır. İç içe yazma; okunmaz olur.",
        r`
        int a = 7, b = 12;
        int buyuk = a > b ? a : b;
        printf("%d %s\n", buyuk, buyuk % 2 == 0 ? "çift" : "tek");
        `,
        "12 çift",
      ),
    ],
    terimler: [
      ["koşul", "condition", "Sonucu doğru ya da yanlış olan ifade."],
      [
        "mantıksal işleç",
        "logical operator",
        "Koşulları birleştiren &&, || ve !.",
      ],
      [
        "kısa devre",
        "short-circuit evaluation",
        "Sonuç belliyse sağdaki koşula bakılmaması.",
      ],
      [
        "koşul işleci",
        "conditional operator",
        "İki değerden birini seçen ? :.",
      ],
    ],
    hatalar: [
      [
        "if satırının sonuna ; koymak",
        "Noktalı virgül boş gövdedir; alttaki blok hep çalışır.",
        "if (kosul) { biçiminde bitir.",
      ],
      [
        "= ile == karıştırmak",
        "Atama yapılır ve koşul çoğu kez doğru olur.",
        "Karşılaştırmada == kullan; uyarıları oku.",
      ],
      [
        "Süslü ayraç yazmamak",
        "Yalnız ilk komut koşula bağlanır.",
        "Tek satırda bile süslü ayraç koy.",
      ],
    ],
    gercek: [
      "Otomatik kapı, gün hafta içi ve saat 8–18 arasındaysa açılır.",
      "Kargo hesabı 500 TL üstünü ücretsiz yapar.",
    ],
    kavram: [
      {
        s: "if (x) hangi durumda çalışır?",
        d: "x 0’dan farklıysa",
        y: {
          "yalnız x 1 ise": "Eksiler ve öteki sayılar da doğru sayılır.",
          "x tanımlıysa": "Değeri önemlidir, tanımı değil.",
        },
        n: "0 yanlış, ötekiler doğrudur.",
        i: "-1 örneğini hatırla.",
      },
      {
        s: "0 < n < 10 aralığı C’de nasıl yazılır?",
        d: "n > 0 && n < 10",
        y: {
          "0 < n < 10": "Derlenir ama her n için doğru çıkar.",
          "n > 0 || n < 10": "|| ile her sayı koşula uyar.",
        },
        n: "İki ayrı karşılaştırma && ile birleşir.",
        i: "İkisi de doğru olmalı.",
      },
      {
        s: "b 0 iken b != 0 && a / b > 1 ne yapar?",
        d: "Bölme yapılmadan yanlış döner",
        y: {
          "Sıfıra bölme hatası verir": "&& solda yanlış görünce sağa bakmaz.",
          "Doğru döner": "Soldaki koşul yanlış.",
        },
        n: "Kısa devre bölmeyi engeller.",
        i: "Solda ne çıktı?",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 1, 30);
        return {
          k: r`
          int n = ${n};
          if (n > 20) {
              printf("A\n");
          } else if (n > 10) {
              printf("B\n");
          } else {
              printf("C\n");
          }
          `,
          c: n > 20 ? "A" : n > 10 ? "B" : "C",
          n: "İlk doğru koşulun gövdesi çalışır.",
          i: "Yukarıdan başla.",
          t: n > 20 ? [["A\nB", "Zincirde yalnız bir bölüm çalışır."]] : [],
        };
      },
      {
        k: r`
        int a = 3, b = 0;
        printf("%d %d %d\n", a && b, a || b, !b);
        `,
        c: "0 1 1",
        n: "Mantıksal işleçlerin sonucu 0 ya da 1’dir.",
        i: "3 doğru, 0 yanlış.",
        t: [["0 3 1", "|| değeri değil 1 verir."]],
      },
      {
        k: r`
        int n = 5;
        if (n > 3) printf("x");
        if (n > 4) printf("y");
        printf("\n");
        `,
        c: "xy",
        n: "İki if birbirinden bağımsızdır; ikisi de çalışır.",
        i: "else var mı?",
        t: [["x", "else yazılmadığı için ikinci koşula da bakılır."]],
      },
    ],
    bosluk: [
      {
        s: "İki koşul da sağlansın.",
        k: r`
        int yas = 25, ehliyet = 1;
        if (yas >= 18 ___ ehliyet) {
            printf("kiralayabilir\n");
        }
        if (yas >= 65 ___ ehliyet) {
            printf("indirim\n");
        }
        `,
        a: [["&&"], ["&&"]],
        c: "kiralayabilir",
        n: "&& ikisini birden ister; ikinci koşul sağlanmaz.",
        i: "“ve” işleci.",
        t: [[1, ["||"], "|| ile ehliyet yettiği için indirim de yazılır."]],
      },
      {
        s: "Koşul sağlanmazsa çalışacak bölümü ekle.",
        k: r`
        int stok = 0;
        if (stok > 0) {
            printf("var\n");
        } ___ {
            printf("yok\n");
        }
        `,
        a: [["else"]],
        c: "yok",
        n: "else, koşul yanlışken çalışır.",
        i: "“değilse”.",
      },
      {
        s: "Büyük olanı seç.",
        k: r`
        int a = 4, b = 9;
        int en = a > b ___ a ___ b;
        printf("%d\n", en);
        `,
        a: [["?"], [":"]],
        c: "9",
        n: "Koşul doğruysa ilk, değilse ikinci değer alınır.",
        i: "Soru işareti ve iki nokta.",
      },
    ],
    kaynaklar: [
      basvuru("language/if", "if"),
      basvuru("language/operator_logical", "Mantıksal işleçler"),
    ],
  }),

  ders("k03-switch", {
    neden:
      "Tek bir değerin birçok sabitle karşılaştırıldığı yerde switch, uzun else if zincirinden daha okunaklıdır.",
    nerede: "Menü seçimi, komut çözme, durum makineleri.",
    hedefler: [
      "switch, case ve default yazar.",
      "break unutulunca ne olduğunu açıklar.",
      "switch ile if arasında seçim yapar.",
    ],
    on: ["k03-if"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum(
        "Değere göre dallan",
        "switch ayraçtaki değeri case’lerle karşılaştırır ve eşleşenden başlar. break bölümden çıkarır. Hiçbiri uymazsa default çalışır.",
        r`
        char secim = 'k';
        switch (secim) {
        case 'e':
            printf("Ekle\n");
            break;
        case 'k':
            printf("Kaydet\n");
            break;
        default:
            printf("Bilinmeyen seçim\n");
        }
        `,
        "Kaydet",
      ),
      bolum(
        "break unutulursa",
        "Çalışma bir sonraki case’e düşer; koşula yeniden bakılmaz. Bazen bilerek kullanılır: birden çok değer aynı işi yapacaksa case’ler art arda yazılır.",
        r`
        int ay = 2;
        switch (ay) {
        case 12:
        case 1:
        case 2:
            printf("Kış\n");
            break;
        default:
            printf("Kış değil\n");
        }
        `,
        "Kış",
      ),
    ],
    ayrinti: [
      bolum(
        "Yalnız tam sayı ve karakter",
        "case yanındaki değer derleme anında bilinen bir tam sayı olmalıdır; karakterler de sayıdır. Metinler ve aralıklar için if kullanılır.",
        r`
        int puan = 87;
        switch (puan / 10) {   // aralığı tam sayıya indirger
        case 10:
        case 9:
            printf("A\n");
            break;
        case 8:
            printf("B\n");
            break;
        default:
            printf("C\n");
        }
        `,
        "B",
      ),
      bolum(
        "Durum makinesi",
        "Bir cihazın bulunduğu durum sayıyla tutulur; her adımda switch sıradaki durumu seçer. Trafik ışığı, çamaşır makinesi ve oyun ekranları böyle yazılır.",
        r`
        int durum = 0;   // 0 kırmızı, 1 yeşil, 2 sarı
        for (int adim = 0; adim < 4; adim++) {
            switch (durum) {
            case 0:
                printf("kırmızı\n");
                durum = 1;
                break;
            case 1:
                printf("yeşil\n");
                durum = 2;
                break;
            default:
                printf("sarı\n");
                durum = 0;
            }
        }
        `,
        "kırmızı\nyeşil\nsarı\nkırmızı",
      ),
    ],
    terimler: [
      [
        "switch deyimi",
        "switch statement",
        "Bir tam sayı değere göre bölüm seçen yapı.",
      ],
      [
        "sonraki bölüme düşme",
        "fall-through",
        "break olmadığında sonraki case’in de çalışması.",
      ],
      [
        "durum makinesi",
        "state machine",
        "Bulunulan duruma göre sonraki adımı seçen düzen.",
      ],
    ],
    hatalar: [
      [
        "break yazmamak",
        "Sonraki bölümler de çalışır.",
        "Her case’i break ile bitir; bilerek düşüyorsan yorum yaz.",
      ],
      [
        "case içinde aralık yazmak",
        "case 1-5, 1 eksi 5 yani -4 demektir.",
        "if kullan ya da değeri böl.",
      ],
      [
        "default koymamak",
        "Beklenmeyen değerde sessizce hiçbir şey olmaz.",
        "default’ta kullanıcıyı uyar.",
      ],
    ],
    gercek: [
      "Asansör denetleyicisi bekliyor, çıkıyor, iniyor durumlarını switch ile yönetir.",
      "Komut satırı aracı -h, -v gibi seçenekleri harfe göre ayırır.",
    ],
    kavram: [
      {
        s: "switch hangi değerle çalışmaz?",
        d: '"kaydet" metni',
        y: {
          "'k' karakteri": "Karakter bir tam sayıdır.",
          "3 sayısı": "Tam sayı kullanılabilir.",
        },
        n: "case tam sayı sabiti ister; metin için strcmp ve if gerekir.",
        i: "Hangisi sayı değil?",
      },
      {
        s: "Eşleşen case’de break yoksa ne olur?",
        d: "Sonraki case’in satırları da çalışır",
        y: {
          "Derleme hatası olur": "Yazım geçerlidir; bazen uyarı gelir.",
          "switch başa döner": "switch döngü değildir.",
        },
        n: "Çalışma aşağı doğru sürer.",
        i: "Düşme.",
      },
      {
        s: "default ne zaman çalışır?",
        d: "Hiçbir case uymadığında",
        y: {
          "Her zaman, en sonda": "break varsa eşleşen bölümden sonra çıkılır.",
          "Yalnız değer 0 ise": "0 için case 0 yazılır.",
        },
        n: "Karşılığı olmayan değerler oraya gider.",
        i: "“Varsayılan”.",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 1, 3);
        const l = ["bir", "iki", "çok"];
        return {
          k: r`
          switch (${n}) {
          case 1:
              printf("bir\n");
          case 2:
              printf("iki\n");
              break;
          default:
              printf("çok\n");
          }
          `,
          c: n === 1 ? "bir\niki" : (l[n - 1] as string),
          n: "1. bölümde break yok; 2. bölüme düşülür.",
          i: "break nerede?",
          t: n === 1 ? [["bir", "break olmadığı için iki de yazılır."]] : [],
        };
      },
      {
        k: r`
        char h = 'B';
        switch (h) {
        case 'a':
            printf("küçük\n");
            break;
        case 'B' + 1:
            printf("C\n");
            break;
        default:
            printf("öteki\n");
        }
        `,
        c: "öteki",
        n: "'B' + 1, 'C' demektir; h 'B' olduğu için eşleşmez.",
        i: "Her case’in sayısını düşün.",
      },
      {
        k: r`
        int toplam = 0;
        for (int i = 1; i <= 3; i++) {
            switch (i) {
            case 2:
                toplam += 10;
                break;
            default:
                toplam += 1;
            }
        }
        printf("%d\n", toplam);
        `,
        c: "12",
        n: "1 ve 3 için 1, 2 için 10 eklenir. break yalnız switch’ten çıkar.",
        i: "Döngü üç tur döner.",
        t: [["11", "break döngüyü bitirmez, switch’i bitirir."]],
      },
    ],
    bosluk: [
      {
        s: "Bölümden çıkışı ekle.",
        k: r`
        switch (1) {
        case 1:
            printf("bir\n");
            ___;
        case 2:
            printf("iki\n");
        }
        `,
        a: [["break"]],
        c: "bir",
        n: "break olmazsa iki de yazılır.",
        i: "“Kır, çık”.",
        t: [[0, ["continue"], "continue yalnız döngülerde kullanılır."]],
      },
      {
        s: "Hiçbiri uymazsa çalışacak bölümü yaz.",
        k: r`
        switch (9) {
        case 1:
            printf("bir\n");
            break;
        ___:
            printf("yok\n");
        }
        `,
        a: [["default"]],
        c: "yok",
        n: "default, eşleşmeyen değerler içindir.",
        i: "“Varsayılan”.",
        t: [[0, ["else"], "switch’te else yoktur."]],
      },
      {
        s: "Karakterle eşleştir.",
        k: r`
        char tus = 'q';
        switch (tus) {
        ___ 'q':
            printf("çıkış\n");
        }
        `,
        a: [["case"]],
        c: "çıkış",
        n: "Her değer case ile yazılır.",
        i: "“Durum” sözcüğü.",
      },
    ],
    kaynaklar: [basvuru("language/switch", "switch")],
  }),

  ders("k03-while", {
    neden:
      "Kaç kez tekrar edeceğini baştan bilmediğin işlerde while kullanılır: kullanıcı doğru yazana, dosya bitene kadar.",
    nerede: "Girdi denetimi, oyun döngüsü, veri okuma.",
    hedefler: [
      "while ve do while yazar.",
      "Döngünün biteceğini güvenceye alır.",
      "break ve continue’yu yerinde kullanır.",
    ],
    on: ["k03-switch"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Koşul doğru oldukça",
        "while her turdan önce koşula bakar. Koşul baştan yanlışsa gövde hiç çalışmaz. Gövdede koşulu değiştiren bir satır olmalıdır, yoksa döngü bitmez.",
        r`
        int kalan = 3;
        while (kalan > 0) {
            printf("%d\n", kalan);
            kalan--;
        }
        printf("Başla!\n");
        `,
        "3\n2\n1\nBaşla!",
      ),
      bolum(
        "En az bir kez: do while",
        "Koşul sonda denetlenir; gövde en az bir kez çalışır. Menü ve girdi sorma için uygundur. Sondaki noktalı virgül unutulmaz.",
        r`
        int n;
        do {
            printf("1-5 arası: ");
            if (scanf("%d", &n) != 1) {
                printf("Sayı bekliyordum\n");
                return 1;
            }
        } while (n < 1 || n > 5);
        printf("Seçilen %d\n", n);
        `,
        "1-5 arası: 1-5 arası: Seçilen 4",
        { input: ["9", "4"] },
      ),
    ],
    ayrinti: [
      bolum(
        "break ve continue",
        "break döngüyü bitirir. continue o turun kalanını atlar ve koşula döner.",
        r`
        int n = 0;
        while (1) {
            n++;
            if (n % 2 == 0) continue;
            if (n > 7) break;
            printf("%d ", n);
        }
        printf("\n");
        `,
        "1 3 5 7",
      ),
      bolum(
        "Basamakları gezmek",
        "Kaç basamak olduğu bilinmediği için while uygundur: her turda son basamak alınır ve sayı 10’a bölünür.",
        r`
        int n = 4072, toplam = 0;
        while (n > 0) {
            toplam += n % 10;
            n /= 10;
        }
        printf("%d\n", toplam);
        `,
        "13",
      ),
      bolum(
        "Bitmeyen döngü",
        "Koşulu değiştiren satır yoksa program sonsuza dek döner. Laboratuvarda “Durdur” düğmesi ve süre sınırı vardır; uçbirimde Ctrl+C ile durdurulur. Unutulan artırma satırı en sık nedendir.",
      ),
    ],
    terimler: [
      ["döngü", "loop", "Koşul sürdükçe tekrar eden bölüm."],
      ["tur", "iteration", "Döngü gövdesinin bir kez çalışması."],
      ["sonsuz döngü", "infinite loop", "Koşulu hiç yanlış olmayan döngü."],
    ],
    hatalar: [
      [
        "while (n > 0); yazmak",
        "Noktalı virgül boş gövdedir; n değişmez ve döngü bitmez.",
        "Satırı { ile bitir.",
      ],
      [
        "Sayacı değiştirmeyi unutmak",
        "Koşul hep doğru kalır.",
        "Gövdenin sonunda sayacı ilerlet.",
      ],
      [
        "continue’dan sonra artırmak",
        "Artırma satırı atlanır, döngü takılır.",
        "Artırmayı continue’dan önce yap ya da for kullan.",
      ],
    ],
    gercek: [
      "Oyunun ana döngüsü, oyuncu çıkana kadar girdi alır, hesaplar, çizer.",
      "Algılayıcı programı değer sınırı aşana kadar ölçmeyi sürdürür.",
    ],
    kavram: [
      {
        s: "Gövdenin en az bir kez çalışması gerekiyorsa hangisi uygundur?",
        d: "do while",
        y: {
          while: "Koşul baştan yanlışsa while hiç çalışmaz.",
          if: "if tekrar etmez.",
        },
        n: "do while koşula sonda bakar.",
        i: "Koşul nerede denetleniyor?",
      },
      {
        s: 'int i = 0; while (i < 3) { printf("x"); } ne yapar?',
        d: "Durmadan x yazar",
        y: {
          "3 kez x yazar": "i hiç artmıyor.",
          "Hiç yazmaz": "Koşul başta doğru.",
        },
        n: "i değişmediği için koşul hep doğrudur.",
        i: "i’yi kim artırıyor?",
      },
      {
        s: "continue ne yapar?",
        d: "Turun kalanını atlayıp koşula döner",
        y: {
          "Döngüden çıkar": "Çıkaran break’tir.",
          "Programı bitirir": "Bitiren main’deki return’dür.",
        },
        n: "Döngü sürer, yalnız o tur kısalır.",
        i: "“Devam et”.",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 20, 90);
        let x = n;
        const l: number[] = [];
        while (x > 0) {
          l.push(x);
          x = Math.floor(x / 3);
        }
        return {
          k: r`
          int n = ${n};
          while (n > 0) {
              printf("%d ", n);
              n /= 3;
          }
          printf("\n");
          `,
          c: l.join(" "),
          n: "Her turda n 3’e bölünür ve kesir atılır; 0 olunca döngü biter.",
          i: "Kesirleri at.",
        };
      },
      {
        k: r`
        int i = 5;
        do {
            printf("%d\n", i);
            i++;
        } while (i < 3);
        `,
        c: "5",
        n: "Gövde bir kez çalışır, sonra koşul yanlış çıkar.",
        i: "Koşula ne zaman bakılır?",
        t: [["", "do while en az bir kez çalışır."]],
      },
      (z) => {
        const s = int(z, 3, 6);
        return {
          k: r`
          int i = 0, t = 0;
          while (i < 10) {
              i++;
              if (i == ${s}) break;
              t += i;
          }
          printf("%d %d\n", i, t);
          `,
          c: `${s} ${(s * (s - 1)) / 2}`,
          n: "break olduğu turda toplama yapılmaz.",
          i: "break’ten önceki turları topla.",
          t: [[`${s} ${(s * (s + 1)) / 2}`, `${s} eklenmeden döngü biter.`]],
        };
      },
    ],
    bosluk: [
      {
        s: "Döngüyü ilerleten satırı yaz.",
        k: r`
        int i = 1;
        while (i <= 3) {
            printf("%d\n", i);
            ___;
        }
        `,
        a: [["i++", "++i", "i += 1", "i = i + 1"]],
        c: "1\n2\n3",
        n: "i artmazsa döngü bitmez.",
        i: "i’yi bir artır.",
      },
      {
        s: "Geçersiz değeri atla.",
        k: r`
        int n = 0, toplam = 0;
        while (n < 5) {
            n++;
            if (n == 3) ___;
            toplam += n;
        }
        printf("%d\n", toplam);
        `,
        a: [["continue"]],
        c: "12",
        n: "3 atlanır: 1 + 2 + 4 + 5.",
        i: "Turu atla ama döngüyü bitirme.",
        t: [[0, ["break"], "Döngü biter; toplam 3 olur."]],
      },
      {
        s: "En az bir kez çalışan döngüyü kur.",
        k: r`
        int n = 10;
        ___ {
            printf("%d\n", n);
            n++;
        } ___ (n < 5);
        `,
        a: [["do"], ["while"]],
        c: "10",
        n: "do bölümü koşuldan önce çalışır.",
        i: "“Yap … sürdükçe”.",
      },
    ],
    kaynaklar: [
      basvuru("language/while", "while"),
      basvuru("language/do", "do while"),
    ],
  }),

  ders("k03-for", {
    neden:
      "Sayacın başlangıcı, sınırı ve adımı tek satırda durur; kaç tur döneceği bir bakışta okunur.",
    nerede: "Dizi gezme, tablo yazma, belli sayıda tekrar.",
    hedefler: [
      "for’un üç bölümünü açıklar.",
      "İç içe döngü kurar.",
      "Bir fazla dönme hatasını yakalar.",
    ],
    on: ["k03-while"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Üç bölüm",
        "for (başlangıç; koşul; adım). Başlangıç bir kez çalışır; her turdan önce koşula bakılır; her turdan sonra adım çalışır. 0’dan başlayıp < ile bitirmek C’de alışılmış düzendir, çünkü dizi indisleri 0’dan başlar.",
        r`
        for (int i = 0; i < 4; i++) {
            printf("%d ", i);
        }
        printf("\n");
        for (int i = 10; i > 0; i -= 3) {
            printf("%d ", i);
        }
        printf("\n");
        `,
        "0 1 2 3\n10 7 4 1",
      ),
      bolum(
        "İç içe döngü",
        "Dıştaki her tur için içteki baştan sona döner. Tablo ve şekiller böyle yazılır: dış döngü satırı, iç döngü sütunu gezer.",
        r`
        for (int satir = 1; satir <= 3; satir++) {
            for (int s = 0; s < satir; s++) {
                printf("*");
            }
            printf("\n");
        }
        `,
        "*\n**\n***",
      ),
    ],
    ayrinti: [
      bolum(
        "Toplama ve sayma",
        "Biriktirici döngüden önce 0 yapılır. Döngünün içinde sıfırlanırsa her turda baştan başlar.",
        r`
        int toplam = 0, cift = 0;
        for (int i = 1; i <= 10; i++) {
            toplam += i;
            if (i % 2 == 0) cift++;
        }
        printf("%d %d\n", toplam, cift);
        `,
        "55 5",
      ),
      bolum(
        "Sayaç döngüden sonra yaşar mı?",
        "for içinde bildirilen i yalnız döngüde vardır. Döngüden sonra gerekiyorsa önce bildir.",
        r`
        int i;
        for (i = 2; 91 % i != 0; i++) {
        }
        printf("91, %d ile bölünür\n", i);
        `,
        "91, 7 ile bölünür",
      ),
      bolum(
        "Çarpım tablosu",
        "Genişlik belirteciyle sütunlar hizalanır.",
        r`
        for (int a = 1; a <= 3; a++) {
            printf("%d |", a);
            for (int b = 1; b <= 5; b++) {
                printf("%4d", a * b);
            }
            printf("\n");
        }
        `,
        "1 |   1   2   3   4   5\n2 |   2   4   6   8  10\n3 |   3   6   9  12  15",
      ),
    ],
    terimler: [
      [
        "for döngüsü",
        "for loop",
        "Başlangıç, koşul ve adımı tek satırda yazan döngü.",
      ],
      ["biriktirici", "accumulator", "Her turda üstüne eklenen değişken."],
      [
        "bir fazla dönme hatası",
        "off-by-one error",
        "Döngünün bir tur eksik ya da fazla dönmesi.",
      ],
    ],
    hatalar: [
      [
        "Virgülle ayırmak: for (i = 0, i < 5, i++)",
        "Bölümler noktalı virgülle ayrılır.",
        "for (int i = 0; i < 5; i++) yaz.",
      ],
      [
        "Dizi gezerken <= yazmak",
        "Son turda dizinin dışına çıkılır.",
        "0’dan başla, < adet ile bitir.",
      ],
      [
        "Biriktiriciyi döngü içinde sıfırlamak",
        "Önceki turların toplamı silinir.",
        "0 atamasını döngüden önce yap.",
      ],
    ],
    gercek: [
      "Fatura programı kalemleri for ile gezip toplar.",
      "LED şeridindeki her ışık for döngüsüyle sırayla yakılır.",
    ],
    kavram: [
      {
        s: "for (int i = 0; i <= 5; i++) kaç tur döner?",
        d: "6",
        y: { "5": "0 da sayılır: 0, 1, 2, 3, 4, 5.", "4": "Sınır dahildir." },
        n: "0’dan 5’e, ikisi de dahil altı değer vardır.",
        i: "Değerleri say.",
      },
      {
        s: "Dış döngü 3, iç döngü 4 tur dönerse gövde kaç kez çalışır?",
        d: "12",
        y: {
          "7": "Turlar toplanmaz, çarpılır.",
          "4": "İç döngü her dış turda yeniden döner.",
        },
        n: "3 × 4 = 12.",
        i: "İçteki her seferinde baştan başlar.",
      },
      {
        s: "Adım bölümü ne zaman çalışır?",
        d: "Her turun sonunda",
        y: {
          "Her turun başında": "Başta koşula bakılır.",
          "Yalnız bir kez": "Bir kez çalışan başlangıçtır.",
        },
        n: "Gövdeden sonra adım, sonra koşul.",
        i: "i++ gövdeden önce mi sonra mı?",
      },
    ],
    cikti: [
      (z) => {
        const [a, b, s] = [int(z, 1, 4), int(z, 9, 14), int(z, 2, 4)];
        const l: number[] = [];
        for (let i = a; i < b; i += s) l.push(i);
        return {
          k: r`
          for (int i = ${a}; i < ${b}; i += ${s}) {
              printf("%d ", i);
          }
          printf("\n");
          `,
          c: l.join(" "),
          n: "Sınır dahil değildir.",
          i: `${a}’den başla, ${s} ekle.`,
        };
      },
      {
        k: r`
        for (int i = 0; i < 2; i++) {
            for (int j = 0; j < 2; j++) {
                printf("%d%d ", i, j);
            }
        }
        printf("\n");
        `,
        c: "00 01 10 11",
        n: "i sabitken j bütün değerleri gezer.",
        i: "Hangi sayaç hızlı değişir?",
        t: [["00 10 01 11", "İçteki j daha hızlı değişir."]],
      },
      (z) => {
        const n = int(z, 3, 6);
        let c = 1;
        for (let i = 2; i <= n; i++) c *= i;
        return {
          k: r`
          int c = 1;
          for (int i = 2; i <= ${n}; i++) {
              c *= i;
          }
          printf("%d\n", c);
          `,
          c: `${c}`,
          n: "2’den sınıra kadar bütün sayılar çarpılır.",
          i: "Çarpmada başlangıç 1’dir.",
        };
      },
    ],
    bosluk: [
      {
        s: "0’dan 4’e kadar yazan döngüyü tamamla.",
        k: r`
        for (int i = 0; ___; i++) {
            printf("%d ", i);
        }
        printf("\n");
        `,
        a: [["i < 5", "i <= 4", "i != 5"]],
        c: "0 1 2 3 4",
        n: "Koşul doğru oldukça döner.",
        i: "5 dahil olmamalı.",
        t: [[0, ["i <= 5"], "5 de yazılır."]],
      },
      {
        s: "Geri say.",
        k: r`
        for (int i = 3; i > 0; ___) {
            printf("%d\n", i);
        }
        `,
        a: [["i--", "--i", "i -= 1", "i = i - 1"]],
        c: "3\n2\n1",
        n: "Adım sayacı azaltır.",
        i: "Eksilt.",
      },
      {
        s: "Toplamı doğru yerde başlat ve biriktir.",
        k: r`
        int toplam = ___;
        for (int i = 1; i <= 4; i++) {
            toplam ___ i;
        }
        printf("%d\n", toplam);
        `,
        a: [["0"], ["+="]],
        c: "10",
        n: "0’dan başlayan toplam her turda büyür.",
        i: "Biriktirici.",
        t: [[1, ["="], "Yalnız son değer kalır: 4."]],
      },
    ],
    kaynaklar: [basvuru("language/for", "for")],
  }),
);
