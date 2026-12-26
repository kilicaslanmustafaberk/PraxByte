/** Assembly uygulamaları (0.9.5): iki boyutlu tabloda adres hesabı ve sınırda kalan toplama. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_13: Uygulama[] = [
  {
    id: "asm8086.uygulama.otel-odalari",
    ad: "Otelin oda panosu",
    sure: "25–35 dakika",
    senaryo:
      "Resepsiyondaki eski bilgisayar, üç katın dörder odasını bellekte art arda 12 bayt olarak tutuyor: 0 boş, 1 dolu. Görevli kat ve oda sırasını yazınca odanın durumunu ve o katta kaç boş oda kaldığını göstereceksin. Eski program hangi kat yazılırsa yazılsın birinci katı okuyor.",
    hedefler: [
      "Satır ve sütundan bellekteki sırayı hesaplamak",
      "Dörtle çarpmayı kaydırmayla yapmak",
      "Satır başı ile sütunu iki ayrı yazmaçta tutmak",
    ],
    dersler: [
      ["asm8086.a09-loop", "LOOP ile sayaçlı döngü"],
      ["asm8086.a11-adresleme-modlari", "Adresleme biçimleri"],
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
      ["asm8086.a12-kaydirma", "Kaydırma komutları"],
    ],
    ornekler: [
      {
        ad: "İkinci katın üçüncü odası",
        giris: "kat = 1, oda = 2",
        cikis: "AL = 0 (boş), DL = 3 (katta üç boş oda)",
      },
    ],
    adimlar: [
      {
        ad: "Satır başını bul",
        gorev: "Kat sırasını 4 ile çarpıp BX'e koy; her katta dört oda var.",
        ipuclari: [
          "Sıralar 0'dan başlar: ikinci katın sırası 1'dir.",
          "SHL BX, 1 komutunu iki kez yazmak BX'i 4 ile çarpar.",
        ],
      },
      {
        ad: "Odayı oku",
        gorev: "Oda sırasını SI'ya al ve tablodan durumu AL'ye oku.",
        ipuclari: [
          "[odalar+bx+si] adresi satır başı ile sütunu toplar.",
          "Oda bir bayttır; SI'ya geçirmeden önce üst yarısını sıfırla.",
        ],
      },
      {
        ad: "Boşları say",
        gorev:
          "BX'i değiştirmeden SI'yı 0'dan 3'e gezdir; 0 olanları DL'de say.",
        ipuclari: ["cmp byte [odalar+bx+si], 0"],
      },
    ],
    baslangic: kod(`
        org 100h
        mov bx, 0           ; hep birinci kat
        mov al, [oda]
        mov ah, 0
        mov si, ax
        mov al, [odalar+bx+si]
        mov dl, 0           ; kattaki boş oda sayısı
        hlt
kat:    db 1
oda:    db 2
odalar: db 1,1,0,1, 0,0,0,1, 1,1,1,1`),
    hatalar: [
      {
        hata: "Kat ile odayı doğrudan toplamak",
        neden:
          "1. sıradaki katın 2. sıradaki odası 3. bayt olur; oysa önünde koca bir kat, yani dört bayt daha vardır. Kat önce 4 ile çarpılır.",
      },
      {
        hata: "Oda sırasını AL'den SI'ya taşımak",
        neden:
          "SI 16 bitlik, AL 8 bitliktir; MOV iki boyutu karıştırmaz. AH'yi sıfırlayıp AX'i taşı.",
      },
      {
        hata: "Sayarken BX'i artırmak",
        neden:
          "Satır başı kaybolur ve son odadan sonra öteki katın odaları sayılır.",
      },
    ],
    sinirlar: [
      "İlk katın ilk odası ve son katın son odası",
      "Hiç boş odası olmayan kat",
    ],
    cozum: kod(`
        org 100h
        mov bl, [kat]
        mov bh, 0
        shl bx, 1
        shl bx, 1           ; BX = kat * 4
        mov al, [oda]
        mov ah, 0
        mov si, ax
        mov al, [odalar+bx+si]
        mov dl, 0
        mov si, 0
        mov cx, 4
don:    cmp byte [odalar+bx+si], 0
        jne dolu
        inc dl
dolu:   inc si
        loop don
        hlt
kat:    db 1
oda:    db 2
odalar: db 1,1,0,1, 0,0,0,1, 1,1,1,1`),
    alternatif: {
      ad: "Dolu odaları toplayıp dörtten çıkarmak",
      kod: kod(`
        org 100h
        mov al, 4
        mul byte [kat]      ; AX = 4 * kat
        mov bx, ax
        mov dl, 4
        mov si, 3
don:    sub dl, [odalar+bx+si]
        dec si
        jns don             ; SI eksiye düşünce dur
        mov al, [oda]
        mov ah, 0
        mov si, ax
        mov al, [odalar+bx+si]
        hlt
kat:    db 1
oda:    db 2
odalar: db 1,1,0,1, 0,0,0,1, 1,1,1,1`),
      fark: "Dolu odalar 1 olduğu için karşılaştırma yapmadan çıkarılır; döngüde tek atlama kalır. Tabloya 2 (temizlikte) gibi yeni bir durum eklenirse bu hesap bozulur, ilk çözüm ise doğru saymayı sürdürür.",
    },
    oz: [
      "Üçüncü katın dördüncü odasının kaçıncı bayt olduğunu kâğıtta buldum.",
      "Kat başına beş oda olsaydı neyin değişeceğini söyleyebiliyorum.",
      "BX ile SI'nın görevlerini karıştırmadan anlatabiliyorum.",
    ],
    denetim: [
      { ad: "İkinci katın üçüncü odası", yazmac: { AL: 0, DL: 3 } },
      {
        ad: "İlk oda",
        veri: { etiket: "kat", satir: "kat: db 0" },
        yazmac: { AL: 0, DL: 1 },
      },
      {
        ad: "Boş odası olmayan kat",
        veri: { etiket: "kat", satir: "kat: db 2" },
        yazmac: { AL: 1, DL: 0 },
      },
      {
        ad: "Son oda",
        veri: { etiket: "oda", satir: "oda: db 3" },
        yazmac: { AL: 1, DL: 3 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.ses-yukseltme",
    ad: "Ses yükseltilince çıkan cızırtı",
    sure: "20–30 dakika",
    senaryo:
      "Bir ses kartı deneyinde her ses örneği 0 ile 255 arasında bir bayttır. Sesi yükseltmek için bütün örneklere aynı sayı ekleniyor. Yüksek örneklerde toplam 255'i aşınca bayt başa dönüyor ve hoparlör cızırdıyor. Sınırı aşan örnekleri 255'te tutacak, kaç örneğin kırpıldığını sayacaksın.",
    hedefler: [
      "8 bitlik toplamın sığmadığını elde bayrağından anlamak",
      "Sonucu sınır değerinde tutmak",
      "Diziyi yerinde değiştirmek",
    ],
    dersler: [
      ["asm8086.a04-bayraklar", "Durum bayrakları"],
      ["asm8086.a08-karar-kaliplari", "Karar kalıpları"],
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
    ],
    ornekler: [
      {
        ad: "İki örnek sınırı aşıyor",
        giris: "100, 200, 155, 250 ve kazanç 100",
        cikis: "200, 255, 255, 255 ve DL = 2",
      },
    ],
    adimlar: [
      {
        ad: "Taşmayı gör",
        gorev:
          "Başlangıç kodunu çalıştır ve 200 + 100 yerine belleğe ne yazıldığına bak.",
        ipuclari: ["300 - 256 = 44"],
      },
      {
        ad: "Sınırda tut",
        gorev: "Toplamdan hemen sonra elde bayrağına bak; 1 ise AL'yi 255 yap.",
        ipuclari: [
          "JNC, elde yokken atlar.",
          "Tam 255 taşma değildir; CF 0 kalır.",
        ],
      },
      {
        ad: "Kırpılanları say",
        gorev: "255'e çekilen her örnek için DL'yi bir artır.",
        ipuclari: ["Sayacı yalnız AL'yi değiştirdiğin yerde artır."],
      },
    ],
    baslangic: kod(`
        org 100h
        mov si, 0
        mov cx, 4
        mov dl, 0           ; kırpılan örnek sayısı
don:    mov al, [ornek+si]
        add al, [kazanc]    ; sığmazsa başa döner
        mov [ornek+si], al
        inc si
        loop don
        hlt
kazanc: db 100
ornek:  db 100, 200, 155, 250`),
    hatalar: [
      {
        hata: "Toplamı CMP AL, 255 ile denetlemek",
        neden:
          "AL hiçbir zaman 255'i aşamaz; taşınca zaten başa dönmüştür. Bilgi yalnız elde bayrağında durur.",
      },
      {
        hata: "Bayrağa INC SI komutundan sonra bakmak",
        neden:
          "INC elde bayrağını değiştirmez ama araya başka bir toplama girerse bilgi kaybolur. Kararı toplamanın hemen ardından ver.",
      },
      {
        hata: "JO kullanmak",
        neden:
          "OF işaretli taşmayı bildirir. Ses örnekleri işaretsizdir; 100 + 100 işaretli olarak taşar ama bayta sığar.",
      },
    ],
    sinirlar: [
      "Toplamın tam 255 olması kırpma sayılmaz",
      "Kazanç 0 iken hiçbir örnek değişmemeli",
    ],
    cozum: kod(`
        org 100h
        mov si, 0
        mov cx, 4
        mov dl, 0
don:    mov al, [ornek+si]
        add al, [kazanc]
        jnc yaz             ; sığdıysa dokunma
        mov al, 255
        inc dl
yaz:    mov [ornek+si], al
        inc si
        loop don
        hlt
kazanc: db 100
ornek:  db 100, 200, 155, 250`),
    alternatif: {
      ad: "Atlamasız kırpma: eldeyi maskeye çevirmek",
      kod: kod(`
        org 100h
        mov si, 0
        mov cx, 4
        mov dl, 0
don:    mov al, [ornek+si]
        add al, [kazanc]
        sbb ah, ah          ; elde varsa AH = 0FFh, yoksa 0
        or al, ah           ; 0FFh ile OR her baytı 255 yapar
        sub dl, ah          ; 0FFh çıkarmak 1 eklemektir
        mov [ornek+si], al
        inc si
        loop don
        hlt
kazanc: db 100
ornek:  db 100, 200, 155, 250`),
      fark: "SBB AH, AH eldeyi bütün bitleri 0 ya da 1 olan bir bayta çevirir; her örnekte aynı komutlar çalışır. Okuması daha zordur, bu yüzden açıklama satırı gerekir. Döngüde koşullu atlamanın pahalı olduğu yerlerde kullanılır.",
    },
    oz: [
      "200 + 100 toplamının neden 44 olarak yazıldığını açıklayabiliyorum.",
      "155 + 100 sonucunun kırpılmadan 255 olduğunu gördüm.",
      "CF ile OF arasındaki farkı bu örnekle anlatabiliyorum.",
    ],
    denetim: [
      {
        ad: "İki örnek sınırı aşıyor",
        yazmac: { DL: 2 },
        bellek: { etiket: "ornek", degerler: [200, 255, 255, 255] },
      },
      {
        ad: "Kazanç yok",
        veri: { etiket: "kazanc", satir: "kazanc: db 0" },
        yazmac: { DL: 0 },
        bellek: { etiket: "ornek", degerler: [100, 200, 155, 250] },
      },
      {
        ad: "En büyük kazanç",
        veri: { etiket: "kazanc", satir: "kazanc: db 255" },
        yazmac: { DL: 4 },
        bellek: { etiket: "ornek", degerler: [255, 255, 255, 255] },
      },
      {
        ad: "Sessiz örnekler",
        veri: { etiket: "ornek", satir: "ornek: db 0, 1, 154, 156" },
        yazmac: { DL: 1 },
        bellek: { etiket: "ornek", degerler: [100, 101, 254, 255] },
      },
    ],
  },
];
