/** Assembly uygulamalı çalışmaları, altıncı bölüm (0.9.4): özyineleme, ortak bölen ve metin tarama. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_6: Uygulama[] = [
  {
    id: "asm8086.uygulama.kelime-sayma",
    ad: "Tabeladaki kelimeleri sayma",
    sure: "25–35 dakika",
    senaryo:
      "Kayan yazılı tabelaya gelen metnin kaç kelime olduğunu bulacaksın. Metin 0 baytıyla bitiyor; başında, sonunda ve kelimelerin arasında birden çok boşluk olabilir.",
    hedefler: [
      "Sonu 0 ile işaretli metni bayt bayt okumak",
      "Boşlukları değil, kelime başlangıçlarını saymak",
      "Bir önceki karakteri yazmaçta tutmak",
    ],
    dersler: [
      ["asm8086.a08-cmp-test", "CMP ve TEST"],
      ["asm8086.a09-dongu-kaliplari", "Döngü kalıpları"],
      ["asm8086.a15-movs-lods-stos", "MOVS, LODS ve STOS"],
    ],
    ornekler: [
      {
        ad: "Fazla boşluklar",
        giris: "Metin: “ acil  cikis kapisi ”",
        cikis: "CX = 3",
      },
      { ad: "Boş metin", giris: "Metin: yalnız 0 baytı", cikis: "CX = 0" },
    ],
    adimlar: [
      {
        ad: "Metni dolaş",
        gorev: "LODSB ile bayt oku ve 0 gelince dur.",
        ipuclari: [
          "SI’ye metnin adresini koy, yönü CLD ile ileri yap.",
          "0’ı kontrol etmeden sayma işlemi yapma.",
        ],
      },
      {
        ad: "Kelime başlangıcını tanı",
        gorev:
          "Bir karakter ne zaman yeni bir kelimenin ilk harfidir? Koşulu sözle yaz.",
        ipuclari: ["Kendisi boşluk değildir, ama bir önceki boşluktur."],
      },
      {
        ad: "Öncekini sakla",
        gorev: "BL’de bir önceki karakteri tut ve her turun sonunda yenile.",
        ipuclari: [
          "Metnin başından önce boşluk varmış gibi davran: BL’yi ' ' ile başlat.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        cld
        mov si, metin
        mov cx, 0
        ; BL = bir önceki karakter
        ; 0 gelene kadar oku, kelime başlangıcında CX'i artır
        hlt
metin:  db ' acil  cikis kapisi ', 0`),
    hatalar: [
      {
        hata: "Boşlukları sayıp 1 eklemek",
        neden:
          "Yalnız kelimeler tek boşlukla ayrılmışsa doğrudur. Örnekte beş boşluk var; sonuç 6 çıkar.",
      },
      {
        hata: "BL’yi 0 ile başlatmak",
        neden:
          "Metin harfle başlıyorsa ilk kelimenin önünde boşluk görünmez ve o kelime sayılmaz.",
      },
      {
        hata: "BL’yi yalnız harflerde yenilemek",
        neden:
          "Boşluk hiç kaydedilmez; ilk kelimeden sonrakiler başlangıç sayılmaz.",
      },
    ],
    sinirlar: [
      "Yalnız boşluktan oluşan metinde sonuç 0’dır.",
      "Tek harf de bir kelimedir.",
      "Sekme ve satır sonu karakterleri boşluk sayılmaz; gerekiyorsa ayrıca karşılaştır.",
    ],
    cozum: kod(`
        org 100h
        cld
        mov si, metin
        mov cx, 0
        mov bl, ' '
oku:    lodsb
        cmp al, 0
        je son
        cmp al, ' '
        je gec
        cmp bl, ' '
        jne gec
        inc cx
gec:    mov bl, al
        jmp oku
son:    hlt
metin:  db ' acil  cikis kapisi ', 0`),
    alternatif: {
      ad: "Önce boşlukları, sonra kelimeyi atlamak",
      kod: kod(`
        org 100h
        cld
        mov si, metin
        mov cx, 0
bosluk: lodsb
        cmp al, ' '
        je bosluk
        cmp al, 0
        je son
        inc cx
kelime: lodsb
        cmp al, 0
        je son
        cmp al, ' '
        jne kelime
        jmp bosluk
son:    hlt
metin:  db ' acil  cikis kapisi ', 0`),
      fark: "Önceki karakteri saklamak gerekmez: programın hangi döngüde olduğu, kelimenin içinde olup olmadığını söyler. İki döngü de 0’ı ayrı ayrı denetlemek zorundadır.",
    },
    oz: [
      "“ab c” metnini elle izleyip BL ve CX değerlerini yazabiliyorum.",
      "Baştaki boşluğun sonucu neden değiştirmediğini açıklayabiliyorum.",
      "Kelime yerine harf saymak için hangi satırların değişeceğini biliyorum.",
    ],
    denetim: [
      { ad: "Örnek metin", yazmac: { cx: 3 } },
      {
        ad: "Harfle başlayan metin",
        veri: { etiket: "metin", satir: "metin:  db 'su ve buz', 0" },
        yazmac: { cx: 3 },
      },
      {
        ad: "Yalnız boşluk",
        veri: { etiket: "metin", satir: "metin:  db '   ', 0" },
        yazmac: { cx: 0 },
      },
      {
        ad: "Boş metin",
        veri: { etiket: "metin", satir: "metin:  db 0" },
        yazmac: { cx: 0 },
      },
      {
        ad: "Tek harf",
        veri: { etiket: "metin", satir: "metin:  db 'a', 0" },
        yazmac: { cx: 1 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.karo",
    ad: "Zemine en büyük kare karo",
    sure: "30–40 dakika",
    senaryo:
      "Dikdörtgen bir zemin, hiç kesilmeden aynı boyda kare karolarla kaplanacak. En büyük karonun kenarı ne olur ve kaç karo gerekir? Kenarın iki uzunluğu da tam bölmesi gerekir.",
    hedefler: [
      "Ortak bölenlerin en büyüğünü bölmeyle bulmak",
      "DIV’den önce DX’i hazırlamak",
      "Bölümü ve kalanı doğru yazmaçtan almak",
    ],
    dersler: [
      ["asm8086.a09-dongu-kaliplari", "Döngü kalıpları"],
      ["asm8086.a13-carpma", "MUL ve IMUL"],
      ["asm8086.a13-bolme", "DIV, IDIV, CBW ve CWD"],
    ],
    ornekler: [
      {
        ad: "48 × 18",
        giris: "en = 48, boy = 18",
        cikis: "CX = 6 (karo kenarı), AX = 24 (karo sayısı)",
      },
      {
        ad: "Ortak bölen yok",
        giris: "en = 35, boy = 12",
        cikis: "CX = 1, AX = 420",
      },
    ],
    adimlar: [
      {
        ad: "Kuralı elle dene",
        gorev:
          "48’i 18’e böl, sonra bölen ile kalanı al ve yinele: (48, 18) → (18, 12) → (12, 6) → (6, 0). Son sıfır olmayan sayı yanıttır.",
        ipuclari: [
          "İki sayıyı da bölen her sayı, bölmeden kalan sayıyı da böler. Bu yüzden yanıt değişmez.",
        ],
      },
      {
        ad: "Döngüyü kur",
        gorev: "AX ve BX’te iki uzunluğu tut. BX 0 olunca yanıt AX’tedir.",
        ipuclari: [
          "Her bölmeden önce DX’i sıfırla.",
          "Yeni AX eski BX, yeni BX kalan (DX) olur; sıraya dikkat et.",
        ],
      },
      {
        ad: "Karo sayısını bul",
        gorev:
          "Kenarı CX’e al. en / CX ile boy / CX’i hesaplayıp çarp ve AX’te bırak.",
        ipuclari: ["İlk bölümü BX’te sakla, ikinciyi hesaplayınca MUL BX yap."],
      },
    ],
    baslangic: kod(`
        org 100h
        mov ax, [en]
        mov bx, [boy]
        ; 1) BX sıfır olana kadar: AX'i BX'e böl, bölen ile kalanı al
        ; 2) CX = karo kenarı
        ; 3) AX = karo sayısı
        hlt
en:     dw 48
boy:    dw 18`),
    hatalar: [
      {
        hata: "DX’i sıfırlamadan DIV yapmak",
        neden:
          "16 bitlik bölme DX:AX’i böler. DX’te önceki turun kalanı durur; sonuç yanlış olur ya da bölüm sığmayıp bölme hatası oluşur.",
      },
      {
        hata: "Kalanı AH’de aramak",
        neden:
          "Kalan yalnız 8 bitlik bölmede AH’dedir. DIV BX kalanı DX’e yazar.",
      },
      {
        hata: "Alanı kenara bölmek",
        neden:
          "Karo sayısı alan / kenar değil, alan / (kenar × kenar)’dır. İki yöndeki karo sayısını çarpmak hem doğru hem taşma açısından daha güvenlidir.",
      },
    ],
    sinirlar: [
      "En, boydan küçük olabilir; ilk bölme iki sayının yerini kendiliğinden değiştirir.",
      "Uzunluklar eşitse tek karo yeter.",
      "Uzunluklar en az 1 olmalıdır. Karo sayısı 65535’i aşarsa üst bölümü DX’te kalır.",
    ],
    cozum: kod(`
        org 100h
        mov ax, [en]
        mov bx, [boy]
tekrar: cmp bx, 0
        je bulundu
        mov dx, 0
        div bx
        mov ax, bx
        mov bx, dx
        jmp tekrar
bulundu:
        mov cx, ax
        mov ax, [en]
        mov dx, 0
        div cx
        mov bx, ax
        mov ax, [boy]
        mov dx, 0
        div cx
        mul bx
        hlt
en:     dw 48
boy:    dw 18`),
    alternatif: {
      ad: "Yalnız çıkarmayla bulmak",
      kod: kod(`
        org 100h
        mov ax, [en]
        mov bx, [boy]
tekrar: cmp ax, bx
        je bulundu
        jb kucuk
        sub ax, bx
        jmp tekrar
kucuk:  sub bx, ax
        jmp tekrar
bulundu:
        mov cx, ax
        mov ax, [en]
        mov dx, 0
        div cx
        push ax
        mov ax, [boy]
        mov dx, 0
        div cx
        pop bx
        mul bx
        hlt
en:     dw 48
boy:    dw 18`),
      fark: "Bölme yavaş bir komuttur; çıkarma tek tek daha kısadır. Ama sayılar arasındaki fark büyükse (1000 ve 1 gibi) yüzlerce çıkarma gerekir, bölmeli yol ise birkaç turda biter.",
    },
    oz: [
      "35 ve 12 için AX, BX ve DX’i tur tur yazabiliyorum.",
      "Döngü bitince yanıtın neden BX’te değil AX’te olduğunu biliyorum.",
      "En ile boy yer değiştirse sonucun değişmediğini denedim.",
    ],
    denetim: [
      { ad: "48 × 18", yazmac: { cx: 6, ax: 24 } },
      {
        ad: "En 35 olunca (35 × 18)",
        veri: { etiket: "en", satir: "en:     dw 35" },
        yazmac: { cx: 1, ax: 630 },
      },
      {
        ad: "Kare zemin (18 × 18)",
        veri: { etiket: "en", satir: "en:     dw 18" },
        yazmac: { cx: 18, ax: 1 },
      },
      {
        ad: "Boy daha uzun (48 × 72)",
        veri: { etiket: "boy", satir: "boy:    dw 72" },
        yazmac: { cx: 24, ax: 6 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.siralanis",
    ad: "Kaç farklı sıraya dizilir?",
    sure: "35–45 dakika",
    senaryo:
      "Beş kitap rafa 5 × 4 × 3 × 2 × 1 = 120 farklı sırada dizilebilir. Bu çarpımı (faktöriyel) kendini çağıran bir yordamla hesapla. Sayı yordama yığından verilsin, yordam yığını bulduğu gibi bıraksın.",
    hedefler: [
      "Parametreyi yığından BP ile okumak",
      "Her çağrının kendi değerini korumasını sağlamak",
      "Dönüşte yığını tam dengelemek",
    ],
    dersler: [
      ["asm8086.a13-carpma", "MUL ve IMUL"],
      ["asm8086.a14-parametre", "Parametre, yerel değişken ve yazmaç koruma"],
      ["asm8086.a14-ozyineleme", "Özyineleme"],
    ],
    ornekler: [
      { ad: "Beş kitap", giris: "n = 5", cikis: "AX = 120, sonuc = 120" },
      { ad: "Hiç kitap yok", giris: "n = 0", cikis: "AX = 1, sonuc = 1" },
    ],
    adimlar: [
      {
        ad: "Yığını çiz",
        gorev:
          "PUSH AX, CALL, PUSH BP ve MOV BP, SP sonrasında yığında ne var? Parametre BP’den kaç bayt ileride?",
        ipuclari: ["[BP] eski BP, [BP+2] dönüş adresi, [BP+4] parametredir."],
      },
      {
        ad: "Bitiş koşulunu yaz",
        gorev: "n 0 ya da 1 ise AX = 1 ile dön.",
        ipuclari: ["İşaretsiz karşılaştırmada JBE ikisini birden yakalar."],
      },
      {
        ad: "Küçük işi çağır",
        gorev:
          "n − 1’i yığına koyup yordamı yeniden çağır, dönen AX’i n ile çarp.",
        ipuclari: [
          "n’yi çağrıdan sonra yeniden [BP+4]’ten oku; yazmaçlar içerideki çağrılarda değişmiştir.",
        ],
      },
      {
        ad: "Yığını denetle",
        gorev: "Program bitince SP, başladığı FFFEh değerinde olmalı.",
        ipuclari: ["RET 2 hem döner hem bir sözcüklük parametreyi atar."],
      },
    ],
    baslangic: kod(`
        org 100h
        mov ax, [n]
        push ax
        call carp
        mov [sonuc], ax
        hlt
carp:   push bp
        mov bp, sp
        ; parametre [bp+4]
        ; n <= 1 ise AX = 1
        ; değilse n - 1 için yeniden çağır, sonra n ile çarp
        pop bp
        ret 2
n:      dw 5
sonuc:  dw 0`),
    hatalar: [
      {
        hata: "n’yi çağrı boyunca CX’te tutmak",
        neden:
          "İçerideki çağrı da CX’i kullanır ve üzerine yazar. Her düzeyin değeri kendi yığın çerçevesinde durmalıdır.",
      },
      {
        hata: "Parametreyi [BP+2]’den okumak",
        neden:
          "Orada dönüş adresi durur. Program adresi sayı sanıp çok derin çağrılara girer.",
      },
      {
        hata: "RET 2 yerine RET yazmak",
        neden:
          "Her düzey yığında bir sözcük bırakır. Sonuç doğru görünse bile SP geri gelmez; yordam döngüde çağrılırsa yığın taşar.",
      },
    ],
    sinirlar: [
      "0 kitap da tek biçimde (boş raf) dizilir: sonuç 1.",
      "8! = 40320, 16 bite sığan son değerdir. 9 için DX’teki üst bölüm atılır ve sonuç yanlış olur.",
    ],
    cozum: kod(`
        org 100h
        mov ax, [n]
        push ax
        call carp
        mov [sonuc], ax
        hlt
carp:   push bp
        mov bp, sp
        mov ax, [bp+4]
        cmp ax, 1
        jbe taban
        dec ax
        push ax
        call carp
        mov bx, [bp+4]
        mul bx
        jmp cik
taban:  mov ax, 1
cik:    pop bp
        ret 2
n:      dw 5
sonuc:  dw 0`),
    alternatif: {
      ad: "Aynı yordamı döngüyle yazmak",
      kod: kod(`
        org 100h
        mov ax, [n]
        push ax
        call carp
        mov [sonuc], ax
        hlt
carp:   push bp
        mov bp, sp
        mov cx, [bp+4]
        mov ax, 1
        jcxz cik
tur:    mul cx
        loop tur
cik:    pop bp
        ret 2
n:      dw 5
sonuc:  dw 0`),
      fark: "Yığında tek çerçeve kullanılır ve komut sayısı azdır; gerçek işte bunu seç. Özyinelemeli sürüm, ağaç gibi kendini yineleyen yapılarda gerekecek düzeni öğretir.",
    },
    oz: [
      "n = 3 için yığının en dolu hâlini çizebiliyorum.",
      "MOV BX, [BP+4] satırının neden çağrıdan sonra olduğunu açıklayabiliyorum.",
      "SP’nin sonunda FFFEh olduğunu gördüm.",
    ],
    denetim: [
      {
        ad: "n = 5",
        yazmac: { ax: 120, sp: 0xfffe },
        bellek: { etiket: "sonuc", degerler: [120, 0] },
      },
      {
        ad: "n = 0",
        veri: { etiket: "n", satir: "n:      dw 0" },
        yazmac: { ax: 1, sp: 0xfffe },
      },
      {
        ad: "n = 8",
        veri: { etiket: "n", satir: "n:      dw 8" },
        yazmac: { ax: 40320, sp: 0xfffe },
      },
    ],
  },
];
