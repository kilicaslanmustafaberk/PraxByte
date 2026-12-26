/** Assembly 8086 uygulamalı çalışmaları, üçüncü bölüm (0.9.4). Çözümler 8086 eğitim modelinde yürütülür. */
import { kod, type Uygulama } from "./tip.ts";

const HLT = {
  hata: "HLT yazmadan veriyi kodun sonuna koymak",
  neden:
    "Program durmazsa işlemci veri baytlarını komut sanıp çalıştırmayı dener.",
};

export const ASM_3: Uygulama[] = [
  {
    id: "asm8086.uygulama.kod-denetimi",
    ad: "Kapı kodunu karşılaştırma",
    sure: "25–35 dakika",
    senaryo:
      "Bir kapı kilidinde dört haneli kod bellekte duruyor. Tuş takımından gelen dört karakter başka bir yere yazılmış. İkisi aynıysa AL = 1, değilse AL = 0 olsun.",
    hedefler: [
      "İki bellek alanını karşılaştırmak",
      "REPE ile ilk farkta durmak",
      "Bayraktan tek bir sonuç üretmek",
    ],
    dersler: [
      ["asm8086.a08-atlamalar", "Koşullu atlamalar"],
      ["asm8086.a15-yon-ve-rep", "Yön bayrağı ve REP"],
      ["asm8086.a15-cmps-scas", "CMPS ve SCAS"],
    ],
    ornekler: [
      { ad: "Doğru kod", giris: '"4815" ve "4815"', cikis: "AL = 1" },
      { ad: "Son hane yanlış", giris: '"4815" ve "4816"', cikis: "AL = 0" },
    ],
    adimlar: [
      {
        ad: "Adresleri kur",
        gorev:
          "SI’yi kayıtlı koda, DI’yi girilen koda yönelt; CX’e uzunluğu yaz.",
        ipuclari: ["CLD ile okuma yönünü ileri yap; önceki değerine güvenme."],
      },
      {
        ad: "Karşılaştır",
        gorev: "Dört baytı tek komutla karşılaştır.",
        ipuclari: [
          "CMPSB, [SI] ile [DI]’yi karşılaştırır ve ikisini de ilerletir.",
          "REPE, baytlar eşit oldukça ve CX bitmedikçe sürdürür.",
        ],
      },
      {
        ad: "Sonucu üret",
        gorev: "Döngü bitince ZF’ye bakıp AL’yi 1 ya da 0 yap.",
        ipuclari: [
          "MOV bayrakları değiştirmez; AL’yi önce 0 yapıp sonra atlayabilirsin.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; 1) SI, DI ve CX'i hazırla
        ; 2) Dört baytı karşılaştır
        ; 3) AL = 1 (aynı) ya da 0 (farklı)
        hlt
kayitli: db "4815"
girilen: db "4815"`),
    hatalar: [
      {
        hata: "Sonuca CX = 0 mı diye bakarak karar vermek",
        neden: "Fark son hanedeyse CX de 0 olur. Eşitliği ZF söyler.",
      },
      {
        hata: "REPE yerine REPNE yazmak",
        neden:
          "REPNE ilk eşit baytta durur; tek hanesi tutan kod kabul edilir.",
      },
      HLT,
    ],
    sinirlar: [
      "Fark yalnız son hanede olabilir.",
      "Yalnız ilk hane tutabilir.",
    ],
    cozum: kod(`
        org 100h
        cld
        mov si, kayitli
        mov di, girilen
        mov cx, 4
        repe cmpsb          ; ilk farkta durur
        mov al, 0           ; MOV bayrakları değiştirmez
        jne son
        mov al, 1
son:    hlt
kayitli: db "4815"
girilen: db "4815"`),
    alternatif: {
      ad: "Farkları biriktirmek",
      kod: kod(`
        org 100h
        mov si, kayitli
        mov di, girilen
        mov cx, 4
        mov ah, 0
tur:    mov al, [si]
        xor al, [di]        ; aynıysa 0
        or ah, al           ; fark birikir
        inc si
        inc di
        loop tur
        mov al, 0
        cmp ah, 0
        jne son
        mov al, 1
son:    hlt
kayitli: db "4815"
girilen: db "4815"`),
      fark: "Bütün haneler her zaman karşılaştırılır; ilk farkta durmaz. Süre, kaç hanenin tuttuğunu dışarıya belli etmez. Gerçek kilitlerde bu yüzden yeğlenir.",
    },
    oz: [
      "CX’in neden yeterli bilgi vermediğini açıklayabiliyorum.",
      "MOV’u neden JNE’den önce yazabildiğimi biliyorum.",
      "Altı haneli kod için hangi satırları değiştireceğimi söyleyebiliyorum.",
    ],
    denetim: [
      { ad: "Doğru kod", yazmac: { AL: 1 } },
      {
        ad: "Son hane yanlış",
        veri: { etiket: "girilen", satir: 'girilen: db "4816"' },
        yazmac: { AL: 0 },
      },
      {
        ad: "Yalnız ilk hane doğru",
        veri: { etiket: "girilen", satir: 'girilen: db "4999"' },
        yazmac: { AL: 0 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.saat",
    ad: "Dijital saat: dakikayı ilerletme",
    sure: "30–40 dakika",
    senaryo:
      "Bir saat, değerleri göstergeye doğrudan yollayabilmek için BCD olarak saklıyor: 09:59 bellekte 09h ve 59h. Dakikayı bir ilerlet; 59’dan sonra 00 olsun ve saat artsın, 23:59’dan sonra 00:00 gelsin.",
    hedefler: [
      "BCD toplamayı DAA ile düzeltmek",
      "Üst sınıra gelince başa dönmek",
      "Bir basamaktan ötekine elde taşımak",
    ],
    dersler: [
      ["asm8086.a08-atlamalar", "Koşullu atlamalar"],
      ["asm8086.a11-bellek-mov", "MOV ile bellek"],
      ["asm8086.a18-bcd", "BCD gösterimi"],
      ["asm8086.a18-duzeltme", "Ondalık düzeltme"],
    ],
    ornekler: [
      { ad: "Dakika onluğu", giris: "09:59", cikis: "10:00" },
      { ad: "Gece yarısı", giris: "23:59", cikis: "00:00" },
    ],
    adimlar: [
      {
        ad: "Dakikayı artır",
        gorev: "Dakikayı AL’ye al, 1 ekle ve ondalık düzelt.",
        ipuclari: [
          "DAA, INC’ten değil ADD’den sonra kullanılmalıdır: CF’nin değerine de bakar ve INC onu ayarlamaz.",
          "19h + 1 = 1Ah olur; DAA bunu 20h yapar.",
        ],
      },
      {
        ad: "60’ta başa dön",
        gorev: "Sonuç 60h ise dakikayı 0 yap, değilse yaz ve bitir.",
        ipuclari: ["Karşılaştırma da BCD ile yapılır: 60 değil 60h."],
      },
      {
        ad: "Saati ilerlet",
        gorev: "Saati aynı yolla artır; 24h olunca 0 yap.",
        ipuclari: ["Dakika sıfırlanmadıysa bu bölüme hiç girilmemelidir."],
      },
    ],
    baslangic: kod(`
        org 100h
        ; 1) Dakikayı 1 artır ve ondalık düzelt
        ; 2) 60h olduysa 0 yap ve saate geç
        ; 3) Saati artır, 24h olduysa 0 yap
        hlt
