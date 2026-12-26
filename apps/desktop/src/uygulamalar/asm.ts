/** Assembly 8086 uygulamalı çalışmaları. Çözümler sınamada 8086 eğitim modeliyle yürütülür. */

import { ASM_2 } from "./asm-2.ts";
import { ASM_3 } from "./asm-3.ts";
import { ASM_4 } from "./asm-4.ts";
import { ASM_5 } from "./asm-5.ts";
import { ASM_6 } from "./asm-6.ts";
import { ASM_7 } from "./asm-7.ts";
import { ASM_8 } from "./asm-8.ts";
import { ASM_9 } from "./asm-9.ts";
import { ASM_10 } from "./asm-10.ts";
import { ASM_11 } from "./asm-11.ts";
import { ASM_12 } from "./asm-12.ts";
import { ASM_13 } from "./asm-13.ts";
import { IS_ASM } from "./is-asm.ts";
import type { Uygulama } from "./tip.ts";

const RAKAM = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];

export const UYGULAMALAR: Uygulama[] = [
  {
    id: "asm8086.uygulama.sayisal-sayac",
    ad: "Sayısal sayaç",
    sure: "30–40 dakika",
    senaryo:
      "Bir spor salonunun duvarında tek haneli bir gösterge var. Göstergede yedi ışıklı çizgi bulunur; her rakam için hangi çizgilerin yanacağı bir baytla söylenir. Göstergeyi 0’dan 9’a kadar saydıracaksın. Gösterge sanaldır ve 80h numaralı porta bağlıdır.",
    hedefler: [
      "Sayıyı bir tablodan koda çevirmek",
      "Döngüyle on değeri sırayla üretmek",
      "OUT ile sanal porta bayt göndermek",
    ],
    dersler: [
      ["asm8086.a11-xlat", "XLAT ile tablo"],
      ["asm8086.a09-loop", "LOOP"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      {
        ad: "Porta giden ilk üç bayt",
        giris: "Rakamlar: 0, 1, 2",
        cikis: "3Fh, 06h, 5Bh",
      },
    ],
    adimlar: [
      {
        ad: "Tabloyu tanı",
        gorev:
          "kodlar tablosunun ilk baytı 0’ın, ikinci baytı 1’in ışık kodudur. BX’e tablonun adresini koy.",
        ipuclari: [
          "Etiketin değerini değil adresini istiyorsun.",
          "Köşeli parantez belleği okur. Adres için MOV BX, kodlar yaz.",
        ],
      },
      {
        ad: "Tek rakam göster",
        gorev: "0 rakamının kodunu tablodan al ve 80h portuna gönder.",
        ipuclari: [
          "XLAT, BX + AL adresindeki baytı AL’ye koyar.",
          "OUT komutunda önce port, sonra AL yazılır.",
        ],
      },
      {
        ad: "On rakamı sırayla gönder",
        gorev: "0’dan 9’a kadar bütün rakamların kodunu gönder.",
        ipuclari: [
          "XLAT, AL’deki rakamı siler. Rakamı başka bir yazmaçta sakla.",
          "CX = 10 ile LOOP kur; saklanan rakamı her turda bir artır.",
        ],
      },
    ],
    baslangic: [
      "        org 100h",
      "        ; 1) BX = tablonun adresi",
      "        ; 2) Rakamı tut, koda çevir, 80h portuna gönder",
      "        ; 3) On kez yinele",
      "        hlt",
      "kodlar: db 3Fh, 06h, 5Bh, 4Fh, 66h, 6Dh, 7Dh, 07h, 7Fh, 6Fh",
    ],
    hatalar: [
      {
        hata: "Porta 0, 1, 2 gibi rakamların kendisini göndermek",
        neden:
          "Gösterge sayıyı değil, yanacak çizgilerin bitlerini bekler. Önce tablodan kod okunmalıdır.",
      },
      {
        hata: "Rakamı yalnız AL’de tutmak",
        neden:
          "XLAT, AL’nin üstüne kodu yazar. Sonraki turda rakam kaybolmuş olur.",
      },
      {
        hata: "HLT yazmadan tabloyu kodun sonuna koymak",
        neden:
          "Program durmazsa gerçek işlemci tablodaki baytları komut sanıp çalıştırmayı dener.",
      },
    ],
    sinirlar: [
      "Tablonun ilk baytı 0’ın kodudur; 9’dan sonra tablo dışına çıkılmamalıdır.",
      "Porta tam on değer gider, fazlası gitmez.",
    ],
    cozum: [
      "        org 100h",
      "        mov bx, kodlar      ; tablonun adresi",
      "        mov dl, 0           ; gösterilecek rakam",
      "        mov cx, 10",
      "tur:    mov al, dl",
      "        xlat                ; AL = rakamın ışık kodu",
      "        out 80h, al",
      "        inc dl",
      "        loop tur",
      "        hlt",
      "kodlar: db 3Fh, 06h, 5Bh, 4Fh, 66h, 6Dh, 7Dh, 07h, 7Fh, 6Fh",
    ],
    alternatif: {
      ad: "XLAT yerine SI ile gezmek",
      kod: [
        "        org 100h",
        "        mov si, kodlar",
        "        mov cx, 10",
        "tur:    mov al, [si]",
        "        out 80h, al",
        "        inc si",
        "        loop tur",
        "        hlt",
        "kodlar: db 3Fh, 06h, 5Bh, 4Fh, 66h, 6Dh, 7Dh, 07h, 7Fh, 6Fh",
      ],
      fark: "Rakamlar sırayla gösterilecekse bu yol daha kısadır. Rakam başka bir hesaptan geliyorsa, örneğin 7’den sonra 2 gösterilecekse, XLAT doğrudan doğru koda gider.",
    },
    oz: [
      "XLAT’tan önce ve sonra AL’de ne olduğunu söyleyebiliyorum.",
      "Rakamı neden ayrı bir yazmaçta tuttuğumu açıklayabiliyorum.",
      "Göstergeyi 9’dan 0’a saydırmak için neyi değiştireceğimi biliyorum.",
    ],
    denetim: [{ ad: "0’dan 9’a on kod", port: { no: 0x80, degerler: RAKAM } }],
  },
  {
    id: "asm8086.uygulama.en-buyuk",
    ad: "Bellekte en büyük değeri bulma",
    sure: "25–35 dakika",
    senaryo:
      "Bir sera sıcaklık kutusu altı ölçümü belleğe yazıyor. En yüksek ölçümü ve onun kaçıncı sırada olduğunu bulacaksın. Ölçümler 0–255 arasındadır; eksi değer yoktur.",
    hedefler: [
      "Bellekteki bir listeyi baştan sona gezmek",
      "Şimdiye kadarki en büyük değeri güncellemek",
      "İşaretsiz karşılaştırmayı doğru seçmek",
    ],
    dersler: [
      ["asm8086.a10-veri-tanimi", "Değişken ve dizi tanımlama"],
      ["asm8086.a11-dizi-erisimi", "Diziler ve indis"],
      ["asm8086.a08-cmp-test", "CMP ve TEST"],
      ["asm8086.a01-isaretli-isaretsiz", "İşaretli ve işaretsiz sayılar"],
    ],
    ornekler: [
      {
        ad: "Verilen ölçümler",
        giris: "12, 200, 7, 45, 200, 99",
        cikis: "AL = 200, DL = 1 (sıra 0’dan başlar)",
      },
    ],
    adimlar: [
      {
        ad: "İlk adayı seç",
        gorev:
          "AL’ye ilk ölçümü koy. DL, en büyüğün sırasını tutacak; şimdilik 0.",
        ipuclari: [
          "Başlangıç olarak 0 yerine ilk elemanı almak daha güvenlidir.",
        ],
      },
      {
        ad: "Kalanları gez",
        gorev: "Geri kalan beş ölçümü sırayla AL ile karşılaştır.",
        ipuclari: [
          "SI adresi gösterebilir. Kaçıncı elemanda olduğunu ayrı bir yazmaçta say.",
          "Elemandan küçük ya da eşitse atla; büyükse AL ve DL’yi güncelle.",
        ],
      },
      {
        ad: "Eşitlikte ilkini koru",
        gorev: "En büyük değer iki kez geçiyorsa DL ilkinin sırası olsun.",
        ipuclari: [
          "Yalnız daha büyükse güncelle, eşitse güncelleme.",
          "İşaretsiz sayılarda “küçük ya da eşit” atlaması JBE’dir.",
        ],
      },
    ],
    baslangic: [
      "        org 100h",
      "        ; 1) AL = ilk ölçüm, DL = 0",
      "        ; 2) Kalan beş ölçümü gez",
      "        ; 3) Daha büyükse AL ve DL’yi güncelle",
      "        hlt",
      "olcum:  db 12, 200, 7, 45, 200, 99",
    ],
    hatalar: [
      {
        hata: "JLE ya da JG kullanmak",
        neden:
          "Bunlar işaretli karşılaştırır. 200, işaretli okununca −56 sayılır ve 12’den küçük görünür.",
      },
      {
        hata: "Eşitlikte de güncellemek",
        neden: "DL ilk en büyüğü değil sonuncuyu gösterir.",
      },
      {
        hata: "Altı eleman için altı karşılaştırma yapmak",
        neden:
          "İlk eleman zaten aday. Beş karşılaştırma yeterlidir; fazlası listenin dışını okur.",
      },
    ],
    sinirlar: [
      "En büyük değer ilk ölçüm olabilir.",
      "127’den büyük ölçümler işaretli karşılaştırmada eksi sayılır.",
      "En büyük değer yineleniyorsa ilk sıra korunur.",
    ],
    cozum: [
      "        org 100h",
      "        mov si, olcum",
      "        mov al, [si]        ; ilk aday",
      "        mov dl, 0           ; adayın sırası",
      "        mov dh, 0           ; şu anki sıra",
      "        mov cx, 5",
      "tur:    inc si",
      "        inc dh",
      "        cmp [si], al",
      "        jbe gec             ; büyük değilse geç",
      "        mov al, [si]",
      "        mov dl, dh",
      "gec:    loop tur",
      "        hlt",
      "olcum:  db 12, 200, 7, 45, 200, 99",
    ],
    alternatif: {
      ad: "BX ile sıra numarasını doğrudan kullanmak",
      kod: [
        "        org 100h",
        "        mov bx, 0",
        "        mov al, [olcum]",
        "        mov dl, 0",
        "tur:    inc bx",
        "        cmp bx, 6",
        "        je son",
        "        cmp al, [olcum+bx]",
        "        jae tur             ; aday hâlâ büyük ya da eşit",
        "        mov al, [olcum+bx]",
        "        mov dl, bl",
        "        jmp tur",
        "son:    hlt",
        "olcum:  db 12, 200, 7, 45, 200, 99",
      ],
      fark: "BX hem adres hesabında hem sıra numarası olarak kullanılır; ayrı sayaç gerekmez. Döngünün bitişini LOOP yerine CMP denetler.",
    },
    oz: [
      "200’ün işaretli karşılaştırmada neden küçük çıktığını açıklayabiliyorum.",
      "Listenin son elemanı en büyük olsaydı programın doğru çalışacağını izleyebiliyorum.",
      "En küçüğü bulmak için hangi komutu değiştireceğimi biliyorum.",
    ],
    denetim: [
      { ad: "Verilen ölçümler", yazmac: { AL: 200, DL: 1 } },
      {
        ad: "En büyük sonda",
        veri: { etiket: "olcum", satir: "olcum: db 3, 9, 14, 100, 127, 255" },
        yazmac: { AL: 255, DL: 5 },
      },
      {
        ad: "En büyük başta, hepsi 128’in altında",
        veri: { etiket: "olcum", satir: "olcum: db 90, 9, 14, 90, 12, 0" },
        yazmac: { AL: 90, DL: 0 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.led",
    ad: "Sanal portla yürüyen ışık",
    sure: "25–35 dakika",
    senaryo:
      "Bir vitrinde yan yana sekiz LED var. Işık en sağdan sola yürüyüp geri dönecek. Her LED bir bittir: bit 1 ise LED yanar. LED’ler sanaldır ve 80h numaralı porta bağlıdır; gerçek bir donanıma komut gönderilmez.",
    hedefler: [
      "Bir biti komşu konuma taşımak",
      "İki yönlü hareketi iki döngüyle kurmak",
      "Uçtaki değeri iki kez göndermemek",
    ],
    dersler: [
      ["asm8086.a12-kaydirma", "Kaydırma komutları"],
      ["asm8086.a12-dondurme", "Döndürme komutları"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      {
        ad: "Porta giden değerler",
        giris: "Bir tam gidiş ve dönüş",
        cikis:
          "01h, 02h, 04h, 08h, 10h, 20h, 40h, 80h, 40h, 20h, 10h, 08h, 04h, 02h, 01h",
      },
    ],
    adimlar: [
      {
        ad: "Tek LED yak",
        gorev: "Yalnız en sağdaki LED’i yak.",
        ipuclari: ["En sağdaki LED 0. bittir; değeri 1’dir."],
      },
      {
        ad: "Sola yürüt",
        gorev: "Işığı bir sola kaydırarak 80h değerine kadar her adımı gönder.",
        ipuclari: [
          "SHL AL, 1 yanan biti bir sola taşır.",
          "İlk değer gönderildikten sonra yedi kaydırma kalır.",
        ],
      },
      {
        ad: "Geri getir",
        gorev: "80h’yi ikinci kez göndermeden ışığı 01h’ye geri yürüt.",
        ipuclari: [
          "Önce kaydır, sonra gönder. Böylece uçtaki değer yinelenmez.",
          "Sağa kaydırma SHR AL, 1 ile yapılır.",
        ],
      },
    ],
    baslangic: [
      "        org 100h",
      "        ; 1) AL = 1 ve ilk gönderim",
      "        ; 2) Yedi kez sola kaydır ve gönder",
      "        ; 3) Yedi kez sağa kaydır ve gönder",
      "        hlt",
    ],
    hatalar: [
      {
        hata: "ADD AL, 1 ile ilerlemek",
        neden:
          "1, 2, 3 değerlerinde 3 = 00000011b olur ve iki LED birden yanar. Işık yürümez, sayar.",
      },
      {
        hata: "Her yönde sekiz kaydırma yapmak",
        neden:
          "Sekizinci SHL biti dışarı atar; AL 0 olur ve bütün LED’ler söner.",
      },
      {
        hata: "Önce gönderip sonra kaydırmak",
        neden:
          "Yön değişince uçtaki değer iki kez gider ve ışık uçta takılmış gibi görünür.",
      },
    ],
    sinirlar: [
      "80h iki kez gönderilmez; uçtaki LED fazladan beklemez.",
      "Işık son adımda başladığı yere, 01h’ye döner.",
    ],
    cozum: [
      "        org 100h",
      "        mov al, 1",
      "        out 80h, al         ; en sağdaki LED",
      "        mov cx, 7",
      "sola:   shl al, 1",
      "        out 80h, al",
      "        loop sola",
      "        mov cx, 7",
      "saga:   shr al, 1",
      "        out 80h, al",
      "        loop saga",
      "        hlt",
    ],
    alternatif: {
      ad: "Tek döngü ve hazır tablo",
      kod: [
        "        org 100h",
        "        mov si, desen",
        "        mov cx, 15",
        "tur:    mov al, [si]",
        "        out 80h, al",
        "        inc si",
        "        loop tur",
        "        hlt",
        "desen:  db 01h, 02h, 04h, 08h, 10h, 20h, 40h, 80h, 40h, 20h, 10h, 08h, 04h, 02h, 01h",
      ],
      fark: "Tablo 15 bayt yer tutar ama istediğin her deseni gösterebilir. Kaydırma daha az veri ister, yalnız düzenli hareketlere uyar.",
    },
    oz: [
      "80h değerinde hangi LED’in yandığını bitlerden okuyabiliyorum.",
      "SHL ile ROL arasındaki farkın bu programda ne zaman önemli olacağını söyleyebiliyorum.",
      "Gerçek bir devrede iki adım arasına neden bekleme gerektiğini açıklayabiliyorum.",
    ],
    denetim: [
      {
        ad: "Gidiş ve dönüş",
        port: {
          no: 0x80,
          degerler: [1, 2, 4, 8, 16, 32, 64, 128, 64, 32, 16, 8, 4, 2, 1],
        },
      },
    ],
  },
  ...ASM_2,
  ...ASM_3,
  ...ASM_4,
  ...ASM_5,
  ...ASM_6,
  ...ASM_7,
  ...ASM_8,
  ...ASM_9,
  ...ASM_10,
  ...ASM_11,
  ...ASM_12,
  ...ASM_13,
  ...IS_ASM,
];
