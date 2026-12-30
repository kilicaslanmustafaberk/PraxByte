import { type Ek, kod, sinav } from "./tip.ts";

export const EK_2: Record<string, Ek[]> = {
  "asm8086.a04-add": [
    {
      heading: "Aynı toplamı iki genişlikte çalıştır",
      paragraphs: [
        "Yukarıdaki 250 + 10 işlemini programla da görebilirsin. İlk toplama AL’de, ikincisi BX’te yapılır. Sayılar aynıdır, sonuçlar farklıdır; farkı yaratan yalnız yazmacın genişliğidir.",
        "Çevirici bu taşma için uyarı vermez, çünkü komut geçerlidir. Hangi genişliğin yeteceğini sen hesaplarsın: iki baytın toplamı en çok 510’dur ve her zaman 16 bite sığar.",
      ],
      code: kod(`
        org 100h
        mov al, 250
        add al, 10      ; AL = 04h, taşan bir CF’de
        mov bx, 250
        add bx, 10      ; BX = 0104h = 260
        hlt`),
      denetim: sinav({ AL: 4, BX: 260, CF: 0 }),
    },
  ],
  "asm8086.a08-atlamalar": [
    {
      heading: "Yanlış atlama ailesi nasıl fark edilir?",
      paragraphs: [
        "Aynı karşılaştırmadan sonra JA ve JG denenir. AL = 0FFh, işaretsiz okununca 255, işaretli okununca −1’dir. Program BL’ye JA’nın, BH’ye JG’nin sonucunu yazar.",
        "MOV bayraklara dokunmadığı için CMP bir kez yazılır, iki atlama da onun sonucunu kullanır. Sıcaklık, bakiye gibi eksi olabilen değerlerde JG ailesini, adet ve adres gibi değerlerde JA ailesini seç.",
      ],
      code: kod(`
                org 100h
                mov bx, 0
                mov al, 0FFh
                cmp al, 1
                jna isaretli
                mov bl, 1       ; 255 > 1: çalışır
        isaretli:
                jng son
                mov bh, 1       ; -1 > 1 yanlış: atlanır
        son:    hlt`),
      denetim: sinav({ BL: 1, BH: 0 }),
    },
  ],
  "asm8086.a09-loop": [
    {
      heading: "Çarpma yapmadan üs almak",
      paragraphs: [
        "2’nin beşinci kuvvetini bulmak için AX’e 1 koyup beş kez kendisiyle toplamak yeter. CX kaç kez yapılacağını, AX o ana kadarki sonucu tutar. Bu iki görevi karıştırmamak döngüyü okunur kılar.",
        "Gövde beş kez çalışır ve LOOP beşinci turdan sonra aşağı geçer. CX = 16 yazılırsa sonuç 65.536 olur, AX’e sığmaz ve 0 görürsün.",
      ],
      code: kod(`
                org 100h
                mov ax, 1
                mov cx, 5
        tur:    add ax, ax
                loop tur
                hlt`),
      table: {
        head: ["Tur sonu", "AX", "CX"],
        rows: [
          ["1", "2", "4"],
          ["2", "4", "3"],
          ["3", "8", "2"],
          ["4", "16", "1"],
          ["5", "32", "0"],
        ],
      },
      denetim: sinav({ AX: 32, CX: 0 }),
    },
  ],
  "asm8086.a10-segment-ofset": [
    {
      heading: "Aynı hücreye iki ayrı adresle yazmak",
      paragraphs: [
        "ES ve DS farklı segmentleri gösterir, ama ofsetler doğru seçilince ikisi de aynı fiziksel bayta ulaşabilir. Program 2000h:0030h adresine yazar, 2003h:0000h adresinden okur. İkisi de 20030h eder.",
        "Segment yazmacına sayı doğrudan yazılamaz; değer önce AX’e konur. Köşeli parantezin önündeki es: yazımı, varsayılan DS yerine ES’nin kullanılmasını ister.",
      ],
      code: kod(`
        org 100h
        mov ax, 2000h
        mov es, ax
        mov bx, 0030h
        mov byte [es:bx], 77
        mov ax, 2003h
        mov es, ax
        mov bx, 0
        mov cl, [es:bx]     ; CL = 77
        hlt`),
      denetim: sinav({ CL: 77, ES: 0x2003 }),
    },
  ],
  "asm8086.a11-bellek-mov": [
    {
      heading: "İki değişkenin yerini değiştirmek",
      paragraphs: [
        "8086’da MOV bir bellek hücresinden ötekine doğrudan taşıyamaz. İki değişkenin değerini değiştirmek için iki yazmaç kullanılır: önce ikisi de okunur, sonra ters yerlere yazılır.",
        "Okumaları bitirmeden yazmaya başlarsan ilk değişkenin eski değeri kaybolur. Etiketin köşeli parantezsiz yazılması ise değeri değil adresi taşır; mov al, [a] ile mov ax, a farklı işlerdir.",
      ],
      code: kod(`
                org 100h
                mov al, [a]
                mov ah, [b]
                mov [a], ah
                mov [b], al
                hlt
        a:      db 7
        b:      db 9`),
      denetim: sinav({ AL: 7, AH: 9 }, { etiket: "a", degerler: [9, 7] }),
    },
  ],
  "asm8086.a11-adresleme-modlari": [
    {
      heading: "Satır ve sütunla erişmek",
      paragraphs: [
        "Bir sinema salonunda iki sıra, her sırada üç koltuk var. Bellekte tablo yoktur; altı bayt art arda durur. İkinci sıranın üçüncü koltuğuna ulaşmak için satır başını BX’e, sütunu SI’ya koyarsın.",
        "Etkin adres koltuk + BX + SI = koltuk + 3 + 2 olur. Satır ve sütun numaraları 0’dan başlar, bu yüzden ikinci sıranın başlangıç uzaklığı 1 × 3’tür.",
      ],
      code: kod(`
                org 100h
                mov bx, 3       ; 1. satır x 3 koltuk
                mov si, 2       ; 2. sütun
                mov al, [koltuk+bx+si]
                hlt
        koltuk: db 11, 12, 13
                db 21, 22, 23`),
      denetim: sinav({ AL: 23 }),
    },
  ],
  "asm8086.a12-mantik": [
    {
      heading: "Tek baytta sekiz ayar",
      paragraphs: [
        "Bir oyunun sekiz açık/kapalı ayarı tek baytta durabilir. Bit 0 ses, bit 1 müzik, bit 2 titreşim olsun. Program titreşimi açar, sesi kapatır, müziği tersine çevirir. Öteki bitlere dokunulmaz.",
        "Kapatırken maske terstir: yalnız kapatılacak bit 0, ötekiler 1 olmalıdır. AND AL, 00000001b yazmak sesi kapatmaz, sesten başka her şeyi kapatır.",
      ],
      code: kod(`
        org 100h
        mov al, 00000011b   ; ses ve müzik açık
        or al, 00000100b    ; titreşimi aç
        and al, 11111110b   ; sesi kapat
        xor al, 00000010b   ; müziği tersine çevir
        hlt`),
      table: {
        head: ["Satır", "AL"],
        rows: [
          ["mov", "00000011"],
          ["or", "00000111"],
          ["and", "00000110"],
          ["xor", "00000100"],
        ],
      },
      denetim: sinav({ AL: 4 }),
    },
  ],
  "asm8086.a12-kaydirma": [
    {
      heading: "Kaydırarak 10 ile çarpmak",
      paragraphs: [
        "Yukarıdaki x × 10 = (x × 4 + x) × 2 parçalanışının programı budur. Asıl sayı BX’te saklanır, çünkü kaydırmalar AX’i değiştirir ve toplama sırasında ona yeniden ihtiyaç vardır.",
        "37 için ara değerler 74, 148, 185 ve 370’tir. 16 bitte sonuç 65.535’i geçmemelidir; bu yüzden başlangıç sayısı en çok 6553 olabilir.",
      ],
      code: kod(`
        org 100h
        mov ax, 37
        mov bx, ax
        shl ax, 1       ; x 2
        shl ax, 1       ; x 4
        add ax, bx      ; x 5
        shl ax, 1       ; x 10
        hlt`),
      denetim: sinav({ AX: 370, BX: 37 }),
    },
  ],
  "asm8086.a12-dondurme": [
    {
      heading: "Bir bayttaki 1’leri saymak",
      paragraphs: [
        "ROL en üstteki biti CF’ye koyar. ADC, işlenenlerle birlikte CF’yi de toplayan komuttur ve Geniş aritmetik bölümünde işlenir; ADC BL, 0 yazınca BL’ye yalnız CF eklenir. Sekiz tur sonunda her bit bir kez CF’den geçmiş olur ve BL’de 1’lerin sayısı kalır.",
        "Sekiz döndürme baytı tam bir tur attırdığı için AL başlangıçtaki değerine döner. SHL kullansaydın sayı yine bulunurdu, ama AL sonunda 0 olurdu.",
      ],
      code: kod(`
                org 100h
                mov al, 10110010b
                mov bl, 0
                mov cx, 8
        tur:    rol al, 1
                adc bl, 0
                loop tur
                hlt`),
      denetim: sinav({ AL: 0xb2, BL: 4 }),
    },
  ],
  "asm8086.a13-carpma": [
    {
      heading: "Dikdörtgenin alanı",
      paragraphs: [
        "Eni 300, boyu 400 birim olan alan 120.000’dir. İki çarpan da 16 bite sığar, ama sonuç sığmaz. MUL BX sonucu DX:AX çiftine yazar: 120.000 = 1 × 65.536 + 54.464.",
        "Yalnız AX’e bakan bir program alanı 54.464 sanır. CF ve OF 1 olduğu için üst yarının dolu olduğu anlaşılır; sonucu kullanmadan önce bunu denetlemek gerekir.",
      ],
      code: kod(`
        org 100h
        mov ax, 300
        mov bx, 400
        mul bx          ; DX = 1, AX = 54464
        hlt`),
      denetim: sinav({ DX: 1, AX: 54464, CF: 1, OF: 1 }),
    },
  ],
  "asm8086.a13-bolme": [
    {
      heading: "Sayıyı basamaklarına ayırmak",
      paragraphs: [
        "Ekrana sayı yazan her program aynı soruyu çözer: 74 hangi iki basamaktan oluşur? 10’a bölünce bölüm onlar, kalan birler basamağıdır. DIV bir komutta ikisini de verir.",
        "Basamağı karaktere çevirmek için ASCII’deki “0” kodu, yani 30h eklenir. AH bölmeden önce sıfırlanmazsa bölünen 74 olmaz ve sonuç bozulur. Üç basamaklı bir sayıda bölüm yeniden 10’a bölünür.",
      ],
      code: kod(`
        org 100h
        mov al, 74
        mov ah, 0
        mov bl, 10
        div bl          ; AL = 7, AH = 4
        add al, 30h     ; '7'
        add ah, 30h     ; '4'
        hlt`),
      denetim: sinav({ AL: 0x37, AH: 0x34 }),
    },
  ],
  "asm8086.a14-yigin": [
    {
      heading: "Yığınla ters çevirmek",
      paragraphs: [
        "Son giren ilk çıktığı için yığın, sırayı kendiliğinden tersine çevirir. Üç değer konur, üç değer alınır; ilk konan 1 en son çıkar.",
        "PUSH ve POP sayısı eşit olmalıdır. Bir POP eksik kalırsa SP eski yerine dönmez. Bu bir yordamın içinde olursa RET dönüş adresi yerine o değeri alır ve program yanlış yere gider.",
      ],
      code: kod(`
        org 100h
        mov ax, 1
        push ax
        mov ax, 2
        push ax
        mov ax, 3
        push ax
        pop bx          ; BX = 3
        pop cx          ; CX = 2
        pop dx          ; DX = 1
        hlt`),
      denetim: sinav({ BX: 3, CX: 2, DX: 1 }),
    },
  ],
  "asm8086.a14-ozyineleme": [
    {
      heading: "1’den n’ye toplam",
      paragraphs: [
        "topla(4), 4 + topla(3) demektir. Bitiş koşulu CX = 0’dır: o durumda yordam hiçbir şey eklemeden döner. Her düzey kendi CX değerini yığına koyar, içteki çağrıdan dönünce geri alır.",
        "Toplama, içteki çağrı döndükten sonra yapılır. Bu yüzden eklemeler 1, 2, 3, 4 sırasıyla olur. Aynı iş bir döngüyle daha az yığın kullanarak yapılır; burada amaç çağrıların nasıl geri döndüğünü görmektir.",
      ],
      code: kod(`
                org 100h
                mov ax, 0
                mov cx, 4
                call topla
                hlt
        topla:  jcxz bitti
                push cx
                dec cx
                call topla
                pop cx
                add ax, cx
        bitti:  ret`),
      denetim: sinav({ AX: 10, CX: 4 }),
    },
  ],
  "asm8086.a15-cmps-scas": [
    {
      heading: "Metinde karakter aramak",
      paragraphs: [
        "SCASB, AL ile ES:DI adresindeki baytı karşılaştırır ve DI’yi ilerletir. REPNE bunu “eşit değilken ve CX bitmemişken” yineler. Bulununca durur, ama DI bir sonraki bayta geçmiştir; bulunan yer DI − 1’dir.",
        "Arama bittiğinde ZF’ye bakılır. ZF = 1 bulundu, ZF = 0 bütün baytlara bakıldı ama bulunamadı demektir. CX’e bakmak yetmez: aranan karakter son bayttaysa da CX 0 olur.",
      ],
      code: kod(`
                org 100h
                cld
                mov di, metin
                mov al, "@"
                mov cx, 8
                repne scasb
                jne yok
                mov bx, di
                sub bx, metin
                dec bx          ; bulunan sıra: 3
                hlt
        yok:    mov bx, 0FFFFh
                hlt
        metin:  db "ada@ornk"`),
      denetim: sinav({ BX: 3, ZF: 0 }),
    },
  ],
  "asm8086.a16-port": [
    {
      heading: "Işıkları sırayla yakmak",
      paragraphs: [
        "Sekiz lamba 60h numaralı sanal porta bağlı olsun; her bit bir lambadır. Program tek bir 1’i sola kaydırarak lambaları sırayla yakar. Porta 1, 2, 4 ve 8 değerleri gider.",
        "OUT yalnız AL ya da AX ile çalıştığı için değer AL’de tutulur. Gerçek bir devrede iki yazma arasına bekleme koymak gerekir; yoksa değişim gözle görülemeyecek kadar hızlı olur.",
      ],
      code: kod(`
                org 100h
                mov al, 1
                mov cx, 4
        tur:    out 60h, al
                shl al, 1
                loop tur
                hlt`),
      denetim: [
        {
          ad: "örnek",
          yazmac: { AL: 16 },
          port: { no: 0x60, degerler: [1, 2, 4, 8] },
        },
      ],
    },
  ],
  "asm8086.a17-sinir": [
    {
      heading: "Yeni komutların 8086 karşılığı",
      paragraphs: [
        "İnternette bulduğun örneklerin çoğu yeni işlemciler içindir. Aşağıdaki satırlar 8086’da geçersizdir; yanlarında aynı işi yapan 8086 yazımı var.",
        "Karşılık yazarken yan etkilere dikkat et: PUSH 5 yerine AX kullanınca AX’in eski değeri gider, sabit kaydırma yerine CL kullanınca CL değişir.",
      ],
      table: {
        head: ["Sonraki işlemciler", "8086 karşılığı"],
        rows: [
          ["push 5", "mov ax, 5 / push ax"],
          ["shl ax, 3", "mov cl, 3 / shl ax, cl"],
          ["movzx ax, bl", "mov al, bl / mov ah, 0"],
          ["movsx ax, bl", "mov al, bl / cbw"],
          ["imul ax, bx, 10", "mov ax, 10 / imul bx"],
        ],
      },
      code: kod(`
        org 100h
        mov bl, -3
        mov al, bl
        cbw             ; AX = FFFDh = -3
        mov cl, 3
        shl ax, cl      ; AX = FFE8h = -24
        hlt`),
      denetim: sinav({ AX: 0xffe8 }),
    },
  ],
  "asm8086.birlesik-ileri": [
    {
      heading: "Üç konuyu birleştiren program",
      paragraphs: [
        "Program üç ölçümü bellekten okur, ortalamalarını bulur ve 70h numaralı sanal porta gönderir. İçinde döngü, 16 bitlik toplama, bölme ve port yazma birlikte vardır.",
        "Toplam BX’te tutulur, çünkü üç bayt birlikte 255’i geçebilir. AH her turda temizlenir; böylece BX’e eklenen değer yalnız okunan bayttır. Bölmenin kalanı AH’dedir ve burada kullanılmaz.",
      ],
      code: kod(`
                org 100h
                mov bx, 0
                mov si, olcum
                mov cx, 3
        tur:    mov al, [si]
                mov ah, 0
                add bx, ax
                inc si
                loop tur
                mov ax, bx      ; 450
                mov bl, 3
                div bl          ; AL = 150
                out 70h, al
                hlt
        olcum:  db 100, 150, 200`),
      denetim: [
        {
          ad: "örnek",
          yazmac: { AL: 150, AH: 0 },
          port: { no: 0x70, degerler: [150] },
        },
      ],
    },
  ],
};
