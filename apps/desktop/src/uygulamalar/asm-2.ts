/** Assembly 8086 uygulamalı çalışmaları, ikinci bölüm (0.9.4). Çözümler 8086 eğitim modelinde yürütülür. */
import { kod, type Uygulama } from "./tip.ts";

const HLT = {
  hata: "HLT yazmadan veriyi kodun sonuna koymak",
  neden:
    "Program durmazsa işlemci veri baytlarını komut sanıp çalıştırmayı dener.",
};

export const ASM_2: Uygulama[] = [
  {
    id: "asm8086.uygulama.tek-cift",
    ad: "Tek ve çift sayıları ayırma",
    sure: "20–30 dakika",
    senaryo:
      "Bir paketleme hattında kutular numaralı. Tek numaralılar sol banda, çift numaralılar sağ banda gidecek. Listedeki kutulardan kaçının tek olduğunu bulup sayıyı 80h numaralı sanal porta göndereceksin.",
    hedefler: [
      "Sayının en düşük bitini TEST ile sınamak",
      "Koşula göre sayaç artırmak",
      "Listeyi SI ile gezmek",
    ],
    dersler: [
      ["asm8086.a08-cmp-test", "CMP ve TEST"],
      ["asm8086.a08-atlamalar", "Koşullu atlamalar"],
      ["asm8086.a09-loop", "LOOP"],
      ["asm8086.a10-bellek-duzeni", "Bellekte bayt ve sözcük"],
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
      ["asm8086.a16-port", "IN, OUT ve portlar"],
    ],
    ornekler: [
      {
        ad: "Altı kutu",
        giris: "3, 8, 11, 20, 7, 4",
        cikis: "Porta giden: 03h",
      },
    ],
    adimlar: [
      {
        ad: "Tek bir sayıyı sına",
        gorev: "İlk kutunun numarasını AL’ye al ve tek mi diye bak.",
        ipuclari: [
          "Tek sayıların en sağdaki biti 1’dir.",
          "TEST al, 1 sayıyı değiştirmez; bit 0 ise ZF = 1 olur.",
        ],
      },
      {
        ad: "Listeyi gez",
        gorev: "Altı kutunun hepsine bak, tek olanları BL’de say.",
        ipuclari: ["Çift çıkınca INC satırını JZ ile atla."],
      },
      {
        ad: "Sonucu gönder",
        gorev: "Sayacı 80h portuna yaz ve dur.",
        ipuclari: [
          "OUT yalnız AL’yi (ya da AX’i) gönderir. Önce BL’yi AL’ye kopyala.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; 1) SI = listenin adresi, CX = 6, BL = 0
        ; 2) Tek olanları say
        ; 3) Sayacı 80h portuna gönder
        hlt
kutular: db 3, 8, 11, 20, 7, 4`),
    hatalar: [
      {
        hata: "TEST yerine AND kullanıp sayıyı yeniden okumak",
        neden:
          "AND sonucu AL’ye yazar; sayının kendisi kaybolur. Yalnız sınamak için TEST yeterlidir.",
      },
      {
        hata: "JZ ile JNZ’yi karıştırmak",
        neden: "Program hatasız çalışır ama çift kutuları sayar.",
      },
      HLT,
    ],
    sinirlar: ["Listede hiç tek sayı olmayabilir.", "0 çift sayıdır."],
    cozum: kod(`
        org 100h
        mov si, kutular
        mov cx, 6
        mov bl, 0           ; tek sayacı
tur:    mov al, [si]
        test al, 1          ; en düşük bit
        jz cift
        inc bl
cift:   inc si
        loop tur
        mov al, bl
        out 80h, al
        hlt
kutular: db 3, 8, 11, 20, 7, 4`),
    alternatif: {
      ad: "Atlamadan saymak",
      kod: kod(`
        org 100h
        mov si, kutular
        mov cx, 6
        mov bl, 0
tur:    mov al, [si]
        shr al, 1           ; en düşük bit CF'ye çıkar
        adc bl, 0           ; CF 1 ise sayaç artar
        inc si
        loop tur
        mov al, bl
        out 80h, al
        hlt
kutular: db 3, 8, 11, 20, 7, 4`),
      fark: "SHR en düşük biti CF’ye taşır, ADC onu sayaca ekler; koşullu atlama gerekmez. Ne yaptığı ilk bakışta anlaşılmadığı için yorum ister.",
    },
    oz: [
      "TEST ile AND arasındaki farkı söyleyebiliyorum.",
      "Çift sayıları saymak için tek bir komutu değiştirebilirim.",
      "4’e bölünen sayıları hangi maskeyle bulacağımı biliyorum.",
    ],
    denetim: [
      { ad: "Örnek liste", port: { no: 0x80, degerler: [3] } },
      {
        ad: "Hiç tek sayı yok",
        veri: { etiket: "kutular", satir: "kutular: db 0, 2, 4, 254, 8, 10" },
        port: { no: 0x80, degerler: [0] },
      },
      {
        ad: "Hepsi tek",
        veri: { etiket: "kutular", satir: "kutular: db 1, 3, 5, 255, 7, 9" },
        port: { no: 0x80, degerler: [6] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.toplam",
    ad: "Satış toplamı: taşan toplama",
    sure: "25–35 dakika",
    senaryo:
      "Bir otomat gün boyu beş kez para toplamış; tutarlar bayt olarak duruyor. Toplam 255’i aşabildiği için sonuç AX’te 16 bit olarak tutulmalı. Toplamı AX’te bırakacaksın.",
    hedefler: [
      "8 bitlik değerleri 16 bitlik toplama eklemek",
      "Eldeyi üst bayta taşımak",
      "Sonucu doğru yazmaçta bırakmak",
    ],
    dersler: [
      ["asm8086.a04-bayraklar", "Durum bayrakları"],
      ["asm8086.a04-add", "ADD"],
      ["asm8086.a13-adc-sbb", "ADC ve SBB"],
      ["asm8086.a11-dizi-erisimi", "Diziler ve indis"],
    ],
    ornekler: [
      {
        ad: "Beş tutar",
        giris: "100, 90, 80, 25, 50",
        cikis: "AX = 345 (0159h)",
      },
    ],
    adimlar: [
      {
        ad: "Toplamı hazırla",
        gorev: "AX’i sıfırla, SI’yi listenin başına getir.",
        ipuclari: ["XOR ax, ax AX’i sıfırlar."],
      },
      {
        ad: "Bir tutarı ekle",
        gorev: "Baytı AL’ye ekle; taşma olursa AH’yi bir artır.",
        ipuclari: [
          "ADD al, [si] sonrasında elde CF’dedir.",
          "ADC ah, 0 yalnız CF’yi ekler.",
        ],
      },
      {
        ad: "Beş tutarı topla",
        gorev: "İşlemi CX ile yinele ve AX’e dokunmadan dur.",
        ipuclari: [
          "INC, CF’yi değiştirmez; yine de ADC’yi ADD’den hemen sonra yazmak daha okunaklıdır.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; AX = tutarların toplamı
        hlt
tutar:  db 100, 90, 80, 25, 50`),
    hatalar: [
      {
        hata: "Yalnız AL’ye eklemek",
        neden: "Toplam 255’i aşınca başa döner; 345 yerine 89 kalır.",
      },
      {
        hata: "ADD ax, [si] yazmak",
        neden:
          "Bellekten iki bayt okunur; yan yana iki tutar tek sayı sanılır.",
      },
      {
        hata: "AH’yi sıfırlamadan başlamak",
        neden: "Üst baytta önceki işten kalan değer sonuca karışır.",
      },
    ],
    sinirlar: ["Beş tutarın her biri 255 olabilir; toplam 1275’tir."],
    cozum: kod(`
        org 100h
        xor ax, ax
        mov si, tutar
        mov cx, 5
tur:    add al, [si]
        adc ah, 0           ; elde üst bayta
        inc si
        loop tur
        hlt
tutar:  db 100, 90, 80, 25, 50`),
    alternatif: {
      ad: "Tutarı önce 16 bite genişletmek",
      kod: kod(`
        org 100h
        xor ax, ax
        xor bx, bx          ; BH hep 0 kalır
        mov si, tutar
        mov cx, 5
tur:    mov bl, [si]
        add ax, bx
        inc si
        loop tur
        hlt
tutar:  db 100, 90, 80, 25, 50`),
      fark: "BX’in üst yarısı 0 olduğu için BL’deki tutar 16 bitlik bir sayı gibi eklenir. Fazladan bir yazmaç ister ama elde ile uğraşılmaz.",
    },
    oz: [
      "345’in neden AL’ye sığmadığını gösterebiliyorum.",
      "ADC ah, 0 satırının ne eklediğini açıklayabiliyorum.",
      "Tutarlar 16 bit olsaydı döngüde neyin değişeceğini biliyorum.",
    ],
    denetim: [
      { ad: "Örnek tutarlar", yazmac: { AX: 345 } },
      {
        ad: "En büyük tutarlar",
        veri: { etiket: "tutar", satir: "tutar:  db 255, 255, 255, 255, 255" },
        yazmac: { AX: 1275 },
      },
      {
        ad: "Taşmayan toplam",
        veri: { etiket: "tutar", satir: "tutar:  db 1, 2, 3, 0, 4" },
        yazmac: { AX: 10 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.isaret",
    ad: "Sıfırın altındaki geceler",
    sure: "25–35 dakika",
    senaryo:
      "Bir bağ evi her gece sıcaklığı işaretli bayt olarak kaydediyor. Don tehlikesi için kaç gecenin sıfırın altında, kaçının sıfırın üstünde geçtiğini bulacaksın. Tam sıfır iki gruba da girmez.",
    hedefler: [
      "İşaretli sayıyı doğru atlama komutuyla sınamak",
      "Üç durumu (eksi, sıfır, artı) ayırmak",
      "İki sayacı ayrı yazmaçta tutmak",
    ],
    dersler: [
      ["asm8086.a01-isaretli-isaretsiz", "İşaretli ve işaretsiz sayılar"],
      ["asm8086.a08-atlamalar", "Koşullu atlamalar"],
      ["asm8086.a08-karar-kaliplari", "Karar kalıpları"],
      ["asm8086.a10-bellek-duzeni", "Bellekte bayt ve sözcük"],
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
      ["asm8086.a12-mantik", "AND, OR, XOR ve NOT"],
    ],
    ornekler: [
      {
        ad: "Yedi gece",
        giris: "−3, 5, 0, −8, 12, 1, −1",
        cikis: "BL = 3 (eksi), BH = 3 (artı)",
      },
    ],
    adimlar: [
      {
        ad: "Sıfırla karşılaştır",
        gorev: "Geceyi AL’ye oku ve 0 ile karşılaştır.",
        ipuclari: ["CMP al, 0 yeterlidir."],
      },
      {
        ad: "Üç yola ayır",
        gorev:
          "Eksi ise BL’yi, artı ise BH’yi artır, sıfırsa ikisine de dokunma.",
        ipuclari: [
          "Önce eşitliği ele al: JE.",
          "İşaretli karşılaştırmada JL ve JG kullanılır; JB ve JA işaretsiz sayılar içindir.",
        ],
      },
      {
        ad: "Yedi geceyi gez",
        gorev: "Her yol döngünün sonunda aynı yerde buluşsun.",
        ipuclari: ["Eksi yolunun sonuna JMP koymazsan artı sayacı da artar."],
      },
    ],
    baslangic: kod(`
        org 100h
        xor bx, bx          ; BL = eksi, BH = artı
        ; Yedi geceyi sına
        hlt
gece:   db -3, 5, 0, -8, 12, 1, -1`),
    hatalar: [
      {
        hata: "JL yerine JB kullanmak",
        neden:
          "−3 bellekte FDh’dir. İşaretsiz okununca 253 olur ve hiçbir gece 0’dan küçük çıkmaz.",
      },
      {
        hata: "Eksi yolundan sonra atlamamak",
        neden: "Kod aşağı doğru sürer; aynı gece hem eksi hem artı sayılır.",
      },
      {
        hata: "Sıfırı artı saymak",
        neden:
          "JGE eşitliği de kapsar. Yalnız sıfırdan büyükler için JG gerekir.",
      },
    ],
    sinirlar: ["En düşük işaretli bayt −128’dir ve eksi sayılmalıdır."],
    cozum: kod(`
        org 100h
        xor bx, bx          ; BL = eksi, BH = artı
        mov si, gece
        mov cx, 7
tur:    mov al, [si]
        cmp al, 0
        je sonraki
        jl eksi
        inc bh
        jmp sonraki
eksi:   inc bl
sonraki: inc si
        loop tur
        hlt
gece:   db -3, 5, 0, -8, 12, 1, -1`),
    alternatif: {
      ad: "İşaret bitine bakmak",
      kod: kod(`
        org 100h
        xor bx, bx
        mov si, gece
        mov cx, 7
tur:    mov al, [si]
        inc si
        or al, al           ; değeri değiştirmez, bayrakları kurar
        jz son
        js eksi             ; en üst bit 1 ise eksi
        inc bh
        jmp son
eksi:   inc bl
son:    loop tur
        hlt
gece:   db -3, 5, 0, -8, 12, 1, -1`),
      fark: "0 ile karşılaştırmada JS ve JL aynı kararı verir. Başka bir sayıyla karşılaştırırken taşma olabileceği için JL kullanılmalıdır.",
    },
    oz: [
      "−3’ün bellekte neden FDh olduğunu açıklayabiliyorum.",
      "JL ile JB’nin baktığı bayrakları söyleyebiliyorum.",
      "Sınırı 0 yerine −5 yapmak için neyi değiştireceğimi biliyorum.",
    ],
    denetim: [
      { ad: "Örnek geceler", yazmac: { BL: 3, BH: 3 } },
      {
        ad: "Uç değerler",
        veri: {
          etiket: "gece",
          satir: "gece:   db -128, 127, 0, 0, -1, 1, -2",
        },
        yazmac: { BL: 3, BH: 2 },
      },
      {
        ad: "Hep sıfır",
        veri: { etiket: "gece", satir: "gece:   db 0, 0, 0, 0, 0, 0, 0" },
        yazmac: { BL: 0, BH: 0 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.kopya",
    ad: "Bellek bloğunu yedekleme",
    sure: "20–30 dakika",
    senaryo:
      "Bir ölçüm cihazı, yeni ölçüme başlamadan önce eski sekiz baytı yedek alana kopyalıyor. Kaynak bozulmadan durmalı, yedek onun aynısı olmalı.",
    hedefler: [
      "SI ve DI’yi kaynak ve hedef olarak kullanmak",
      "Bellekten belleğe tek MOV ile gidilemediğini görmek",
      "Dizi komutlarıyla aynı işi kısaltmak",
    ],
    dersler: [
      ["asm8086.a15-movs-lods-stos", "MOVS, LODS ve STOS"],
      ["asm8086.a15-yon-ve-rep", "Yön bayrağı ve REP"],
      ["asm8086.a11-bellek-mov", "Bellek ve MOV"],
    ],
    ornekler: [
      {
        ad: "Sekiz bayt",
        giris: "olcum: 11h, 22h, … 88h",
        cikis: "yedek: aynı sekiz bayt",
      },
    ],
    adimlar: [
      {
        ad: "Adresleri kur",
        gorev: "SI kaynağı, DI hedefi göstersin.",
        ipuclari: [
          "Etiketi köşeli parantez olmadan yazarsan adresini alırsın.",
        ],
      },
      {
        ad: "Bir baytı taşı",
        gorev: "Baytı önce AL’ye, sonra hedefe yaz.",
        ipuclari: ["MOV [di], [si] geçersizdir; iki bellek işleneni olamaz."],
      },
      {
        ad: "Bloğu taşı",
        gorev: "Sekiz baytı döngüyle ya da REP MOVSB ile taşı.",
        ipuclari: [
          "MOVSB baytı DS:SI’den ES:DI’ye taşır ve iki adresi de ilerletir.",
          "Önce CLD yaz; yoksa adresler geriye gidebilir.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; olcum alanındaki 8 baytı yedek alanına kopyala
        hlt
olcum:  db 11h, 22h, 33h, 44h, 55h, 66h, 77h, 88h
yedek:  db 0, 0, 0, 0, 0, 0, 0, 0`),
    hatalar: [
      {
        hata: "Yalnız SI’yi ilerletmek",
        neden: "Bütün baytlar yedek alanın ilk yerine üst üste yazılır.",
      },
      {
        hata: "CX’e 7 yazmak",
        neden: "Son indis 7’dir ama bayt sayısı 8’dir; son ölçüm yedeklenmez.",
      },
      {
        hata: "CLD’yi atlamak",
        neden:
          "Yön bayrağı 1 kalmışsa kopya geriye doğru gider ve başka veriyi bozar.",
      },
    ],
    sinirlar: ["Kaynak bloğun değişmemesi gerekir."],
    cozum: kod(`
        org 100h
        mov si, olcum
        mov di, yedek
        mov cx, 8
tur:    mov al, [si]
        mov [di], al
        inc si
        inc di
        loop tur
        hlt
olcum:  db 11h, 22h, 33h, 44h, 55h, 66h, 77h, 88h
yedek:  db 0, 0, 0, 0, 0, 0, 0, 0`),
    alternatif: {
      ad: "REP MOVSB",
      kod: kod(`
        org 100h
        push ds
        pop es              ; hedef de aynı segmentte
        cld
        mov si, olcum
        mov di, yedek
        mov cx, 8
        rep movsb
        hlt
olcum:  db 11h, 22h, 33h, 44h, 55h, 66h, 77h, 88h
yedek:  db 0, 0, 0, 0, 0, 0, 0, 0`),
      fark: "Tek komut bütün bloğu taşır. Karşılığında ES’nin doğru segmenti göstermesi ve yön bayrağının temizlenmesi gerekir.",
    },
    oz: [
      "Neden AL’yi aracı yaptığımı söyleyebiliyorum.",
      "MOVSB’nin hangi yazmaçları değiştirdiğini biliyorum.",
      "Bloğu ters sırada kopyalamak için neyi değiştireceğimi biliyorum.",
    ],
    denetim: [
      {
        ad: "Yedek kaynağın aynısı",
        bellek: {
          etiket: "yedek",
          degerler: [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88],
        },
      },
      {
        ad: "Kaynak bozulmadı",
        bellek: {
          etiket: "olcum",
          degerler: [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88],
        },
      },
      {
        ad: "Başka ölçümler",
        veri: {
          etiket: "olcum",
          satir: "olcum:  db 0, 255, 1, 254, 0, 0, 7, 9",
        },
        bellek: { etiket: "yedek", degerler: [0, 255, 1, 254, 0, 0, 7, 9] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.carpim",
    ad: "Çarpım tablosu satırı",
    sure: "25–35 dakika",
    senaryo:
      "Bir eğitim oyuncağı, seçilen sayının 1’den 10’a kadar katlarını sırayla ekrana gönderiyor. Sayı bellekte duruyor; on sonucu 80h numaralı sanal porta sırayla yazacaksın.",
    hedefler: [
      "Çarpanı döngüde değiştirmek",
      "MUL’un hangi yazmaçları kullandığını hesaba katmak",
      "Aynı sonucu toplama ile de üretmek",
    ],
    dersler: [
      ["asm8086.a13-carpma", "MUL ve IMUL"],
      ["asm8086.a09-loop", "LOOP"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      { ad: "7’nin katları", giris: "sayi: 7", cikis: "07h, 0Eh, 15h, … 46h" },
    ],
    adimlar: [
      {
        ad: "İlk katı bul",
        gorev: "BL = 1 iken sayıyı BL ile çarp ve sonucu porta gönder.",
        ipuclari: ["MUL bl, AL’yi BL ile çarpar ve sonucu AX’e yazar."],
      },
      {
        ad: "Çarpanı artır",
        gorev: "On tur boyunca BL’yi 1’den 10’a çıkar.",
        ipuclari: [
          "MUL AL’nin üstüne yazar. Her turun başında sayıyı yeniden yükle.",
        ],
      },
      {
        ad: "Bitir",
        gorev: "On değerden sonra dur.",
        ipuclari: [
          "Bu sayılarla sonuç 255’i aşmaz; yalnız AL’yi göndermek yeter.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; sayi'nin 1..10 katlarını 80h portuna sırayla gönder
        hlt
sayi:   db 7`),
    hatalar: [
      {
        hata: "Sayıyı yalnız döngüden önce AL’ye yüklemek",
        neden:
          "İkinci turda AL’de önceki sonuç vardır; 7, 14, 42 gibi yanlış bir dizi çıkar.",
      },
      {
        hata: "LOOP varken CX’i çarpan yapmak",
        neden: "CX geriye sayar; katlar 10’dan 1’e doğru gönderilir.",
      },
      HLT,
    ],
    sinirlar: ["sayi en çok 25 seçilsin; 10 katı bir bayta sığsın."],
    cozum: kod(`
        org 100h
        mov bl, 1           ; çarpan
        mov cx, 10
tur:    mov al, [sayi]
        mul bl              ; AX = AL * BL
        out 80h, al
        inc bl
        loop tur
        hlt
sayi:   db 7`),
    alternatif: {
      ad: "Çarpmadan, toplayarak",
      kod: kod(`
        org 100h
        mov al, 0
        mov cx, 10
tur:    add al, [sayi]
        out 80h, al
        loop tur
        hlt
sayi:   db 7`),
      fark: "Katlar sırayla istendiğinde her sonuç öncekinden bir sayı fazladır; toplama yeter ve 8086’da MUL’dan çok daha az sürer. Yalnız 8’inci kat gerekseydi MUL daha uygun olurdu.",
    },
    oz: [
      "MUL bl sonrasında AH’de ne olduğunu söyleyebiliyorum.",
      "Toplama yolunun neden aynı sonucu verdiğini açıklayabiliyorum.",
      "sayi 30 olsaydı hangi katın bozulacağını bulabiliyorum.",
    ],
    denetim: [
      {
        ad: "7’nin katları",
        port: { no: 0x80, degerler: [7, 14, 21, 28, 35, 42, 49, 56, 63, 70] },
      },
      {
        ad: "25’in katları",
        veri: { etiket: "sayi", satir: "sayi:   db 25" },
        port: {
          no: 0x80,
          degerler: [25, 50, 75, 100, 125, 150, 175, 200, 225, 250],
        },
      },
      {
        ad: "0’ın katları",
        veri: { etiket: "sayi", satir: "sayi:   db 0" },
        port: { no: 0x80, degerler: Array(10).fill(0) },
      },
    ],
  },
  {
    id: "asm8086.uygulama.takas",
    ad: "Yığınla değiş tokuş",
    sure: "20–30 dakika",
    senaryo:
      "Bir oyunda iki oyuncunun puanı AX ve BX’te. Oyuncular yer değiştirince puanların da yer değiştirmesi gerekiyor. Takası yığın kullanan ayrı bir yordamda yapacaksın; CX ve SP iş bitince eski hâlinde olmalı.",
    hedefler: [
      "PUSH ve POP sırasını doğru kurmak",
      "CALL ile yordam çağırıp RET ile dönmek",
      "Yığını dengeli bırakmak",
    ],
    dersler: [
      ["asm8086.a14-yigin", "Yığın"],
      ["asm8086.a14-call-ret", "CALL ve RET"],
      ["asm8086.a11-xchg", "XCHG"],
    ],
    ornekler: [
      {
        ad: "İki puan",
        giris: "AX = 120, BX = 45",
        cikis: "AX = 45, BX = 120",
      },
    ],
    adimlar: [
      {
        ad: "Puanları yükle",
        gorev: "Bellekteki iki sözcüğü AX ve BX’e al.",
        ipuclari: ["Puanlar DW ile tanımlı; ikinci puan iki bayt sonradır."],
      },
      {
        ad: "Yordamı yaz",
        gorev: "takas yordamı iki değeri yığına koyup ters yazmaçlara alsın.",
        ipuclari: [
          "Son giren ilk çıkar. AX sonra BX konursa ilk çıkan BX’in değeridir.",
          "RET’ten önce yığında koyduğun hiçbir şey kalmamalı.",
        ],
      },
      {
        ad: "Çağır ve dur",
        gorev: "Yordamı CALL ile çağır, dönünce HLT ile dur.",
        ipuclari: [
          "HLT’yi unutursan program yordamın içine ikinci kez, çağrılmadan girer.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov cx, 9           ; bu değer korunmalı
        ; AX ve BX'i yükle, takas yordamını çağır
        hlt
takas:  ret
puan1:  dw 120
puan2:  dw 45`),
    hatalar: [
      {
        hata: "Aynı sırada geri almak",
        neden:
          "PUSH ax, PUSH bx, POP bx, POP ax hiçbir şeyi değiştirmez; herkes kendi değerini alır.",
      },
      {
        hata: "Bir POP eksik bırakmak",
        neden:
          "RET, yığının tepesindeki puanı dönüş adresi sanır ve program rastgele bir yere gider.",
      },
      {
        hata: "MOV ax, bx ve MOV bx, ax yazmak",
        neden:
          "İlk satır AX’in eski değerini siler; iki yazmaç da aynı puanı tutar.",
      },
    ],
    sinirlar: ["CX değişmemeli.", "SP, programın başındaki değere dönmeli."],
    cozum: kod(`
        org 100h
        mov cx, 9           ; bu değer korunmalı
        mov ax, [puan1]
        mov bx, [puan2]
        call takas
        hlt
takas:  push ax
        push bx
        pop ax              ; son giren BX'in değeriydi
        pop bx
        ret
puan1:  dw 120
puan2:  dw 45`),
    alternatif: {
      ad: "XCHG",
      kod: kod(`
        org 100h
        mov cx, 9
        mov ax, [puan1]
        mov bx, [puan2]
        call takas
        hlt
takas:  xchg ax, bx
        ret
puan1:  dw 120
puan2:  dw 45`),
      fark: "Yalnız iki yazmaç takas edilecekse XCHG en kısa yoldur. Yığın yolu, araya başka işlem girdiğinde ya da daha çok değer saklanacağında işe yarar.",
    },
    oz: [
      "Yığındaki değerlerin sırasını çizebiliyorum.",
      "RET’in dönüş adresini nereden aldığını biliyorum.",
      "Üç yazmacı döndürmek için PUSH ve POP sırasını kurabilirim.",
    ],
    denetim: [
      { ad: "Puanlar yer değiştirdi", yazmac: { AX: 45, BX: 120 } },
      { ad: "CX ve SP korundu", yazmac: { CX: 9, SP: 0xfffe } },
    ],
  },
  {
    id: "asm8086.uygulama.ters-metin",
    ad: "Metni ters çevirme",
    sure: "30–40 dakika",
    senaryo:
      "Bir tabela, aynadan okunacak yazı için harfleri ters sırada istiyor. Bellekteki metin 0 baytı ile bitiyor ve uzunluğu önceden bilinmiyor. Metni kendi yerinde ters çevireceksin.",
    hedefler: [
      "0 ile biten metnin sonunu bulmak",
      "İki uçtan ortaya doğru ilerlemek",
      "Tek ve çift uzunlukta doğru yerde durmak",
    ],
    dersler: [
      ["asm8086.a02-isaretci-indis", "İşaretçi ve indis yazmaçları"],
      ["asm8086.a11-xchg", "XCHG"],
      ["asm8086.a11-adresleme-modlari", "Adresleme modları"],
      ["asm8086.a08-atlamalar", "Koşullu atlamalar"],
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
    ],
    ornekler: [{ ad: "Beş harf", giris: "KALEM", cikis: "MELAK" }],
    adimlar: [
      {
        ad: "Sonu bul",
        gorev: "DI’yi 0 baytına kadar ilerlet, sonra bir geri al.",
        ipuclari: [
          "CMP byte [di], 0 ile bak; eşitse dur.",
          "Son harf 0’dan bir önceki bayttır.",
        ],
      },
      {
        ad: "İki ucu değiştir",
        gorev: "SI baştaki, DI sondaki harfi göstersin; ikisini takas et.",
        ipuclari: ["Birini AL’ye al, XCHG al, [di] yap, AL’yi [si]’ye yaz."],
      },
      {
        ad: "Ortada dur",
        gorev: "SI, DI’ye ulaşınca ya da geçince bitir.",
        ipuclari: ["Adresler işaretsizdir: CMP si, di ardından JAE kullan."],
      },
    ],
    baslangic: kod(`
        org 100h
        ; metin etiketindeki yazıyı yerinde ters çevir
        hlt
metin:  db "KALEM", 0`),
    hatalar: [
      {
        hata: "0 baytını da takasa katmak",
        neden: "0 en başa gelir ve metin boş görünür.",
      },
      {
        hata: "Döngüyü uzunluk kadar çevirmek",
        neden:
          "Ortadan sonra harfler ikinci kez takas edilir ve metin eski hâline döner.",
      },
      {
        hata: "Eşitlik dışında durma koşulu yazmamak",
        neden:
          "Çift uzunlukta SI ile DI hiç eşit olmaz, birbirini geçer. JE yetmez.",
      },
    ],
    sinirlar: [
      "Tek harfli metin değişmez.",
      "Boş metinde hiçbir bayt değişmemelidir.",
    ],
    cozum: kod(`
        org 100h
        mov si, metin
        mov di, metin
sonara: cmp byte [di], 0
        je bulundu
        inc di
        jmp sonara
bulundu: dec di             ; son harf
tur:    cmp si, di
        jae bitti
        mov al, [si]
        xchg al, [di]
        mov [si], al
        inc si
        dec di
        jmp tur
bitti:  hlt
metin:  db "KALEM", 0`),
    alternatif: {
      ad: "Yığına itip geri almak",
      kod: kod(`
        org 100h
        mov si, metin
        xor cx, cx
it:     mov al, [si]
        cmp al, 0
        je al_geri
        push ax
        inc si
        inc cx
        jmp it
al_geri: jcxz bitti         ; boş metin
        mov si, metin
yaz:    pop ax
        mov [si], al
        inc si
        loop yaz
bitti:  hlt
metin:  db "KALEM", 0`),
      fark: "Son giren ilk çıktığı için yığın harfleri kendiliğinden ters verir. Her harf için iki bayt yığın harcar; uzun metinde yerinde takas daha uygundur.",
    },
    oz: [
      "0 baytının neden yerinde kaldığını açıklayabiliyorum.",
      "4 ve 5 harfli metinde kaç takas olduğunu söyleyebiliyorum.",
      "Metnin baştan ve sondan aynı okunup okunmadığını denetleyen programı kurabilirim.",
    ],
    denetim: [
      {
        ad: "KALEM ters döndü",
        bellek: { etiket: "metin", degerler: [77, 69, 76, 65, 75, 0] },
      },
      {
        ad: "Çift uzunluk",
        veri: { etiket: "metin", satir: 'metin:  db "ABCD", 0' },
        bellek: { etiket: "metin", degerler: [68, 67, 66, 65, 0] },
      },
      {
        ad: "Tek harf",
        veri: { etiket: "metin", satir: 'metin:  db "Z", 0' },
        bellek: { etiket: "metin", degerler: [90, 0] },
      },
      {
        ad: "Boş metin",
        veri: { etiket: "metin", satir: "metin:  db 0, 7" },
        bellek: { etiket: "metin", degerler: [0, 7] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.trafik",
    ad: "Trafik ışığı sırası",
    sure: "25–35 dakika",
    senaryo:
      "Bir kavşak ışığı 90h numaralı sanal porta bağlı. Bit 0 kırmızı, bit 1 sarı, bit 2 yeşildir. Işık şu sırayla değişmeli: kırmızı, kırmızı ile sarı, yeşil, sarı. Bu dört durumu üç tam tur göstereceksin. Bu yalnız bir eğitim modelidir; gerçek ışıklarda güvenlik denetimi gerekir.",
    hedefler: [
      "Bitleri ışıklara karşılık getirmek",
      "Durumları tabloda tutmak",
      "İç içe iki döngü kurmak",
    ],
    dersler: [
      ["asm8086.a16-port", "IN ve OUT"],
      ["asm8086.a12-mantik", "Mantık komutları"],
      ["asm8086.a09-dongu-kaliplari", "Döngü kalıpları"],
    ],
    ornekler: [
      { ad: "Bir tur", giris: "Dört durum", cikis: "01h, 03h, 04h, 02h" },
    ],
    adimlar: [
      {
        ad: "Durumları kodla",
        gorev: "Dört durumun baytını yaz ve tabloya koy.",
        ipuclari: ["Kırmızı ile sarı birlikte: 1 + 2 = 3."],
      },
      {
        ad: "Bir tur göster",
        gorev: "Tablonun dört baytını sırayla 90h portuna gönder.",
        ipuclari: ["SI tablonun başından başlasın."],
      },
      {
        ad: "Üç tur yinele",
        gorev: "Her turun başında tabloya baştan başla.",
        ipuclari: [
          "LOOP yalnız CX kullanır. Dış döngü için BL gibi başka bir sayaç seç.",
          "DEC bl ardından JNZ dış döngüyü kurar.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; Üç tur: her turda dört durumu 90h portuna gönder
        hlt
durum:  db 0, 0, 0, 0       ; dört durumun baytı`),
    hatalar: [
      {
        hata: "İki döngüde de CX kullanmak",
        neden:
          "İç döngü CX’i 0 yapar. Dış LOOP onu 65535’e döndürür ve program çok uzun sürer.",
      },
      {
        hata: "SI’yi yeni turda başa almamak",
        neden: "İkinci turda tablonun ardındaki baytlar ışık kodu sanılır.",
      },
      {
        hata: "Yeşil için 3 yazmak",
        neden: "3, kırmızı ve sarıyı yakar. Üçüncü ışığın bit değeri 4’tür.",
      },
    ],
    sinirlar: ["Hiçbir anda kırmızı ile yeşil birlikte yanmamalıdır."],
    cozum: kod(`
        org 100h
        mov bl, 3           ; tur sayısı
turlar: mov si, durum
        mov cx, 4
adim:   mov al, [si]
        out 90h, al
        inc si
        loop adim
        dec bl
        jnz turlar
        hlt
durum:  db 1, 3, 4, 2`),
    alternatif: {
      ad: "Tek döngü, dönen indis",
      kod: kod(`
        org 100h
        xor bx, bx          ; adım numarası
        mov cx, 12
tur:    mov al, [durum+bx]
        out 90h, al
        inc bx
        and bx, 3           ; 4'e gelince 0'a döner
        loop tur
        hlt
durum:  db 1, 3, 4, 2`),
      fark: "AND bx, 3 indisi 0–3 arasında döndürür; iç içe döngü gerekmez. Bu yol yalnız durum sayısı 2’nin kuvveti olduğunda çalışır.",
    },
    oz: [
      "Her durumun baytını bitlerden kendim kurabiliyorum.",
      "Dış döngüde neden CX kullanmadığımı açıklayabiliyorum.",
      "Yaya ışığını bit 3’e eklemek için tabloyu değiştirebilirim.",
    ],
    denetim: [
      {
        ad: "Üç tam tur",
        port: { no: 0x90, degerler: [1, 3, 4, 2, 1, 3, 4, 2, 1, 3, 4, 2] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.anahtar-led",
    ad: "Anahtarla LED denetimi",
    sure: "25–35 dakika",
    senaryo:
      "Bir makine panelinde sekiz anahtar (80h portu) ve sekiz LED (81h portu) var. Anahtar açıksa LED’i yanar. Bit 7 acil durdurmadır: açıksa diğer bütün LED’ler söner, yalnız kendi LED’i yanar. Paneli dört kez okuyup LED’leri güncelleyeceksin. Portlar sanaldır.",
    hedefler: [
      "Porttan okunan baytta tek bir biti sınamak",
      "Maske ile bitleri kapatmak",
      "Oku, karar ver, yaz döngüsünü kurmak",
    ],
    dersler: [
      ["asm8086.a16-port", "IN ve OUT"],
      ["asm8086.a01-mantik-temeli", "Mantık temeli"],
      ["asm8086.a12-mantik", "Mantık komutları"],
    ],
    ornekler: [
      {
        ad: "Dört okuma",
        giris: "05h, 85h, 00h, FFh",
        cikis: "05h, 80h, 00h, 80h",
      },
    ],
    adimlar: [
      {
        ad: "Oku ve yansıt",
        gorev: "80h’den bir bayt oku ve aynen 81h’ye yaz.",
        ipuclari: ["IN al, 80h ve OUT 81h, al"],
      },
      {
        ad: "Acil durdurmayı ekle",
        gorev: "Bit 7 açıksa yalnız o bit kalsın.",
        ipuclari: [
          "TEST al, 80h biti sınar.",
          "AND al, 80h diğer yedi biti sıfırlar.",
        ],
      },
      {
        ad: "Dört kez yinele",
        gorev: "Her turda paneli yalnız bir kez oku.",
        ipuclari: [
          "İkinci IN, sıradaki anahtar durumunu getirir; aynı turda yeniden okuma.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        ; Dört kez: 80h'den oku, acil durdurmayı uygula, 81h'ye yaz
        hlt`),
    hatalar: [
      {
        hata: "Karar vermek için portu ikinci kez okumak",
        neden:
          "Anahtar iki okuma arasında değişebilir; karar ile yazılan değer farklı ana ait olur.",
      },
      {
        hata: "AND’i koşulsuz uygulamak",
        neden: "Acil durdurma kapalıyken bütün LED’ler söner.",
      },
      {
        hata: "80h sayısını port numarasıyla karıştırmak",
        neden:
          "TEST’teki 80h bit 7’nin maskesidir; IN’deki 80h port numarasıdır. Aynı sayı, farklı anlam.",
      },
    ],
    sinirlar: ["Hiç anahtar açık değilken bütün LED’ler sönük olmalı."],
    cozum: kod(`
        org 100h
        mov cx, 4
tur:    in al, 80h          ; anahtarlar
        test al, 80h        ; acil durdurma açık mı?
        jz yaz
        and al, 80h         ; yalnız bit 7 kalsın
yaz:    out 81h, al
        loop tur
        hlt`),
    alternatif: {
      ad: "İşaret bayrağından yararlanmak",
      kod: kod(`
        org 100h
        mov cx, 4
tur:    in al, 80h
        or al, al           ; bit 7 işaret bayrağına çıkar
        jns yaz
        mov al, 80h
yaz:    out 81h, al
        loop tur
        hlt`),
      fark: "Bit 7 aynı zamanda işaret biti olduğu için JNS yeterlidir. Acil durdurma başka bir bite taşınırsa bu yol çalışmaz; TEST her bit için geçerlidir.",
    },
    oz: [
      "TEST ile AND’i neden birlikte kullandığımı açıklayabiliyorum.",
      "Acil durdurmayı bit 3’e taşımak için iki maskeyi değiştirebilirim.",
      "Portu neden turda bir kez okuduğumu biliyorum.",
    ],
    denetim: [
      {
        ad: "Örnek okumalar",
        giris: { no: 0x80, degerler: [0x05, 0x85, 0x00, 0xff] },
        port: { no: 0x81, degerler: [0x05, 0x80, 0x00, 0x80] },
      },
      {
        ad: "Acil durdurma yok",
        giris: { no: 0x80, degerler: [0x7f, 0x01, 0x40, 0x22] },
        port: { no: 0x81, degerler: [0x7f, 0x01, 0x40, 0x22] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.basamak",
    ad: "Sayıyı basamaklarına ayırma",
    sure: "30–40 dakika",
    senaryo:
      "Bir kantar 0–255 arasında bir değer ölçüyor. Üç haneli gösterge yüzler, onlar ve birler basamağını ayrı ayrı, karakter olarak istiyor. Basamakları soldan sağa 80h numaralı sanal porta göndereceksin.",
    hedefler: [
      "DIV ile bölümü ve kalanı kullanmak",
      "Bölmeden önce AH’yi hazırlamak",
      "Rakamı ASCII karakterine çevirmek",
    ],
    dersler: [
      ["asm8086.a13-bolme", "DIV ve IDIV"],
      ["asm8086.a18-bcd", "BCD"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      {
        ad: "207",
        giris: "deger: 207",
        cikis: "32h, 30h, 37h (“2”, “0”, “7”)",
      },
    ],
    adimlar: [
      {
        ad: "Yüzleri ayır",
        gorev: "AX’te değer varken 100’e böl. Bölüm AL’de, kalan AH’dedir.",
        ipuclari: ["DIV bl, AX’i böler. AH’yi önce sıfırla."],
      },
      {
        ad: "Karaktere çevir ve gönder",
        gorev: "Rakama 30h ekleyip porta yaz. Kalanı kaybetme.",
        ipuclari: [
          "“0” karakterinin kodu 30h’dir.",
          "Kalanı AL’ye almadan önce AL’yi gönder.",
        ],
      },
      {
        ad: "Onlar ve birler",
        gorev: "Kalanı 10’a böl; bölüm onlar, kalan birler basamağıdır.",
        ipuclari: ["MOV al, ah ve ardından AH’yi sıfırla."],
      },
    ],
    baslangic: kod(`
        org 100h
        mov al, [deger]
        ; Üç basamağı karakter olarak 80h portuna gönder
        hlt
deger:  db 207`),
    hatalar: [
      {
        hata: "AH’yi sıfırlamadan bölmek",
        neden:
          "DIV bl, AX’in tamamını böler. AH’de kalan değer bölümü AL’ye sığmayacak kadar büyütürse bölme hatası oluşur.",
      },
      {
        hata: "30h eklemeyi unutmak",
        neden:
          "Göstergeye “2” yerine 2 numaralı denetim karakteri gider ve ekranda bir şey görünmez.",
      },
      {
        hata: "Baştaki sıfırı atlamak",
        neden:
          "7 değeri göstergede sola kayar; kantar her zaman üç hane bekler.",
      },
    ],
    sinirlar: [
      "7 değeri 0, 0, 7 olarak gösterilir.",
      "En büyük değer 255’tir.",
    ],
    cozum: kod(`
        org 100h
        mov al, [deger]
        mov ah, 0
        mov bl, 100
        div bl              ; AL = yüzler, AH = kalan
        mov dh, ah
        add al, 30h
        out 80h, al
        mov al, dh
        mov ah, 0
        mov bl, 10
        div bl              ; AL = onlar, AH = birler
        mov dh, ah
        add al, 30h
        out 80h, al
        mov al, dh
        add al, 30h
        out 80h, al
        hlt
deger:  db 207`),
    alternatif: {
      ad: "Sağdan sola ayırıp yığından yazmak",
      kod: kod(`
        org 100h
        mov al, [deger]
        mov bl, 10
        mov cx, 3
ayir:   mov ah, 0
        div bl              ; AH = sıradaki basamak
        push ax
        loop ayir
        mov cx, 3
yaz:    pop ax
        mov al, ah
        add al, 30h
        out 80h, al
        loop yaz
        hlt
deger:  db 207`),
      fark: "Her turda aynı işlem yapıldığı için basamak sayısı artınca yalnız CX değişir. Basamaklar sondan başa bulunduğu için yığın sırayı düzeltir.",
    },
    oz: [
      "DIV bl sonrasında AL ve AH’de ne olduğunu söyleyebiliyorum.",
      "Rakam ile karakter kodunun farkını açıklayabiliyorum.",
      "Baştaki sıfırları boşlukla göstermek için ne ekleyeceğimi düşündüm.",
    ],
    denetim: [
      { ad: "207", port: { no: 0x80, degerler: [0x32, 0x30, 0x37] } },
      {
        ad: "7",
        veri: { etiket: "deger", satir: "deger:  db 7" },
        port: { no: 0x80, degerler: [0x30, 0x30, 0x37] },
      },
      {
        ad: "255",
        veri: { etiket: "deger", satir: "deger:  db 255" },
        port: { no: 0x80, degerler: [0x32, 0x35, 0x35] },
      },
    ],
  },
];
