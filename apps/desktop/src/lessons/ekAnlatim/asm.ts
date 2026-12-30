import { EK_2 } from "./asm-2.ts";
import { EK_3 } from "./asm-3.ts";
import { type Ek, kod, sinav } from "./tip.ts";

export { HATA } from "./asm-hata.ts";

export const EK: Record<string, Ek[]> = {
  ...EK_2,
  ...EK_3,
  "asm8086.birlesik-aktarim-aritmetik": [
    {
      heading: "Programı satır satır izlemek",
      paragraphs: [
        "Kasada 200 lira var. 70 lira giriyor, sonra 1 lira çıkıyor. Sayaç AL’de, yani 8 bitte tutulursa toplam sığmaz. Aşağıdaki program eldeyi AH’ye taşıyarak doğru sonucu AX’te toplar.",
        "MOV bayraklara dokunmadığı için ADD’den kalan CF, araya MOV girse de ADC’ye ulaşır. ADD ile ADC arasına başka bir toplama koysaydın elde kaybolurdu. ADC, işlenenlere ek olarak CF’yi de ekler; ayrıntısını Geniş aritmetik bölümünde göreceksin.",
      ],
      code: kod(`
        org 100h
        mov al, 200     ; AL = C8h
        mov ah, 0
        add al, 70      ; 270 = 10Eh: AL = 0Eh, CF = 1
        mov bl, 1       ; bayraklar aynı kalır
        adc ah, 0       ; AH = 1
        sub al, bl      ; AX = 010Dh = 269
        hlt`),
      table: {
        head: ["Satır", "AH", "AL", "CF"],
        rows: [
          ["mov ah, 0", "00h", "C8h", "başlangıçtaki değer"],
          ["add al, 70", "00h", "0Eh", "1"],
          ["mov bl, 1", "00h", "0Eh", "1"],
          ["adc ah, 0", "01h", "0Eh", "0"],
          ["sub al, bl", "01h", "0Dh", "0"],
        ],
      },
      denetim: sinav({ AX: 0x010d, BL: 1, CF: 0 }),
    },
  ],
  "asm8086.a11-xlat": [
    {
      heading: "Rakamdan onaltılık karaktere",
      paragraphs: [
        "0 ile 15 arasındaki bir sayıyı ekranda “0” ile “F” arasındaki karaktere çevirmek için 16 baytlık bir tablo yeter. Hesap yapmaya, 9’dan büyük mü diye bakmaya gerek kalmaz.",
        "AL = 11 iken tablonun 11. öğesi okunur. Saymaya 0’dan başlandığı için bu “B” karakteridir ve ASCII kodu 42h’dir. AL 15’ten büyük olsaydı tablonun dışındaki bir bayt okunurdu; bu yüzden önce AND AL, 0Fh ile yalnız düşük dört bit bırakılır.",
      ],
      code: kod(`
                org 100h
                mov al, 3Bh
                and al, 0Fh     ; AL = 0Bh
                mov bx, tablo
                xlat            ; AL = [tablo + 11]
                hlt
        tablo:  db "0123456789ABCDEF"`),
      denetim: sinav({ AL: 0x42 }),
    },
  ],
  "asm8086.birlesik-bellek-adresleme": [
    {
      heading: "Üç sözcüğü toplayan program",
      paragraphs: [
        "Yukarıdaki 7, 9 ve 4 değerlerini toplayan programın tamamı budur. Dört parçayı satırlarda bul: dizinin adresi (mov si, dizi), işlem (add ax, [si]), adım (add si, 2) ve döngü (loop tur).",
        "Adımı add si, 1 yapıp yeniden izlersen ikinci turda 9 yerine 0900h okunur. Program hata vermez, yalnız yanlış sonuç üretir. Bellek hatalarını zorlaştıran da budur.",
      ],
      code: kod(`
                org 100h
                mov ax, 0
                mov si, dizi
                mov cx, 3
        tur:    add ax, [si]
                add si, 2
                loop tur
                hlt
        dizi:   dw 7, 9, 4`),
      denetim: sinav({ AX: 20, CX: 0 }),
    },
  ],
  "asm8086.a11-dizi-erisimi": [
    {
      heading: "Diziye yazarak dolaşmak",
      paragraphs: [
        "Aynı döngü okumanın yanında yazma da yapabilir. Program dört fiyatın her birine 5 ekler ve sonucu aynı yere yazar. [fiyat+si] adresi her turda bir sonraki bayta geçer.",
        "add byte [fiyat+si], 5 satırındaki byte sözcüğü gereklidir. Ne 5 ne de adres, işlemin 8 bit mi 16 bit mi olduğunu söyler. Bunu yazan belirtmelidir.",
      ],
      code: kod(`
                org 100h
                mov si, 0
                mov cx, 4
        tur:    add byte [fiyat+si], 5
                inc si
                loop tur
                hlt
        fiyat:  db 10, 20, 30, 40`),
      table: {
        head: ["Tur", "SI", "Yazılan değer"],
        rows: [
          ["1", "0", "15"],
          ["2", "1", "25"],
          ["3", "2", "35"],
          ["4", "3", "45"],
        ],
      },
      denetim: sinav(
        { SI: 4, CX: 0 },
        { etiket: "fiyat", degerler: [15, 25, 35, 45] },
      ),
    },
  ],
  "asm8086.a10-veri-tanimi": [
    {
      heading: "Tanımların bellekteki görüntüsü",
      paragraphs: [
        "Aşağıdaki dört tanım art arda yerleşir. DW değerinin düşük baytı önce gelir: 1234h bellekte 34h, 12h olarak durur. Metindeki her karakter kendi ASCII koduyla bir bayt kaplar.",
        "EQU satırı hiç yer kaplamaz. ADET, program çevrilirken 3 sayısıyla değiştirilen bir addır; bellekte adresi yoktur.",
      ],
      code: kod(`
                org 100h
                mov al, ADET
                mov ah, 0
                hlt
        ADET    equ 3
        bir:    db 5
        iki:    dw 1234h
        uc:     db "OK"
        dort:   times 3 db 0`),
      table: {
        head: ["Ad", "bir’e uzaklığı", "Baytlar"],
        rows: [
          ["bir", "0", "05"],
          ["iki", "1", "34 12"],
          ["uc", "3", "4F 4B"],
          ["dort", "5", "00 00 00"],
        ],
      },
      denetim: sinav(
        { AX: 3 },
        { etiket: "bir", degerler: [5, 0x34, 0x12, 0x4f, 0x4b, 0, 0, 0] },
      ),
    },
  ],
  "asm8086.a08-karar-kaliplari": [
    {
      heading: "Üç dallı karar",
      paragraphs: [
        "Kargo ücreti ağırlığa göre belirleniyor: 5 kiloya kadar 40, 20 kiloya kadar 70, daha ağırsa 120 lira. Aralıklar küçükten büyüğe sırayla denetlenir; ilk uyan dal çalışır ve sona atlar.",
        "20’yi önce denetleseydin 3 kiloluk paket de o koşula uyar, 70 lira çıkardı. Her dalın sonundaki JMP son da gereklidir. O olmazsa program alttaki dala düşer ve ücretin üstüne yazar.",
      ],
      code: kod(`
                org 100h
                mov al, 12      ; ağırlık
                cmp al, 5
                jbe hafif
                cmp al, 20
                jbe orta
                mov bl, 120
                jmp son
        hafif:  mov bl, 40
                jmp son
        orta:   mov bl, 70
        son:    hlt`),
      denetim: sinav({ AL: 12, BL: 70 }),
    },
  ],
  "asm8086.birlesik-karar-dongu": [
    {
      heading: "Geçen öğrencileri saymak",
      paragraphs: [
        "Döngünün içinde karar vermenin en sık biçimi budur: her öğeye bak, koşula uymuyorsa sayacı artırmadan geç. Atlama, koşulun tersiyle yapılır ve sayma satırının üstünden geçer.",
        "Notlar bellekte art arda duran baytlardır. DB bu baytları yerleştirir, [si] ise SI’nın gösterdiği baytı okur. İkisini de Bellek ve segmentler bölümünden başlayarak ayrıntılı göreceksin; burada yalnız sıradaki notu almak için kullanılıyor.",
        "gec etiketi, LOOP’tan önceki ortak buluşma yeridir. Atlama doğrudan tur etiketine giderse SI artmaz ve CX azalmaz; program aynı notu sonsuza kadar okur.",
      ],
      code: kod(`
                org 100h
                mov bl, 0
                mov si, notlar
                mov cx, 5
        tur:    mov al, [si]
                cmp al, 50
                jb gec
                inc bl
        gec:    inc si
                loop tur
                hlt
        notlar: db 45, 50, 90, 12, 77`),
      denetim: sinav({ BL: 3, CX: 0 }),
    },
  ],
  "asm8086.a07-dec": [
    {
      heading: "DEC ile geri sayım",
      paragraphs: [
        "DEC sonuç 0 olunca ZF’yi 1 yapar. Bu yüzden ayrıca CMP CL, 0 yazmak gerekmez; JNZ hemen DEC’in sonucuna bakar. JNZ “sonuç sıfır değilse atla” demektir ve Koşullar bölümünde ayrıntılı işlenir.",
        "Program 4 + 3 + 2 + 1 toplamını bulur. CL başta 0 olsaydı ilk DEC onu 255 yapar ve döngü 256 kez dönerdi. Geri sayımdan önce sayacın 0 olmadığını bilmek gerekir.",
      ],
      code: kod(`
                org 100h
                mov al, 0
                mov cl, 4
        tur:    add al, cl
                dec cl
                jnz tur
                hlt`),
      denetim: sinav({ AL: 10, CL: 0, ZF: 1 }),
    },
  ],
  "asm8086.a06-inc": [
    {
      heading: "INC neden eldeyi bozmaz?",
      paragraphs: [
        "Çok baytlı bir toplamada baytlar arasında adres de ilerletilir. INC, CF’yi değiştirseydi bir önceki baytın eldesi kaybolurdu. 8086’da INC bu yüzden CF’ye dokunmaz.",
        "Programda ADD, CF’yi 1 yapar. Ardından gelen INC BL’yi 0 yapar ve ZF = 1 olur, ama CF hâlâ 1’dir. ADD BL, 1 yazılsaydı CF bu ikinci toplamanın sonucunu gösterirdi.",
      ],
      code: kod(`
        org 100h
        mov al, 0F0h
        mov bl, 0FFh
        add al, 20h     ; AL = 10h, CF = 1
        inc bl          ; BL = 00h, ZF = 1, CF değişmez
        hlt`),
      denetim: sinav({ AL: 0x10, BL: 0, CF: 1, ZF: 1 }),
    },
  ],
  "asm8086.a05-sub": [
    {
      heading: "Para üstü ve yetmeyen para",
      paragraphs: [
        "Müşteri 100 lira verdi, tutar 65 lira. SUB farkı AL’ye yazar ve CF = 0 kalır: ödünç gerekmedi, para yetti. İkinci hesapta 40 liradan 65 çıkarılıyor. Sonuç E7h olur ve CF = 1, “ilk sayı küçüktü” der.",
        "E7h işaretsiz okununca 231, işaretli okununca −25’tir. Baytın kendisi hangisini kastettiğini söylemez. Eksik tutarı bulmak için önce CF’ye bakar, 1 ise sonucun işaretini değiştirirsin: 25 lira eksiktir.",
      ],
      code: kod(`
        org 100h
        mov al, 100
        sub al, 65      ; AL = 35, CF = 0
        mov bl, 40
        sub bl, 65      ; BL = E7h, CF = 1
        hlt`),
      denetim: sinav({ AL: 35, BL: 0xe7, CF: 1, SF: 1 }),
    },
  ],
  "asm8086.a05-neg": [
    {
      heading: "Farkın büyüklüğünü bulmak",
      paragraphs: [
        "İki sıcaklık arasındaki farkı eksi işareti olmadan istiyorsun. Çıkarma eksi sonuç verirse NEG onu artıya çevirir. JNS “sonuç eksi değilse atla” demektir; Koşullar bölümünde ayrıntılı göreceksin.",
        "5 − 12 işlemi F9h, yani −7 verir. SF = 1 olduğu için atlama yapılmaz ve NEG çalışır: AL = 7. Bu yöntem farkın −128 ile 127 arasına sığdığını varsayar.",
      ],
      code: kod(`
                org 100h
                mov al, 5
                sub al, 12      ; AL = F9h, SF = 1
                jns tamam
                neg al          ; AL = 7
        tamam:  hlt`),
      denetim: sinav({ AL: 7 }),
    },
  ],
  "asm8086.a08-cmp-test": [
    {
      heading: "TEST ile tek mi, çift mi?",
      paragraphs: [
        "Bir sayının en düşük biti 1 ise sayı tektir. TEST AL, 1 yalnız bu bite bakar, AL’yi değiştirmez. Sonuç 0 ise ZF = 1 olur ve sayı çifttir. JZ “ZF = 1 ise atla” demektir; atlamalar sonraki dersin konusudur.",
        "Aynı soruyu AND ile de sorabilirdin, ama AND sonucu AL’ye yazar ve asıl sayı kaybolur. CMP ile SUB arasındaki ilişki, TEST ile AND arasında da vardır: ilki yalnız bayrakları kurar.",
      ],
      code: kod(`
                org 100h
                mov al, 37
                mov bl, 0
                test al, 1
                jz son          ; çiftse atla
                mov bl, 1
        son:    hlt`),
      denetim: sinav({ AL: 37, BL: 1 }),
    },
  ],
  "asm8086.a09-jcxz-loopx": [
    {
      heading: "Boş listeye karşı JCXZ",
      paragraphs: [
        "LOOP önce CX’i azaltır, sonra 0 olup olmadığına bakar. CX başta 0 ise FFFFh olur ve gövde 65.536 kez çalışır. Öğe sayısı dışarıdan geliyorsa döngüden önce JCXZ yazmak bu hatayı önler.",
        "Programda liste boş kabul ediliyor. JCXZ doğrudan sona atlar ve toplam 0 kalır. CX = 0 satırını 3 yapıp izlersen gövdenin üç kez çalıştığını görürsün.",
      ],
      code: kod(`
                org 100h
                mov ax, 0
                mov cx, 0       ; öğe sayısı
                jcxz son
        tur:    add ax, 5
                loop tur
        son:    hlt`),
      denetim: sinav({ AX: 0, CX: 0 }),
    },
  ],
  "asm8086.a09-dongu-kaliplari": [
    {
      heading: "Aranan bulununca çıkmak",
      paragraphs: [
        "Kaç kez döneceğin belli değilse çıkış koşulunu kendin yazarsın. Bir kumbaraya her gün 7 lira konuyor. 50 liraya ulaşmak kaç gün sürer? Koşul turun sonunda denetlendiği için gövde en az bir kez çalışır.",
        "Yedi günde 49 lira olur, yetmez. Sekizinci günde 56 lira olur ve JB artık atlamaz. Hedef baştan 0 olsaydı bile program 1 gün derdi. Bu durum olabiliyorsa koşulu döngünün başına taşı.",
      ],
      code: kod(`
                org 100h
                mov al, 0       ; para
                mov bl, 0       ; gün
        tur:    add al, 7
                inc bl
                cmp al, 50
                jb tur
                hlt`),
      denetim: sinav({ AL: 56, BL: 8 }),
    },
  ],
  "asm8086.a13-adc-sbb": [
    {
      heading: "32 bitlik iki sayıyı toplamak",
      paragraphs: [
        "Bir sayaç 65.535’i geçince tek yazmaca sığmaz. Sayı iki parçaya bölünür: yüksek sözcük DX’te, düşük sözcük AX’te durur. Önce düşük parçalar ADD ile, sonra yüksek parçalar ADC ile toplanır.",
        "0001FFFFh + 00000002h işleminde düşük parça taşar ve 0001h kalır. ADC bu taşmayı yüksek parçaya ekler. Sonuç 00020001h olur. İkinci satırda da ADD yazılsaydı DX = 1 kalır, sonuç 65.536 eksik çıkardı.",
      ],
      code: kod(`
        org 100h
        mov dx, 0001h
        mov ax, 0FFFFh
        add ax, 2       ; AX = 0001h, CF = 1
        adc dx, 0       ; DX = 0002h
        hlt`),
      denetim: sinav({ DX: 2, AX: 1, CF: 0 }),
    },
  ],
  "asm8086.a15-movs-lods-stos": [
    {
      heading: "Okuyup değiştirerek kopyalamak",
      paragraphs: [
        "MOVSB baytı olduğu gibi taşır. Taşırken değiştirmek istiyorsan LODSB ile AL’ye al, işle, STOSB ile yaz. Program küçük harfleri büyük harfe çevirir: ASCII’de aralarındaki fark 20h’dir.",
        "SI ve DI’yi elle artırmadığına dikkat et; iki komut da kendi yazmacını ilerletir. CLD ilerleme yönünü belirler. LODSB, DS:SI’dan okur; STOSB, ES:DI’ye yazar. Bu örnekte DS ile ES aynıdır.",
      ],
      code: kod(`
                org 100h
                cld
                mov si, kaynak
                mov di, hedef
                mov cx, 3
        tur:    lodsb
                sub al, 20h
                stosb
                loop tur
                hlt
        kaynak: db "kod"
        hedef:  db 0, 0, 0`),
      denetim: sinav(
        { CX: 0 },
        { etiket: "hedef", degerler: [0x4b, 0x4f, 0x44] },
      ),
    },
  ],
  "asm8086.birlesik-bit-genis": [
    {
      heading: "Bir bayta iki bilgi sığdırmak",
      paragraphs: [
        "Saat 0–23 arasında olduğu için 5 bit, gün 0–6 arasında olduğu için 3 bit yeter. İkisi tek baytta saklanabilir: gün üst üç bitte, saat alt beş bitte.",
        "Paketlemek için gün 5 bit sola kaydırılır ve saatle OR yapılır. Açarken AND saatin bitlerini bırakır, SHR günü yerine indirir. Kaydırma sayısı 1’den büyük olduğu için 8086’da CL’ye yazılır.",
      ],
      code: kod(`
        org 100h
        mov al, 3       ; gün
        mov cl, 5
        shl al, cl      ; AL = 60h
        or al, 21       ; saat eklendi: AL = 75h
        mov bl, al
        and bl, 1Fh     ; BL = 21
        mov bh, al
        shr bh, cl      ; BH = 3
        hlt`),
      denetim: sinav({ AL: 0x75, BL: 21, BH: 3 }),
    },
  ],
  "asm8086.birlesik-yordam-dizi": [
    {
      heading: "En büyüğü bulan yordam",
      paragraphs: [
        "Yordamın bir sözleşmesi vardır: SI dizinin başını, CX öğe sayısını alır, sonuç AL’de döner. Çağıranın SI ve CX değerleri bozulmasın diye yordam onları yığına koyar ve ters sırayla geri alır.",
        "AL’ye 0 değil, ilk öğe konur. Bütün değerler eksi olsaydı 0 ile başlamak yanlış sonuç verirdi. Burada karşılaştırma işaretsizdir; işaretli sayılar için JBE yerine JLE gerekir.",
      ],
      code: kod(`
                org 100h
                mov si, dizi
                mov cx, 4
                call buyuk
                hlt
        buyuk:  push si
                push cx
                mov al, [si]
        tur:    cmp [si], al
                jbe gec
                mov al, [si]
        gec:    inc si
                loop tur
                pop cx
                pop si
                ret
        dizi:   db 12, 90, 7, 45`),
      denetim: sinav({ AL: 90, CX: 4 }),
    },
  ],
};
