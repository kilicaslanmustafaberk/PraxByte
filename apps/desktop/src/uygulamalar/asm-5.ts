/** Assembly uygulamalı çalışmaları, beşinci bölüm (0.9.4): makine kodu ve işlemci denetimi. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_5: Uygulama[] = [
  {
    id: "asm8086.uygulama.makine-kodu",
    ad: "Makine kodunu çözme",
    sure: "30–40 dakika",
    senaryo:
      "Elinde kaynak kodu olmayan bir programın baytları var. Yazmaca sabit yükleyen MOV komutlarını tanıyan küçük bir çözücü yaz: komut mu, kaç bitlik, hangi yazmaca yüklüyor, sabit değer kaç?",
    hedefler: [
      "Bir komut baytının bitlerini anlamlı parçalara ayırmak",
      "Boyuta göre bir ya da iki baytlık sabit okumak",
      "Tanınmayan baytı yanlış yorumlamak yerine bildirmek",
    ],
    dersler: [
      ["asm8086.a01-ikilik-onaltilik", "İkilik ve onaltılık sayılar"],
      ["asm8086.a12-mantik", "AND, OR, XOR ve NOT"],
      ["asm8086.a12-kaydirma", "Kaydırma komutları"],
      ["asm8086.a17-makine", "Makine kodu okuma"],
    ],
    ornekler: [
      {
        ad: "MOV BX, 1234h",
        giris: "Baytlar: BBh 34h 12h",
        cikis: "CX = 1 (16 bit), DX = 3 (BX), AX = 1234h",
      },
      {
        ad: "MOV CL, 7",
        giris: "Baytlar: B1h 07h",
        cikis: "CX = 0 (8 bit), DX = 1 (CL), AX = 7",
      },
      {
        ad: "Başka komut",
        giris: "Bayt: F4h (HLT)",
        cikis: "CX = FFFFh",
      },
    ],
    adimlar: [
      {
        ad: "Komutu tanı",
        gorev:
          "Bu MOV’un ilk baytı 1011 w rrr biçimindedir. Üst dört bit 1011 değilse CX’e FFFFh yazıp bitir.",
        ipuclari: [
          "Üst dört biti almak için baytın kopyasını F0h ile AND’le.",
          "1011 0000b, B0h’tır.",
        ],
      },
      {
        ad: "Boyutu ayır",
        gorev: "w bitini (3 numaralı bit) CX’e 0 ya da 1 olarak koy.",
        ipuclari: ["Önce 3 bit sağa kaydır, sonra 1 ile AND’le."],
      },
      {
        ad: "Yazmaç numarasını ayır",
        gorev: "En alttaki üç biti DX’e koy.",
        ipuclari: [
          "Üç alt bitin maskesi 7’dir. DH’nin sıfır kalmasına dikkat et.",
        ],
      },
      {
        ad: "Sabiti oku",
        gorev:
          "w = 0 ise sonraki tek baytı, w = 1 ise sonraki sözcüğü AX’e al.",
        ipuclari: [
          "Komutun ikinci baytı kod+1 adresindedir.",
          "Tek bayt okurken AH’yi sıfırla.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov al, [kod]
        ; 1) üst dört bit 1011 mi?
        ; 2) CX = w
        ; 3) DX = yazmaç numarası
        ; 4) AX = sabit
        hlt
kod:    db 0BBh, 34h, 12h`),
    hatalar: [
      {
        hata: "Baytı doğrudan B0h ile karşılaştırmak",
        neden:
          "Yalnız MOV AL, sabit tanınır. Alttaki dört bit boyutu ve yazmacı taşır; karşılaştırmadan önce maskelenmelidir.",
      },
      {
        hata: "Sözcüğün baytlarını ters birleştirmek",
        neden:
          "8086 düşük baytı önce saklar. 34h 12h baytları 1234h demektir; MOV AX, [bellek] bunu kendisi doğru okur.",
      },
      {
        hata: "Yazmaç numarasını AX, BX, CX, DX sırası sanmak",
        neden:
          "Makine kodundaki sıra AX, CX, DX, BX, SP, BP, SI, DI’dir. 3 numara BX’tir.",
      },
    ],
    sinirlar: [
      "BFh, MOV DI, sabit’tir: yazmaç numarası 7 olur.",
      "Bu çözücü öteki MOV biçimlerini (8Bh, C7h gibi) tanımaz; onlara da FFFFh verir.",
    ],
    cozum: kod(`
        org 100h
        mov al, [kod]
        mov bl, al
        and bl, 0F0h
        cmp bl, 0B0h
        jne yabanci
        mov cl, al
        shr cl, 1
        shr cl, 1
        shr cl, 1
        and cx, 1           ; w biti
        mov dl, al
        and dx, 7           ; yazmaç numarası
        cmp cl, 0
        je bayt
        mov ax, [kod+1]
        jmp son
bayt:   mov al, [kod+1]
        mov ah, 0
        jmp son
yabanci:
        mov cx, 0FFFFh
son:    hlt
kod:    db 0BBh, 34h, 12h`),
    alternatif: {
      ad: "Aralık karşılaştırması ve TEST",
      kod: kod(`
        org 100h
        mov al, [kod]
        cmp al, 0B0h
        jb yabanci
        cmp al, 0BFh
        ja yabanci
        mov cx, 0
        mov dl, al
        and dx, 7
        test al, 8
        mov ax, [kod+1]     ; MOV bayrakları değiştirmez
        jz bayt
        inc cx
        jmp son
bayt:   mov ah, 0
        jmp son
yabanci:
        mov cx, 0FFFFh
son:    hlt
kod:    db 0BBh, 34h, 12h`),
      fark: "B0h–BFh aralığı aynı on altı baytı kapsar ve kaydırma gerekmez. Bir baytlık komutta da sözcük okuduğu için komuttan sonraki baytı boşuna okur; sonra AH silindiği için sonuç doğru kalır.",
    },
    oz: [
      "BBh baytını bitlerine ayırıp hangi komut olduğunu anlatabiliyorum.",
      "Neden önce maskeleyip sonra karşılaştırdığımı biliyorum.",
      "Tanınmayan baytta programın ne yaptığını gösterebiliyorum.",
    ],
    denetim: [
      { ad: "MOV BX, 1234h", yazmac: { CX: 1, DX: 3, AX: 0x1234 } },
      {
        ad: "MOV CL, 7",
        veri: { etiket: "kod", satir: "kod: db 0B1h, 7, 0F4h" },
        yazmac: { CX: 0, DX: 1, AX: 7 },
      },
      {
        ad: "MOV DI, 100h",
        veri: { etiket: "kod", satir: "kod: db 0BFh, 0, 1" },
        yazmac: { CX: 1, DX: 7, AX: 0x100 },
      },
      {
        ad: "HLT tanınmaz",
        veri: { etiket: "kod", satir: "kod: db 0F4h, 0, 0" },
        yazmac: { CX: 0xffff },
      },
      {
        ad: "C0h aralığın dışında",
        veri: { etiket: "kod", satir: "kod: db 0C0h, 0, 0" },
        yazmac: { CX: 0xffff },
      },
    ],
  },
  {
    id: "asm8086.uygulama.kesintisiz",
    ad: "Bölünmemesi gereken sayaç",
    sure: "30–40 dakika",
    senaryo:
      "Ana program ile bir kesme yordamı aynı 32 bitlik sayacı kullanıyor. Sayacın iki sözcüğü art arda artırılırken araya kesme girerse yarım değer okunur. Sayacı güvenle artıran bir yordam yaz; yordam, çağıranın kesme ayarını bulduğu gibi bıraksın.",
    hedefler: [
      "Araya girilmemesi gereken en kısa kod parçasını belirlemek",
      "CLI’den önce bayrakları saklayıp sonra geri yüklemek",
      "ADC ile eldeyi üst sözcüğe taşımak",
    ],
    dersler: [
      ["asm8086.a13-adc-sbb", "ADC ve SBB"],
      ["asm8086.a14-call-ret", "CALL ve RET"],
      ["asm8086.a19-bayrak", "Bayrak denetim komutları"],
    ],
    ornekler: [
      {
        ad: "Bir kez kesme açıkken, bir kez kapalıyken",
        giris: "Sayaç: 0000FFFFh; önce STI, sonra CLI ile iki çağrı",
        cikis:
          "DX:AX = 00010001h, BX = 0200h (IF açık kaldı), CX = 0 (IF kapalı kaldı)",
      },
    ],
    adimlar: [
      {
        ad: "Sayacı artır",
        gorev:
          "artir yordamında düşük sözcüğe 1, yüksek sözcüğe yalnız elde ekle.",
        ipuclari: [
          "INC, CF’yi değiştirmez. Elde gerekiyorsa ADD kullan.",
          "Üst sözcük için ADC …, 0 yeter.",
        ],
      },
      {
        ad: "Araya girilmesini engelle",
        gorev: "İki toplamadan önce kesmeleri kapat.",
        ipuclari: ["CLI, IF’yi 0 yapar."],
      },
      {
        ad: "Eski ayarı geri ver",
        gorev:
          "Çağıran kesmeleri açık bıraktıysa açık, kapattıysa kapalı kalsın.",
        ipuclari: [
          "Bayrakları CLI’den önce PUSHF ile sakla.",
          "Yordamın sonunda STI yazarsan, kapalı bırakmak isteyen çağıranın ayarını bozarsın.",
        ],
      },
      {
        ad: "İki durumu da dene",
        gorev:
          "Hazır ana program IF’yi her çağrıdan sonra saklıyor. BX ve CX değerlerini yorumla.",
        ipuclari: ["IF, bayrak sözcüğünün 9 numaralı bitidir: 0200h."],
      },
    ],
    baslangic: kod(`
        org 100h
        sti
        call artir
        pushf
        pop bx
        and bx, 200h        ; ilk çağrıdan sonra IF
        cli
        call artir
        pushf
        pop cx
        and cx, 200h        ; ikinci çağrıdan sonra IF
        mov ax, [sayac]
        mov dx, [sayac+2]
        hlt
artir:
        ; sayacı araya kesme girmeden artır
        ret
sayac:  dw 0FFFFh, 0`),
    hatalar: [
      {
        hata: "Yordamı CLI … STI ile sarmak",
        neden:
          "STI, kesmeleri her durumda açar. Kesmeleri bilerek kapatmış bir çağıran artık korunmaz.",
      },
      {
        hata: "Bayrakları CLI’den sonra saklamak",
        neden:
          "Saklanan IF zaten 0’dır. POPF kesmeleri kapalı bırakır ve program klavye, saat gibi kesmeleri alamaz.",
      },
      {
        hata: "Düşük sözcüğü INC ile artırmak",
        neden:
          "INC, CF’yi değiştirmez. FFFFh’den 0’a dönünce ADC eldeyi göremez ve sayaç 65536 eksik kalır.",
      },
    ],
    sinirlar: [
      "PUSHF ile POPF arasındaki her yol POPF’ye uğramalıdır; yoksa RET yanlış adrese döner.",
      "CLI, NMI’yi durdurmaz. Kesmelerin kapalı kaldığı süre kısa tutulmalıdır.",
    ],
    cozum: kod(`
        org 100h
        sti
        call artir
        pushf
        pop bx
        and bx, 200h        ; ilk çağrıdan sonra IF
        cli
        call artir
        pushf
        pop cx
        and cx, 200h        ; ikinci çağrıdan sonra IF
        mov ax, [sayac]
        mov dx, [sayac+2]
        hlt
artir:
        pushf               ; çağıranın IF değeri
        cli
        add word [sayac], 1
        adc word [sayac+2], 0
        popf                ; IF eski hâline döner
        ret
sayac:  dw 0FFFFh, 0`),
    alternatif: {
      ad: "Sıfıra dönünce üst sözcüğü artırmak",
      kod: kod(`
        org 100h
        sti
        call artir
        pushf
        pop bx
        and bx, 200h
        cli
        call artir
        pushf
        pop cx
        and cx, 200h
        mov ax, [sayac]
        mov dx, [sayac+2]
        hlt
artir:
        pushf
        cli
        inc word [sayac]
        jnz tamam           ; sıfıra dönmediyse elde yok
        inc word [sayac+2]
tamam:  popf
        ret
sayac:  dw 0FFFFh, 0`),
      fark: "INC, CF’yi değil ZF’yi değiştirir; sayı 0’a döndüyse elde oluşmuştur. Yalnız 1 eklerken geçerlidir. Başka bir sayı eklemek için ADD ve ADC gerekir.",
    },
    oz: [
      "Araya kesme girerse hangi yanlış değerin okunabileceğini söyleyebiliyorum.",
      "Neden STI yerine POPF kullandığımı açıklayabiliyorum.",
      "Kesmelerin hangi satırlar arasında kapalı kaldığını gösterebiliyorum.",
    ],
    denetim: [
      {
        ad: "Elde üst sözcüğe geçiyor, IF korunuyor",
        yazmac: { AX: 1, DX: 1, BX: 0x200, CX: 0 },
      },
      {
        ad: "Elde oluşmayan değer",
        veri: { etiket: "sayac", satir: "sayac: dw 41, 7" },
        yazmac: { AX: 43, DX: 7, BX: 0x200, CX: 0 },
      },
    ],
  },
];
