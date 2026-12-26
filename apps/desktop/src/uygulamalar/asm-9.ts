/** Assembly uygulamalı çalışmaları, dokuzuncu bölüm (0.9.4): iki boyutlu tablo ve uzak işaretçi. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_9: Uygulama[] = [
  {
    id: "asm8086.uygulama.koltuk-satisi",
    ad: "Salonda koltuk satışı",
    sure: "30–40 dakika",
    senaryo:
      "Bir salonda 4 sıra, her sırada 8 koltuk var. Koltuklar bellekte sıra sıra duruyor; 0 boş, 1 dolu demek. İstenen koltuk boşsa sat, yani 1 yap. AL’de koltuğun eski durumunu, DI’da adresini bırak.",
    hedefler: [
      "Sıra ve koltuk numarasından bellekteki yeri bulmak",
      "Taban, indis ve sabiti tek adreste birleştirmek",
      "LEA ile adresin kendisini almak",
    ],
    dersler: [
      ["asm8086.a11-adresleme-modlari", "Adresleme biçimleri"],
      ["asm8086.a11-lea", "LEA: adresi hesaplama"],
      ["asm8086.a12-kaydirma", "Kaydırma komutları"],
    ],
    ornekler: [
      {
        ad: "Boş koltuk",
        giris: "sıra = 1, koltuk = 2",
        cikis: "AL = 0; tablonun 10. baytı 1 olur",
      },
      {
        ad: "Dolu koltuk",
        giris: "sıra = 0, koltuk = 1",
        cikis: "AL = 1; tablo değişmez",
      },
    ],
    adimlar: [
      {
        ad: "Yeri elle bul",
        gorev:
          "Sıralar ve koltuklar 0’dan başlar. 1. sıranın 2. koltuğundan önce kaç bayt var?",
        ipuclari: ["Bir tam sıra 8 bayt, artı 2: 10."],
      },
      {
        ad: "Sırayı 8 ile çarp",
        gorev: "BX’te sıra × 8, SI’da koltuk numarası olsun.",
        ipuclari: [
          "8 = 2³: üç kez sola kaydır.",
          "8086’da 1’den büyük kaydırma sayısı CL’de verilir.",
          "Baytı BL’ye okuduktan sonra BH’yi sıfırla.",
        ],
      },
      {
        ad: "Adresi al",
        gorev: "Koltuğun adresini DI’ya yaz.",
        ipuclari: ["lea di, [salon+bx+si]"],
      },
      {
        ad: "Oku ve sat",
        gorev: "Eski durumu AL’ye al. 0 ise koltuğu 1 yap.",
        ipuclari: [
          "Adres DI’da hazır; hesabı yeniden yapma.",
          "mov byte [di], 1 yazarken boyutu belirt.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; 1) BX = sira * 8, SI = koltuk
        ; 2) DI = koltuğun adresi
        ; 3) AL = eski durum; boşsa koltuğu 1 yap
        hlt
sira:   db 1
koltuk: db 2
salon:  db 1, 1, 0, 0, 0, 0, 1, 1
        db 0, 0, 0, 1, 1, 0, 0, 0
        db 0, 0, 0, 0, 0, 0, 0, 0
        db 1, 0, 0, 0, 0, 0, 0, 1`),
    hatalar: [
      {
        hata: "LEA yerine MOV yazmak",
        neden:
          "mov di, [salon+bx+si] adresi değil, o adresteki iki baytı DI’ya getirir. Sonraki yazma alakasız bir yeri bozar.",
      },
      {
        hata: "Sıra ile koltuğu yer değiştirmek",
        neden:
          "koltuk × 8 + sıra hesabında 1. sıra 2. koltuk için 17 çıkar: başka bir müşterinin koltuğu satılır.",
      },
      {
        hata: "BH’yi sıfırlamamak",
        neden:
          "Yalnız BL yüklenirse BH’de kalan değer adrese karışır ve tablonun çok uzağı okunur.",
      },
    ],
    sinirlar: [
      "Sıra 0–3, koltuk 0–7 arasındadır; bu çalışmada denetlenmez.",
      "Dolu koltuk yeniden satılmaz, AL = 1 kalır.",
    ],
    cozum: kod(`
        org 100h
        mov bl, [sira]
        mov bh, 0
        mov cl, 3
        shl bx, cl
        mov al, [koltuk]
        mov ah, 0
        mov si, ax
        lea di, [salon+bx+si]
        mov al, [di]
        cmp al, 0
        jne son
        mov byte [di], 1
son:    hlt
sira:   db 1
koltuk: db 2
salon:  db 1, 1, 0, 0, 0, 0, 1, 1
        db 0, 0, 0, 1, 1, 0, 0, 0
        db 0, 0, 0, 0, 0, 0, 0, 0
        db 1, 0, 0, 0, 0, 0, 0, 1`),
    alternatif: {
      ad: "MUL ve ADD ile adres hesaplamak",
      kod: kod(`
        org 100h
        mov al, [sira]
        mov cl, 8
        mul cl
        mov di, ax
        mov al, [koltuk]
        mov ah, 0
        add di, ax
        add di, salon
        mov al, [di]
        cmp al, 0
        jne son
        mov byte [di], 1
son:    hlt
sira:   db 1
koltuk: db 2
salon:  db 1, 1, 0, 0, 0, 0, 1, 1
        db 0, 0, 0, 1, 1, 0, 0, 0
        db 0, 0, 0, 0, 0, 0, 0, 0
        db 1, 0, 0, 0, 0, 0, 0, 1`),
      fark: "Sırada 8 yerine 10 koltuk olsaydı kaydırma tek başına yetmezdi; MUL her sayıyla çalışır. 8086’da MUL, kaydırmadan çok daha uzun sürer. Adres adım adım toplandığı için BX ve SI boş kalır.",
    },
    oz: [
      "Son koltuğun (sıra 3, koltuk 7) 31. baytta olduğunu biliyorum.",
      "LEA’nın belleği okumadığını açıklayabiliyorum.",
      "Aynı koltuğu iki kez satmayı deneyip sonucu gördüm.",
    ],
    denetim: [
      {
        ad: "Boş koltuk",
        yazmac: { al: 0 },
        bellek: {
          etiket: "salon",
          degerler: [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0],
        },
      },
      {
        ad: "Başka sıra",
        veri: { etiket: "sira", satir: "sira:   db 0" },
        yazmac: { al: 0 },
        bellek: { etiket: "salon", degerler: [1, 1, 1, 0, 0, 0, 1, 1] },
      },
      {
        ad: "Zaten satılmış",
        veri: { etiket: "koltuk", satir: "koltuk: db 3" },
        yazmac: { al: 1 },
        bellek: {
          etiket: "salon",
          degerler: [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0],
        },
      },
    ],
  },
  {
    id: "asm8086.uygulama.dil-secimi",
    ad: "Menünün dilini değiştirme",
    sure: "35–45 dakika",
    senaryo:
      "Cihazın menüsü iki dilde hazır; iki metin bellekte ayrı yerlerde duruyor. Menü kodu metnin adresini bilmemeli, yalnız “etkin menü” işaretçisini okumalı. Dil seçimine göre işaretçiyi ayarla, metni hedef alana kopyala ve uzunluğunu CX’te bul.",
    hedefler: [
      "Dört baytlık uzak işaretçiyi bellekte tutmak",
      "LDS ile segment ve ofseti tek komutta yüklemek",
      "DS değişince kendi değişkenlerine nasıl erişileceğini görmek",
    ],
    dersler: [
      ["asm8086.a10-segment-ofset", "Segment ve ofset"],
      ["asm8086.a11-lds-les", "LDS ve LES: uzak işaretçi"],
      ["asm8086.a15-movs-lods-stos", "MOVS, LODS ve STOS"],
    ],
    ornekler: [
      {
        ad: "Türkçe",
        giris: "seçim = 0",
        cikis: "hedef: “DOSYA”, CX = 5",
      },
      { ad: "İngilizce", giris: "seçim = 1", cikis: "hedef: “FILE”, CX = 4" },
    ],
    adimlar: [
      {
        ad: "İşaretçiyi kur",
        gorev:
          "etkin adlı dört baytlık alana önce metnin ofsetini, sonra segmentini yaz.",
        ipuclari: [
          "Düşük adreste ofset, iki bayt sonrasında segment durur.",
          "İki metin de bu programın içinde olduğu için segment DS’tir.",
        ],
      },
      {
        ad: "Dile göre seç",
        gorev: "seçim 1 ise ofseti İngilizce metne çevir.",
        ipuclari: ["Bu denetimi DS değişmeden önce yap."],
      },
      {
        ad: "İşaretçiyi yükle",
        gorev: "LDS ile DS:SI’yı doldur, ES:DI’yı hedef alana ayarla.",
        ipuclari: ["lds si, [etkin] önce SI’yı, sonra DS’yi yükler."],
      },
      {
        ad: "Kopyala ve say",
        gorev: "0 gelene kadar kopyala; sondaki 0’ı da yaz ama sayma.",
        ipuclari: ["LODSB, STOSB, sonra AL’yi 0 ile karşılaştır."],
      },
    ],
    baslangic: kod(`
        org 100h
        cld
        ; 1) etkin = seçilen metnin ofseti ve segmenti
        ; 2) LDS ile DS:SI, sonra ES:DI = hedef
        ; 3) 0 gelene kadar kopyala, CX'te say
        hlt
secim:  db 0
trmenu: db 'DOSYA', 0
enmenu: db 'FILE', 0
etkin:  dw 0, 0
hedef:  db 0, 0, 0, 0, 0, 0`),
    hatalar: [
      {
        hata: "İşaretçiye önce segmenti yazmak",
        neden:
          "LDS ilk iki baytı ofset sayar. Segment ile ofset yer değiştirir ve bambaşka bir adresten okunur.",
      },
      {
        hata: "LDS’ten sonra [secim] okumak",
        neden:
          "DS artık metnin segmentidir. İki segment aynı olduğu sürece çalışır; metin başka segmente taşınınca yanlış yer okunur.",
      },
      {
        hata: "Sondaki 0’ı kopyalamamak",
        neden:
          "Hedefte önceki uzun metnin artığı kalır: DOSYA’nın üstüne FILE yazınca FILEA görünür.",
      },
    ],
    sinirlar: [
      "0 ve 1 dışındaki seçimde Türkçe menü gösterilir.",
      "Seçim baytına dil adını verme: dil, NASM’de bir yazmaç adıdır ve etiket olamaz.",
      "Hedef alan en uzun metni ve sondaki 0’ı alacak kadar büyük olmalıdır.",
    ],
    cozum: kod(`
        org 100h
        cld
        mov word [etkin], trmenu
        mov [etkin+2], ds
        cmp byte [secim], 1
        jne hazir
        mov word [etkin], enmenu
hazir:  mov ax, ds
        mov es, ax
        mov di, hedef
        mov cx, 0
        lds si, [etkin]
tekrar: lodsb
        stosb
        cmp al, 0
        je son
        inc cx
        jmp tekrar
son:    hlt
secim:  db 0
trmenu: db 'DOSYA', 0
enmenu: db 'FILE', 0
etkin:  dw 0, 0
hedef:  db 0, 0, 0, 0, 0, 0`),
    alternatif: {
      ad: "LES ile kaynağı ES’ten okumak",
      kod: kod(`
        org 100h
        mov word [etkin], trmenu
        mov [etkin+2], ds
        cmp byte [secim], 1
        jne hazir
        mov word [etkin], enmenu
hazir:  les si, [etkin]
        mov di, hedef
        mov cx, 0
tekrar: mov al, [es:si]
        mov [di], al
        cmp al, 0
        je son
        inc si
        inc di
        inc cx
        jmp tekrar
son:    hlt
secim:  db 0
trmenu: db 'DOSYA', 0
enmenu: db 'FILE', 0
etkin:  dw 0, 0
hedef:  db 0, 0, 0, 0, 0, 0`),
      fark: "DS hiç değişmez; döngünün içinde de kendi değişkenlerine erişebilirsin. LODSB ile STOSB yerine ayrı MOV ve INC gerekir, döngü uzar.",
    },
    oz: [
      "etkin alanındaki dört baytı sırasıyla yazabiliyorum.",
      "LDS ile iki ayrı MOV arasındaki farkı açıklayabiliyorum.",
      "Menü kodunun (LDS’ten sonrası) dil sayısını hiç bilmediğini görüyorum.",
    ],
    denetim: [
      {
        ad: "Türkçe",
        yazmac: { cx: 5 },
        bellek: { etiket: "hedef", degerler: [68, 79, 83, 89, 65, 0] },
      },
      {
        ad: "İngilizce",
        veri: { etiket: "secim", satir: "secim:  db 1" },
        yazmac: { cx: 4 },
        bellek: { etiket: "hedef", degerler: [70, 73, 76, 69, 0] },
      },
      {
        ad: "Bilinmeyen dil",
        veri: { etiket: "secim", satir: "secim:  db 7" },
        yazmac: { cx: 5 },
        bellek: { etiket: "hedef", degerler: [68, 79, 83, 89, 65, 0] },
      },
    ],
  },
];
