/** Assembly uygulamalı çalışmaları, yedinci bölüm (0.9.4): kesmeyle hizmet verme ve segmentle ekran belleği. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_7: Uygulama[] = [
  {
    id: "asm8086.uygulama.ekran-bellegi",
    ad: "Ekranın belleğine yazı yazma",
    sure: "30–40 dakika",
    senaryo:
      "Eski bir PC’nin metin ekranı 80 sütun ve 25 satırdır. Ekrandaki her karakter, B800h segmentinden başlayan bellekte iki bayt kaplar: önce karakter, sonra renk. Verilen satır ve sütundan başlayarak metni bu belleğe yaz.",
    hedefler: [
      "Satır ve sütundan bellek ofsetini hesaplamak",
      "Hedefi başka bir segmentte göstermek",
      "Karakter ile rengi tek sözcükte yazmak",
    ],
    dersler: [
      ["asm8086.a10-segment-ofset", "Segment ve ofset"],
      ["asm8086.a13-carpma", "MUL ve IMUL"],
      ["asm8086.a15-movs-lods-stos", "MOVS, LODS ve STOS"],
    ],
    ornekler: [
      {
        ad: "Satır 2, sütun 5",
        giris: "satır = 2, sütun = 5, metin = “SELAM”",
        cikis:
          "Başlangıç ofseti (2 × 80 + 5) × 2 = 330; DI = 340. İlk hücre AX = 1E53h",
      },
      {
        ad: "Sol üst köşe",
        giris: "satır = 0, sütun = 0",
        cikis: "Başlangıç ofseti 0",
      },
    ],
    adimlar: [
      {
        ad: "Ofseti elle bul",
        gorev:
          "Satır ve sütun 0’dan başlar. 1. satırın ilk karakterinden önce kaç karakter ve kaç bayt var?",
        ipuclari: [
          "80 karakter, 160 bayt.",
          "Genel kural: (satır × 80 + sütun) × 2.",
        ],
      },
      {
        ad: "Hesabı yaz",
        gorev: "Sonucu DI’ya koy. Karşılaştırmak için BX’te de sakla.",
        ipuclari: [
          "MUL BL, AL ile çarpar ve sonucu AX’e yazar.",
          "Sütunu eklemeden önce BH’yi sıfırla.",
        ],
      },
      {
        ad: "Hedef segmenti ayarla",
        gorev: "ES’yi B800h yap.",
        ipuclari: [
          "ES’ye sabit yazılamaz; AX üzerinden geç.",
          "Harfle başlayan onaltılık sayının başına 0 koy: 0B800h.",
        ],
      },
      {
        ad: "Metni yaz",
        gorev:
          "Her karakter için AL’ye harfi, AH’ye rengi (1Eh) koyup STOSW kullan. Sonunda ilk hücreyi AX’e geri oku.",
        ipuclari: ["LODSB yalnız AL’yi değiştirir; AH’deki renk kalır."],
      },
    ],
    baslangic: kod(`
        org 100h
        cld
        ; 1) BX = DI = (satir * 80 + sutun) * 2
        ; 2) ES = 0B800h
        ; 3) 0 gelene kadar: harf + renk (1Eh) yaz
        ; 4) AX = ES:BX'teki sözcük
        hlt
satir:  db 2
sutun:  db 5
metin:  db 'SELAM', 0`),
    hatalar: [
      {
        hata: "Ofseti 2 ile çarpmamak",
        neden:
          "Her hücre iki bayttır. Yazı yanlış sütundan başlar; tek ofsette ise harfler renk, renkler harf olur.",
      },
      {
        hata: "STOSB ile yalnız harfleri yazmak",
        neden:
          "Harfler ardışık baytlara gider: her ikinci harf bir öncekinin rengi sayılır.",
      },
      {
        hata: "Hedefi [bx] ile okumak",
        neden:
          "Segment yazılmazsa DS kullanılır; kendi verinden okursun. [es:bx] yaz.",
      },
    ],
    sinirlar: [
      "Satır 0–24, sütun 0–79 arasındadır. Bu çalışmada sınır denetlenmez.",
      "Boş metinde hiçbir şey yazılmaz ve DI başlangıç ofsetinde kalır.",
      "Bu uygulamadaki laboratuvarda ekran aygıtı yoktur. Yazılanı bellek görünümünde görürsün.",
    ],
    cozum: kod(`
        org 100h
        cld
        mov al, [satir]
        mov bl, 80
        mul bl
        mov bl, [sutun]
        mov bh, 0
        add ax, bx
        shl ax, 1
        mov bx, ax
        mov di, ax
        mov ax, 0B800h
        mov es, ax
        mov si, metin
        mov ah, 1Eh
yaz:    lodsb
        cmp al, 0
        je son
        stosw
        jmp yaz
son:    mov ax, [es:bx]
        hlt
satir:  db 2
sutun:  db 5
metin:  db 'SELAM', 0`),
    alternatif: {
      ad: "Satırı segmentle seçmek",
      kod: kod(`
        org 100h
        mov al, [satir]
        mov bl, 10
        mul bl
        add ax, 0B800h
        mov es, ax
        mov bl, [sutun]
        mov bh, 0
        shl bx, 1
        mov di, bx
        mov si, metin
yaz:    mov al, [si]
        cmp al, 0
        je son
        mov [es:di], al
        mov byte [es:di+1], 1Eh
        inc si
        add di, 2
        jmp yaz
son:    mov ax, [es:bx]
        mov cl, [satir]
        mov ch, 0
        jcxz bitti
ekle:   add di, 160
        loop ekle
bitti:  hlt
satir:  db 2
sutun:  db 5
metin:  db 'SELAM', 0`),
      fark: "Bir satır 160 bayt, yani 10 paragraftır. Segmente satır × 10 eklenince ofset yalnız sütunu gösterir; aynı fiziksel adrese başka bir segment:ofset çiftiyle ulaşılır. Sondaki döngü, iki yolun DI değerini karşılaştırabilmek için ofseti ilk çözümdeki biçime getirir.",
    },
    oz: [
      "Son satırın son hücresinin ofsetini (3998) hesaplayabiliyorum.",
      "1E53h değerinde hangi baytın harf, hangisinin renk olduğunu biliyorum.",
      "B800h:330 adresinin fiziksel karşılığını bulabiliyorum.",
    ],
    denetim: [
      { ad: "Satır 2, sütun 5", yazmac: { di: 340, ax: 0x1e53 } },
      {
        ad: "İlk satır",
        veri: { etiket: "satir", satir: "satir:  db 0" },
        yazmac: { di: 20, ax: 0x1e53 },
      },
      {
        ad: "Son sütunlar",
        veri: { etiket: "sutun", satir: "sutun:  db 75" },
        yazmac: { di: 480, ax: 0x1e53 },
      },
      {
        ad: "Boş metin",
        veri: { etiket: "metin", satir: "metin:  db 0" },
        yazmac: { di: 330, ax: 0 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.kasa-hizmeti",
    ad: "Kesmeyle hizmet veren kasa",
    sure: "40–50 dakika",
    senaryo:
      "Programların her biri kasa toplamını kendi değiştirince karışıklık çıkıyor. Toplama yalnız 60h numaralı kesmenin yordamı dokunsun: AH = 1 iken AL’deki tutarı eklesin, AH = 2 iken toplamı AX’te versin.",
    hedefler: [
      "Kesme tablosuna kendi yordamının adresini yazmak",
      "AH ile hangi işin istendiğini seçmek",
      "Çağıranın yazmaçlarını bozmadan IRET ile dönmek",
    ],
    dersler: [
      ["asm8086.a14-yigin", "Yığın"],
      ["asm8086.a16-kesme", "Kesme mekanizması ve kesme tablosu"],
      ["asm8086.a16-int", "INT, INTO ve tek adım"],
    ],
    ornekler: [
      {
        ad: "Üç satış",
        giris: "tutarlar: 50, 120, 200, 0",
        cikis: "AX = 370, SP başlangıçtaki değerinde",
      },
      { ad: "Satış yok", giris: "tutarlar: 0", cikis: "AX = 0" },
    ],
    adimlar: [
      {
        ad: "Yordamı bağla",
        gorev:
          "Kesme tablosunun 60h girdisine önce yordamın ofsetini, sonra CS’yi yaz.",
        ipuclari: [
          "Tablo 0000h segmentindedir; ES’yi 0 yap.",
          "Her girdi 4 bayttır: adres 60h * 4.",
        ],
      },
      {
        ad: "İsteği ayır",
        gorev:
          "Yordamın başında AH’ye bak: 1 ise ekle, 2 ise oku, başka bir değerse hiçbir şey yapmadan dön.",
        ipuclari: ["CMP ve JE ile iki ayrı bölüme git."],
      },
      {
        ad: "Eklemeyi yaz",
        gorev:
          "AL’deki tutarı 16 bite genişletip [toplam]’a ekle. Kullandığın yazmacı geri ver.",
        ipuclari: [
          "BX kullanacaksan önce PUSH BX, dönmeden önce POP BX.",
          "BH’yi sıfırlamayı unutma.",
        ],
      },
      {
        ad: "Çağıranı yaz",
        gorev:
          "Listedeki tutarları tek tek hizmete ver, 0 gelince toplamı iste.",
        ipuclari: [
          "Her çağrıdan önce AH’yi yeniden kurmak, yordamın AH’yi koruduğuna güvenmekten daha sağlamdır.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; 1) 60h kesmesine hizmet yordamını bağla (ES = 0)
        ; 2) tutarları oku, her biri için AH = 1 ve INT 60h
        ; 3) AH = 2 ve INT 60h: AX = toplam
        hlt
hizmet: ; AH = 1: AL'yi ekle, AH = 2: AX = toplam
        iret
toplam: dw 0
tutarlar: db 50, 120, 200, 0`),
    hatalar: [
      {
        hata: "Yordamı RET ile bitirmek",
        neden:
          "INT yığına üç sözcük koyar: bayraklar, CS, IP. RET yalnız birini alır; her çağrıda yığında 4 bayt kalır.",
      },
      {
        hata: "BX’i saklamadan değiştirmek",
        neden:
          "Çağıran program BX’te kendi değerini tutuyor olabilir. Bozulan yazmaç, hatayı kesmeden çok uzakta gösterir.",
      },
      {
        hata: "Tutarı 8 bitlik toplama eklemek",
        neden: "50 + 120 + 200 = 370, bir bayta sığmaz; AL’de 114 kalır.",
      },
    ],
    sinirlar: [
      "Bilinmeyen AH değerinde toplam değişmez.",
      "Tutar bir bayttır: en çok 255. 0, listenin sonunu gösterir.",
      "Toplam 65535’i aşarsa başa döner; bu çalışmada denetlenmez.",
    ],
    cozum: kod(`
        org 100h
        cld
        mov ax, 0
        mov es, ax
        mov word [es:60h*4], hizmet
        mov [es:60h*4+2], cs
        mov si, tutarlar
satis:  lodsb
        cmp al, 0
        je bitti
        mov ah, 1
        int 60h
        jmp satis
bitti:  mov ah, 2
        int 60h
        hlt
hizmet: cmp ah, 1
        je ekle
        cmp ah, 2
        je oku
        iret
ekle:   push bx
        mov bl, al
        mov bh, 0
        add [toplam], bx
        pop bx
        iret
oku:    mov ax, [toplam]
        iret
toplam: dw 0
tutarlar: db 50, 120, 200, 0`),
    alternatif: {
      ad: "Her işe ayrı kesme numarası vermek",
      kod: kod(`
        org 100h
        cld
        mov ax, 0
        mov es, ax
        mov word [es:60h*4], ekle
        mov [es:60h*4+2], cs
        mov word [es:61h*4], oku
        mov [es:61h*4+2], cs
        mov si, tutarlar
satis:  lodsb
        cmp al, 0
        je bitti
        int 60h
        jmp satis
bitti:  int 61h
        hlt
ekle:   push ax
        mov ah, 0
        add [toplam], ax
        pop ax
        iret
oku:    mov ax, [toplam]
        iret
toplam: dw 0
tutarlar: db 50, 120, 200, 0`),
      fark: "Yordamlarda seçim yapmaya gerek kalmaz ve AH boş kalır. Ama tabloda 256 numara vardır; her iş için birini harcamak yerine DOS da tek numarada (21h) işleri AH ile ayırır.",
    },
    oz: [
      "INT 60h yürüdüğünde yığına ne konduğunu sırayla yazabiliyorum.",
      "Yordamın adresinin tabloda hangi dört bayta yazıldığını (0180h–0183h) biliyorum.",
      "AH = 3 ile çağırıp toplamın değişmediğini denedim.",
    ],
    denetim: [
      {
        ad: "Üç satış",
        yazmac: { ax: 370, sp: 0xfffe },
        bellek: { etiket: "toplam", degerler: [370 & 255, 370 >> 8] },
      },
      {
        ad: "Satış yok",
        veri: { etiket: "tutarlar", satir: "tutarlar: db 0" },
        yazmac: { ax: 0, sp: 0xfffe },
      },
      {
        ad: "Büyük tutarlar",
        veri: { etiket: "tutarlar", satir: "tutarlar: db 255, 255, 255, 0" },
        yazmac: { ax: 765, sp: 0xfffe },
      },
    ],
  },
];