saat:   db 09h
dakika: db 59h`),
    hatalar: [
      {
        hata: "60 ile karşılaştırmak",
        neden: "Onluk 60, 3Ch’dir. BCD’de altmış 60h diye saklanır.",
      },
      {
        hata: "DAA’yı unutmak",
        neden: "09h + 1 = 0Ah olur; bu, BCD’de geçerli bir sayı değildir.",
      },
      HLT,
    ],
    sinirlar: ["19:59’dan sonra 20:00 gelir.", "23:58’de saat değişmez."],
    cozum: kod(`
        org 100h
        mov al, [dakika]
        add al, 1
        daa
        cmp al, 60h
        jne yazd
        mov byte [dakika], 0
        mov al, [saat]
        add al, 1
        daa
        cmp al, 24h
        jne yazs
        mov al, 0
yazs:   mov [saat], al
        hlt
yazd:   mov [dakika], al
        hlt
saat:   db 09h
dakika: db 59h`),
    alternatif: {
      ad: "Ortak yordam",
      kod: kod(`
        org 100h
        mov si, dakika
        mov bl, 60h
        call artir
        jne son             ; başa dönmediyse saat aynı kalır
        mov si, saat
        mov bl, 24h
        call artir
son:    hlt
artir:  mov al, [si]
        add al, 1
        daa
        cmp al, bl          ; ZF = 1: sınıra gelindi
        jne yaz
        mov al, 0
yaz:    mov [si], al        ; MOV bayrakları korur
        ret
