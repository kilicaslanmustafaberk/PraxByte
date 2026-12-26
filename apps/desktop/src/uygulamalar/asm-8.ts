/** Assembly uygulamalı çalışmaları, sekizinci bölüm (0.9.4): belleğe geçmeden, yalnız yazmaçlarla karar ve döngü. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_8: Uygulama[] = [
  {
    id: "asm8086.uygulama.boy-siniri",
    ad: "Lunaparkta boy sınırı",
    sure: "15–25 dakika",
    senaryo:
      "Lunaparktaki kapı, ziyaretçinin boyunu santimetre olarak ölçüyor. 100’den kısaysa binemez, 100–139 arasıysa bir yetişkinle binebilir, 140 ve üstüyse tek başına binebilir. Kararı BL’ye 0, 1 ya da 2 olarak yaz.",
    hedefler: [
      "CMP’den sonra doğru koşullu atlamayı seçmek",
      "Üç yollu bir kararı iki karşılaştırmayla kurmak",
      "İşaretsiz değerlerde işaretli atlamanın tuzağını görmek",
    ],
    dersler: [
      ["asm8086.a08-cmp-test", "CMP ve TEST"],
      ["asm8086.a08-atlamalar", "JMP ve koşullu atlamalar"],
      ["asm8086.a08-karar-kaliplari", "Karar kalıpları"],
    ],
    ornekler: [
      { ad: "Yetişkinle", giris: "AL = 125", cikis: "BL = 1" },
      { ad: "Tek başına", giris: "AL = 140", cikis: "BL = 2" },
      { ad: "Binemez", giris: "AL = 99", cikis: "BL = 0" },
    ],
    adimlar: [
      {
        ad: "Sınırları sırala",
        gorev:
          "99, 100, 139 ve 140 için beklenen BL değerlerini yaz. Hatalar en çok bu dört sayıda çıkar.",
        ipuclari: ["Sırayla 0, 1, 1, 2."],
      },
      {
        ad: "İlk ayrımı yaz",
        gorev: "BL’yi 0 yap. Boy 100’den küçükse doğrudan sona git.",
        ipuclari: [
          "cmp al, 100 ardından jb son.",
          "Boy hiç eksi olmaz: işaretsiz atlamaları (JB, JAE) kullan.",
        ],
      },
      {
        ad: "İkinci ayrımı yaz",
        gorev: "Kalanlar için BL’yi 1 yap. 140 ve üstünde 2 olsun.",
        ipuclari: [
          "İlk atlamayı geçen değer zaten en az 100’dür; yeniden denetleme.",
        ],
      },
      {
        ad: "Tuzağı dene",
        gorev: "JB’yi JL ile değiştir ve 140 ile çalıştır. Sonuç neden 0 oldu?",
        ipuclari: [
          "JL sayıları işaretli okur. 140, 8 bitte işaretli okununca -116’dır.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
boy:    mov al, 125
        ; 100'den kısa: BL = 0
        ; 100-139: BL = 1
        ; 140 ve üstü: BL = 2
        hlt`),
    hatalar: [
      {
        hata: "JL ve JGE kullanmak",
        neden:
          "Bunlar işaretli karşılaştırma içindir. 128 ve üstü 8 bitte eksi sayılır; uzun boylular “çok kısa” diye geri çevrilir.",
      },
      {
        hata: "JA ile JAE’yi karıştırmak",
        neden:
          "JA tam 140’ta atlamaz. Kuralda “140 ve üstü” yazıyorsa eşitliği de alan JAE gerekir.",
      },
      {
        hata: "CMP ile atlama arasına ADD ya da SUB koymak",
        neden:
          "Bu komutlar bayrakları yeniden yazar; atlama artık boyu değil son hesabı değerlendirir. MOV bayrakları değiştirmez.",
      },
    ],
    sinirlar: [
      "AL’ye en çok 255 sığar; boy için yeterlidir.",
      "Boyu veren satırın adını (boy) değiştirme. Denetim, başka boylarla denemek için o satırı değiştirir.",
    ],
    cozum: kod(`
        org 100h
boy:    mov al, 125
        mov bl, 0
        cmp al, 100
        jb son
        mov bl, 1
        cmp al, 140
        jb son
        mov bl, 2
son:    hlt`),
    alternatif: {
      ad: "Her sonuca ayrı bölüm açmak",
      kod: kod(`
        org 100h
boy:    mov al, 125
        cmp al, 140
        jae tek
        cmp al, 100
        jae esli
        mov bl, 0
        jmp son
esli:   mov bl, 1
        jmp son
tek:    mov bl, 2
son:    hlt`),
      fark: "Her kararın kendi bölümü vardır; o bölüme başka işler (ışık yakmak gibi) eklemek kolaydır. Daha çok atlama içerir ve bir JMP unutulursa akış öteki bölüme düşer.",
    },
    oz: [
      "Dört sınır değerini de denedim.",
      "JB ile JL’nin 140’ta neden farklı davrandığını açıklayabiliyorum.",
      "Bir JMP’yi silersem ne olacağını önceden söyleyebiliyorum.",
    ],
    denetim: [
      { ad: "125 cm", yazmac: { bl: 1 } },
      ...(
        [
          [99, 0],
          [100, 1],
          [139, 1],
          [140, 2],
          [200, 2],
        ] as const
      ).map(([cm, bl]) => ({
        ad: `${cm} cm`,
        veri: { etiket: "boy", satir: `boy:    mov al, ${cm}` },
        yazmac: { bl },
      })),
    ],
  },
  {
    id: "asm8086.uygulama.tribun",
    ad: "Tribünde kaç koltuk var?",
    sure: "15–25 dakika",
    senaryo:
      "Bir tribünün ilk sırasında 20 koltuk var. Arkaya gittikçe her sırada 2 koltuk fazla. Verilen sıra sayısı için toplam koltuğu AX’te bul.",
    hedefler: [
      "LOOP ile belirli sayıda yinelemek",
      "Her turda iki ayrı değeri güncellemek",
      "Sıfır turu ayrıca ele almak",
    ],
    dersler: [
      ["asm8086.a04-add", "ADD: toplama"],
      ["asm8086.a09-loop", "LOOP ile sayaçlı döngü"],
      ["asm8086.a09-jcxz-loopx", "JCXZ, LOOPE ve LOOPNE"],
    ],
    ornekler: [
      {
        ad: "Dört sıra",
        giris: "CX = 4",
        cikis: "20 + 22 + 24 + 26 = 92, AX = 92",
      },
      { ad: "Sıra yok", giris: "CX = 0", cikis: "AX = 0" },
    ],
    adimlar: [
      {
        ad: "Tabloyu doldur",
        gorev:
          "Dört sıra için her turdan sonraki toplamı ve sıradaki koltuk sayısını yaz.",
        ipuclari: ["Toplam: 20, 42, 66, 92. Sıradaki: 22, 24, 26, 28."],
      },
      {
        ad: "Başlangıç değerleri",
        gorev: "AX toplamı, BX sıradaki koltuk sayısını tutsun.",
        ipuclari: ["AX = 0, BX = 20."],
      },
      {
        ad: "Döngüyü yaz",
        gorev: "BX’i toplama ekle, sonra BX’i 2 artır.",
        ipuclari: ["LOOP, CX’i 1 azaltır ve 0 değilse etikete döner."],
      },
      {
        ad: "Sıfırı ele al",
        gorev: "CX = 0 ile dene. Döngü kaç kez döndü?",
        ipuclari: [
          "0’dan 1 çıkınca FFFFh olur; döngü 65.536 kez döner.",
          "Döngüden önce JCXZ kullan.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
sira:   mov cx, 4
        ; AX = toplam, BX = sıradaki koltuk sayısı
        hlt`),
    hatalar: [
      {
        hata: "BX’i toplamadan önce artırmak",
        neden:
          "İlk sıra 22 koltuk sayılır ve sonuç her sıra için 2 fazla çıkar: 92 yerine 100.",
      },
      {
        hata: "AX’i sıfırlamamak",
        neden:
          "Yazmaçta önceki programdan ya da işlemden kalan değer olabilir; toplam onun üstüne eklenir.",
      },
      {
        hata: "Etiketi AX = 0 satırına koymak",
        neden: "Toplam her turda silinir; sonunda yalnız son sıra kalır.",
      },
    ],
    sinirlar: [
      "CX = 0 iken toplam 0’dır.",
      "Toplam 65535’i aşarsa AX baştan başlar. Bu, 246 sıradan sonra olur.",
      "Sıra sayısını veren satırın adını (sira) değiştirme. Denetim, başka sayılarla denemek için o satırı değiştirir.",
    ],
    cozum: kod(`
        org 100h
sira:   mov cx, 4
        mov ax, 0
        mov bx, 20
        jcxz son
tur:    add ax, bx
        add bx, 2
        loop tur
son:    hlt`),
    alternatif: {
      ad: "Koşulu başta denetleyen döngü",
      kod: kod(`
        org 100h
sira:   mov cx, 4
        mov ax, 0
        mov bx, 20
bak:    cmp cx, 0
        je son
        add ax, bx
        add bx, 2
        dec cx
        jmp bak
son:    hlt`),
      fark: "Koşul her turdan önce denetlendiği için JCXZ gerekmez ve sıfır kendiliğinden doğru çalışır. Her turda bir komut yerine dört komut yürür. LOOP yalnız CX ile çalışır; bu kalıp herhangi bir yazmaçla kurulabilir.",
    },
    oz: [
      "Dört turun tablosunu çalıştırmadan doldurabildim.",
      "JCXZ satırını silince 0 sıra için ne olduğunu denedim.",
      "İlk sıradaki koltuk sayısını ve artışı değiştirip sonucu elle doğruladım.",
    ],
    denetim: [
      { ad: "4 sıra", yazmac: { ax: 92 } },
      ...(
        [
          [1, 20],
          [0, 0],
          [30, 1470],
        ] as const
      ).map(([n, ax]) => ({
        ad: `${n} sıra`,
        veri: { etiket: "sira", satir: `sira:   mov cx, ${n}` },
        yazmac: { ax },
      })),
    ],
  },
  {
    id: "asm8086.uygulama.sicaklik-farki",
    ad: "Gece ile gündüz arasındaki fark",
    sure: "15–25 dakika",
    senaryo:
      "Bir istasyon gece ve gündüz sıcaklığını veriyor; değerler eksi olabilir. İki sıcaklık arasındaki farkı, hangisi büyük olursa olsun artı sayı olarak AX’te bul.",
    hedefler: [
      "Eksi sayılarla çıkarma yapmak",
      "İşaretli karşılaştırmada doğru atlamayı seçmek",
      "NEG ile sonucun işaretini çevirmek",
    ],
    dersler: [
      ["asm8086.a01-isaretli-isaretsiz", "İşaretli ve işaretsiz yorum"],
      ["asm8086.a05-neg", "NEG ile işaret değiştirme"],
      ["asm8086.a08-karar-kaliplari", "Karar kalıpları"],
    ],
    ornekler: [
      { ad: "Soğuk gece", giris: "AX = -8, BX = 5", cikis: "AX = 13" },
      { ad: "Gece daha ılık", giris: "AX = 3, BX = -4", cikis: "AX = 7" },
      { ad: "Aynı", giris: "AX = 5, BX = 5", cikis: "AX = 0" },
    ],
    adimlar: [
      {
        ad: "Sayı doğrusunda bak",
        gorev: "-8 ile 5’i sayı doğrusuna yerleştir. Aralarında kaç adım var?",
        ipuclari: ["Sıfıra 8, sıfırdan sonra 5 adım: 13."],
      },
      {
        ad: "Çıkar",
        gorev: "AX’ten BX’i çıkar. -8 ve 5 için AX’te onaltılık ne görünür?",
        ipuclari: ["-13, yani FFF3h."],
      },
      {
        ad: "İşareti düzelt",
        gorev: "Sonuç eksiyse NEG ile artıya çevir.",
        ipuclari: ["SUB’dan sonra JGE, ilk sayı küçük değilse atlar."],
      },
    ],
    baslangic: kod(`
        org 100h
gece:   mov ax, -8
gunduz: mov bx, 5
        ; AX = iki sıcaklık arasındaki fark, her zaman artı
        hlt`),
    hatalar: [
      {
        hata: "JGE yerine JAE kullanmak",
        neden:
          "İşaretsiz okunduğunda -8, 65528’dir. JAE onu 5’ten büyük sayar; NEG atlanır ve AX’te FFF3h kalır.",
      },
      {
        hata: "NEG yerine NOT kullanmak",
        neden:
          "NOT yalnız bitleri ters çevirir. FFF3h için 12 verir; doğru sonuç 13’tür.",
      },
      {
        hata: "Her durumda NEG uygulamak",
        neden: "Fark zaten artıysa bu kez eksiye döner: 7 yerine -7.",
      },
    ],
    sinirlar: [
      "İki sıcaklık eşitse fark 0’dır.",
      "Çok uzak sayılarda (32.767’yi aşan fark) işaretli sonuç AX’e sığmaz. Hava sıcaklığında bu olmaz.",
      "Sıcaklıkları veren satırların adlarını değiştirme. Denetim o satırları değiştirir.",
    ],
    cozum: kod(`
        org 100h
gece:   mov ax, -8
gunduz: mov bx, 5
        sub ax, bx
        jge son
        neg ax
son:    hlt`),
    alternatif: {
      ad: "Önce büyüğü bulup sonra çıkarmak",
      kod: kod(`
        org 100h
gece:   mov ax, -8
gunduz: mov bx, 5
        cmp ax, bx
        jge cikar
        mov cx, ax
        mov ax, bx
        mov bx, cx
cikar:  sub ax, bx
        hlt`),
      fark: "Çıkarma her zaman büyükten küçüğe yapılır, sonuç hiç eksiye düşmez. İki değeri yer değiştirmek için üçüncü bir yazmaç ve daha çok komut gerekir. AX ile BX’in eski değerleri de karışmış olur.",
    },
    oz: [
      "Üç örneği de denedim ve AX’i onaltılık okuyabildim.",
      "JGE ile JAE’nin -8 için neden farklı davrandığını biliyorum.",
      "NEG ile NOT arasındaki farkın 1 olduğunu gösterebiliyorum.",
    ],
    denetim: [
      { ad: "-8 ile 5", yazmac: { ax: 13 } },
      {
        ad: "20 ile 5",
        veri: { etiket: "gece", satir: "gece:   mov ax, 20" },
        yazmac: { ax: 15 },
      },
      {
        ad: "5 ile 5",
        veri: { etiket: "gece", satir: "gece:   mov ax, 5" },
        yazmac: { ax: 0 },
      },
      {
        ad: "-8 ile -20",
        veri: { etiket: "gunduz", satir: "gunduz: mov bx, -20" },
        yazmac: { ax: 12 },
      },
    ],
  },
];