saat:   db 09h
dakika: db 59h`),
      fark: "Dakika ile saat aynı kuralla ilerlediği için tek yordam yeter. Yordam “başa döndüm mü?” bilgisini ZF ile geri verir.",
    },
    oz: [
      "DAA’nın INC’ten sonra neden güvenilir olmadığını söyleyebiliyorum.",
      "60h ile 60 arasındaki farkı açıklayabiliyorum.",
      "Saniye eklemek için ne yapacağımı biliyorum.",
    ],
    denetim: [
      { ad: "09:59 → 10:00", bellek: { etiket: "saat", degerler: [0x10, 0] } },
      {
        ad: "23:59 → 00:00",
        veri: { etiket: "saat", satir: "saat:   db 23h" },
        bellek: { etiket: "saat", degerler: [0, 0] },
      },
      {
        ad: "09:29 → 09:30",
        veri: { etiket: "dakika", satir: "dakika: db 29h" },
        bellek: { etiket: "saat", degerler: [0x09, 0x30] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.ortalama",
    ad: "Ortalama hesaplayan yordam",
    sure: "30–40 dakika",
    senaryo:
      "Bir serada iki ayrı sensör grubu var. Her grubun ortalamasını aynı yordamla bulacaksın. Yordam dizinin adresini SI’de, eleman sayısını CX’te alsın; ortalamayı AL’de, kalanı AH’de versin.",
    hedefler: [
      "Yazmaçla parametre alan yordam yazmak",
      "Bayt toplamını 16 bitte biriktirmek",
      "DIV’den önce bölüneni hazırlamak",
    ],
    dersler: [
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
      ["asm8086.a13-bolme", "DIV ve IDIV"],
      ["asm8086.a14-call-ret", "CALL ve RET"],
    ],
    ornekler: [
      {
        ad: "İki grup",
        giris: "grup1: 200, 250, 240  grup2: 10, 15",
        cikis: "BL = 230 (E6h), DL = 12, DH = 1",
      },
    ],
    adimlar: [
      {
        ad: "Topla",
        gorev: "Yordamda dizinin toplamını AX’te biriktir.",
        ipuclari: [
          "200 + 250, bir bayta sığmaz.",
          "Baytı AL’ye eklemek yetmez: elde varsa AH’yi artır.",
        ],
      },
      {
        ad: "Böl",
        gorev: "Toplamı eleman sayısına böl.",
        ipuclari: [
          "LOOP, CX’i 0 yapar. Eleman sayısını döngüden önce başka bir yazmaca kopyala.",
          "Bayt bölende bölünen AX’tir; bölüm AL’ye, kalan AH’ye yazılır.",
        ],
      },
      {
        ad: "İki kez çağır",
        gorev: "İlk sonucu BL’ye, ikincisini DX’e kopyala.",
        ipuclari: ["Yordamın hangi yazmaçları bozduğunu not et."],
      },
    ],
    baslangic: kod(`
        org 100h
        ; 1) SI = grup1, CX = 3, yordamı çağır, sonucu BL'ye al
        ; 2) SI = grup2, CX = 2, yordamı çağır, sonucu DX'e al
        hlt
ortalama:
        ; toplamı AX'te biriktir, eleman sayısına böl
        ret
grup1:  db 200, 250, 240
grup2:  db 10, 15`),
    hatalar: [
      {
        hata: "Toplamı AL’de tutmak",
        neden: "255’i aşan toplam başa sarar ve ortalama çok küçük çıkar.",
      },
      {
        hata: "LOOP’tan sonra CX’e bölmek",
        neden: "CX o anda 0’dır; sıfıra bölme INT 0 kesmesini başlatır.",
      },
      HLT,
    ],
    sinirlar: [
      "Toplam 255’i aşabilir.",
      "Ortalama tam çıkmayabilir; kalan AH’dedir.",
    ],
    cozum: kod(`
        org 100h
        mov si, grup1
        mov cx, 3
        call ortalama
        mov bl, al
        mov si, grup2
        mov cx, 2
        call ortalama
        mov dx, ax          ; DL = bölüm, DH = kalan
        hlt
ortalama:
        mov bh, cl          ; eleman sayısını sakla
        mov ax, 0
tur:    add al, [si]
        adc ah, 0           ; taşan elde üst bayta
        inc si
        loop tur
        div bh
        ret
grup1:  db 200, 250, 240
grup2:  db 10, 15`),
    alternatif: {
      ad: "Çağıranın yazmaçlarını koruyan yordam",
      kod: kod(`
        org 100h
        mov si, grup1
        mov cx, 3
        call ortalama
        mov bl, al
        mov si, grup2
        mov cx, 2
        call ortalama
        mov dx, ax
        hlt
ortalama:
        push bx
        push cx
        push si
        mov bx, cx
        mov ax, 0
tur:    add al, [si]
        adc ah, 0
        inc si
        loop tur
        div bl
        pop si
        pop cx
        pop bx
        ret
grup1:  db 200, 250, 240
grup2:  db 10, 15`),
      fark: "Yordam BX, CX ve SI’yi eski hâlinde bırakır; çağıran neyin bozulduğunu düşünmek zorunda kalmaz. Karşılığında altı yığın işlemi eklenir.",
    },
    oz: [
      "Eleman sayısını neden döngüden önce kopyaladığımı söyleyebiliyorum.",
      "ADC AH, 0 satırını silersem hangi grubun bozulacağını biliyorum.",
      "Boş dizi verilirse ne olacağını ve nasıl önleyeceğimi açıklayabiliyorum.",
    ],
    denetim: [
      { ad: "Örnek gruplar", yazmac: { BL: 230, DL: 12, DH: 1 } },
      {
        ad: "En büyük değerler",
        veri: { etiket: "grup1", satir: "grup1:  db 255, 255, 255" },
        yazmac: { BL: 255, DL: 12 },
      },
      {
        ad: "Kalansız ikinci grup",
        veri: { etiket: "grup2", satir: "grup2:  db 100, 200" },
        yazmac: { DL: 150, DH: 0 },
      },
    ],
  },
];
