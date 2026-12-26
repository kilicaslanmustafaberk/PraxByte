/** Assembly uygulamaları (0.9.5): döndürmeyle bit sırası, sağlama baytı ve sıralı tabloda ikili arama. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_12: Uygulama[] = [
  {
    id: "asm8086.uygulama.ters-kablo",
    ad: "Ters takılmış gösterge kablosu",
    sure: "20–30 dakika",
    senaryo:
      "Sekiz lambalı bir göstergenin kablosu ters takılmış: en soldaki lamba en sağda yanıyor. Kabloyu sökmek için makineyi durdurmak gerekiyor. Lambalara gönderilen baytın bit sırasını programda ters çevireceksin.",
    hedefler: [
      "Kaydırmada dışarı çıkan bitin elde bayrağına (CF) geçtiğini kullanmak",
      "Döndürme komutuyla elde bayrağını başka yazmaca almak",
      "Aynı işi sekiz kez döngüyle yapmak",
    ],
    dersler: [
      ["asm8086.a12-kaydirma", "Kaydırma komutları"],
      ["asm8086.a12-dondurme", "Döndürme komutları"],
      ["asm8086.a09-loop", "LOOP ile sayaçlı döngü"],
    ],
    ornekler: [
      {
        ad: "Soldan iki lamba",
        giris: "11000000b",
        cikis: "BL = 00000011b (3)",
      },
    ],
    adimlar: [
      {
        ad: "Bir bit taşı",
        gorev:
          "AL'yi bir sola kaydır; düşen bit CF'ye geçer. CF'yi BL'ye sağdan değil soldan sokan döndürmeyi seç.",
        ipuclari: [
          "SHL AL, 1 en soldaki biti CF'ye atar.",
          "RCR BL, 1 CF'yi BL'nin en soluna koyar ve ötekileri sağa iter.",
        ],
      },
      {
        ad: "Sekiz kez yinele",
        gorev: "Aynı iki komutu CX ile sekiz kez çalıştır.",
        ipuclari: [
          "LOOP bayrakları değiştirmez; yine de iki komut art arda durmalı.",
        ],
      },
      {
        ad: "Sonucu sakla",
        gorev: "Ters çevrilmiş baytı sonuc etiketine yaz.",
        ipuclari: ["mov [sonuc], bl"],
      },
    ],
    baslangic: kod(`
        org 100h
        mov al, [lamba]
        mov bl, 0
        ; AL'nin bitlerini ters sırayla BL'ye taşı
        mov [sonuc], bl
        hlt
lamba:  db 11000000b
sonuc:  db 0`),
    hatalar: [
      {
        hata: "Bayt hiç değişmeden çıkıyor",
        neden:
          "SHL ile RCL birlikte kullanılmış. İkisi de sola ilerler; bitler aynı sırayla taşınır. Biri sola, öteki sağa olmalı.",
      },
      {
        hata: "RCR yerine ROR kullanmak",
        neden:
          "ROR yalnız BL'nin kendi bitlerini döndürür; AL'den düşen biti almaz.",
      },
      {
        hata: "Araya ADD gibi bir komut koymak",
        neden:
          "ADD elde bayrağını değiştirir ve taşıdığın bit kaybolur. Araya bir şey gerekiyorsa MOV gibi bayraklara dokunmayan komut seç.",
      },
    ],
    sinirlar: [
      "Bütün lambalar sönük (0) ya da yanık (255)",
      "Kendisiyle aynı kalan desen: 10000001b",
    ],
    cozum: kod(`
        org 100h
        mov al, [lamba]
        mov bl, 0
        mov cx, 8
don:    shl al, 1           ; soldaki bit CF'ye
        rcr bl, 1           ; CF soldan BL'ye
        loop don
        mov [sonuc], bl
        hlt
lamba:  db 11000000b
sonuc:  db 0`),
    alternatif: {
      ad: "Her biti maskeyle taşımak",
      kod: kod(`
        org 100h
        mov al, [lamba]
        mov bl, 0
        mov ah, 1           ; AL'de bakılan bit, sağdan sola
        mov bh, 10000000b   ; BL'de yazılacak bit, soldan sağa
don:    test al, ah
        jz gec
        or bl, bh
gec:    shl ah, 1
        shr bh, 1
        jnz don
        mov [sonuc], bl
        hlt
lamba:  db 11000000b
sonuc:  db 0`),
      fark: "Her bit açıkça denetlenir; bitleri ters çevirmek yerine karışık bir sıraya dizmek gerekirse yalnız BH'nin değerleri değişir. Komut sayısı daha çoktur ve atlama içerir.",
    },
    oz: [
      "10110000b değerini önce kâğıtta ters çevirip sonucu karşılaştırdım.",
      "RCR ile ROR'un farkını söyleyebiliyorum.",
      "Programı kendi çıktısıyla yeniden çalıştırınca ilk değere döndüğünü gördüm.",
    ],
    denetim: [
      {
        ad: "Soldan iki lamba",
        yazmac: { BL: 3 },
        bellek: { etiket: "sonuc", degerler: [3] },
      },
      {
        ad: "Karışık desen",
        veri: { etiket: "lamba", satir: "lamba: db 10110010b" },
        bellek: { etiket: "sonuc", degerler: [77] },
      },
      {
        ad: "Aynı kalan desen",
        veri: { etiket: "lamba", satir: "lamba: db 10000001b" },
        bellek: { etiket: "sonuc", degerler: [129] },
      },
      {
        ad: "Hepsi yanık",
        veri: { etiket: "lamba", satir: "lamba: db 255" },
        bellek: { etiket: "sonuc", degerler: [255] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.saglama-bayti",
    ad: "Telsizden gelen ileti bozuldu mu?",
    sure: "25–35 dakika",
    senaryo:
      "Bir orman gözlem kulesi sıcaklık iletilerini telsizle yolluyor. Parazit yüzünden bazen bir bayt değişiyor. Gönderen, iletinin sonuna bütün baytların toplamını sıfır yapan bir denetim baytı koyuyor. Alıcıda iletinin sağlam olup olmadığını bulacaksın.",
    hedefler: [
      "Baytları 8 bitte toplayıp taşan kısmı bilerek atmak",
      "Toplamı sıfırlayan baytın nasıl seçildiğini anlamak",
      "Sonucu bayrağa bakarak karara çevirmek",
    ],
    dersler: [
      ["asm8086.a04-bayraklar", "Durum bayrakları"],
      ["asm8086.a05-neg", "NEG ile işaret değiştirme"],
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
    ],
    ornekler: [
      {
        ad: "Sağlam ileti",
        giris: "200, 100, 15 ve denetim baytı 197",
        cikis: "Toplam 512 = 2 × 256, AL = 0, DL = 1",
      },
    ],
    adimlar: [
      {
        ad: "Topla",
        gorev:
          "Dört baytı AL içinde topla. 255'i aşan kısım kendiliğinden atılır; burada istediğimiz de budur.",
        ipuclari: ["add al, [si] ve inc si", "CX = 4 ile LOOP"],
      },
      {
        ad: "Karar ver",
        gorev: "AL sıfırsa DL'ye 1, değilse 0 koy.",
        ipuclari: [
          "INC ve LOOP'tan sonra sıfır bayrağı artık toplamı anlatmaz.",
          "cmp al, 0 bayrakları yeniden kurar.",
        ],
      },
      {
        ad: "Gönderen tarafı",
        gorev:
          "Denetim baytının nasıl bulunduğunu düşün: ilk üç baytın toplamının işaret değiştirmişi.",
        ipuclari: [
          "200 + 100 + 15 = 315; 8 bitte 59 kalır.",
          "NEG 59'u 197 yapar: 59 + 197 = 256.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov si, ileti
        mov cx, 4
        mov al, 0
        mov dl, 0
        ; baytları topla, toplam 0 ise DL = 1
        hlt
ileti:  db 200, 100, 15, 197`),
    hatalar: [
      {
        hata: "Sağlam ileti bozuk görünüyor",
        neden:
          "Toplam AX içinde 16 bit tutulmuş ve 512 çıkmış. Denetim yalnız alt bayta bakar.",
      },
      {
        hata: "Bozuk ileti sağlam görünüyor",
        neden:
          "LOOP'tan sonra doğrudan JZ yazılmış. O bayrağı son INC kurdu; toplamla ilgisi yok.",
      },
      {
        hata: "Denetimi kesin güvence sanmak",
        neden:
          "İki bayt birbirini götürecek biçimde bozulursa toplam yine 0 olur. Yer değiştiren baytlar da yakalanmaz.",
      },
    ],
    sinirlar: [
      "Bütün baytlar 0",
      "Tek baytta bir birimlik bozulma",
      "Yer değiştiren iki bayt bu yöntemle yakalanmaz.",
    ],
    cozum: kod(`
        org 100h
        mov si, ileti
        mov cx, 4
        mov al, 0
        mov dl, 0
don:    add al, [si]
        inc si
        loop don
        cmp al, 0
        jne bitti
        mov dl, 1
bitti:  hlt
ileti:  db 200, 100, 15, 197`),
    alternatif: {
      ad: "Denetim baytını yeniden hesaplamak",
      kod: kod(`
        org 100h
        mov si, ileti
        mov cx, 3
        mov al, 0
        mov dl, 0
don:    add al, [si]
        inc si
        loop don
        neg al              ; olması gereken denetim baytı
        cmp al, [si]        ; gelenle aynı mı?
        jne bitti
        mov dl, 1
bitti:  mov al, 0
        hlt
ileti:  db 200, 100, 15, 197`),
      fark: "Gönderenin yaptığı hesabı yineler ve sonucu gelen baytla karşılaştırır. Aynı kod gönderen tarafta da kullanılabilir. Yalnız denetlemek için toplamın sıfır olduğuna bakmak daha kısadır.",
    },
    oz: [
      "Bir baytı bir artırınca DL'nin 0 olduğunu gördüm.",
      "8 bitte taşan kısmın neden sorun olmadığını açıklayabiliyorum.",
      "Bu yöntemin yakalayamadığı bir bozulma örneği verebiliyorum.",
    ],
    denetim: [
      { ad: "Sağlam ileti", yazmac: { DL: 1, AL: 0 } },
      {
        ad: "Bir bayt değişmiş",
        veri: { etiket: "ileti", satir: "ileti: db 200, 101, 15, 197" },
        yazmac: { DL: 0 },
      },
      {
        ad: "Hepsi sıfır",
        veri: { etiket: "ileti", satir: "ileti: db 0, 0, 0, 0" },
        yazmac: { DL: 1 },
      },
      {
        ad: "Denetim baytı bozuk",
        veri: { etiket: "ileti", satir: "ileti: db 1, 2, 3, 6" },
        yazmac: { DL: 0 },
      },
    ],
  },
  {
    id: "asm8086.uygulama.ikili-arama",
    ad: "Sıralı dolapta anahtarı bulma",
    sure: "35–45 dakika",
    senaryo:
      "Bir spor salonunun kart okuyucusu, kart numarasını küçükten büyüğe sıralı bir tabloda arıyor. Tablo büyüdükçe baştan sona bakmak kapıyı geciktirmeye başlamış. Her adımda kalan bölümü yarıya indirerek arayacaksın.",
    hedefler: [
      "Aranan bölümü iki sınırla izlemek",
      "Orta öğenin sırasından bellek adresine geçmek",
      "Bulunamayan değerde döngüyü doğru bitirmek",
    ],
    dersler: [
      ["asm8086.a08-karar-kaliplari", "Karar kalıpları"],
      ["asm8086.a11-dizi-erisimi", "Dizilerde eleman erişimi"],
      ["asm8086.a12-kaydirma", "Kaydırma komutları"],
    ],
    ornekler: [
      {
        ad: "Kart tabloda",
        giris: "120, 245, 310, 478, 512, 660, 905 içinde 660",
        cikis: "DI = 5",
      },
      {
        ad: "Kart yok",
        giris: "aynı tabloda 300",
        cikis: "DI = FFFFh",
      },
    ],
    adimlar: [
      {
        ad: "Sınırları kur",
        gorev:
          "CX aranan bölümün ilk sırası, DX son sırasından bir sonrası olsun: başta 0 ve 7. CX, DX'e ulaşınca bölüm boştur.",
        ipuclari: ["cmp cx, dx ve jae yok"],
      },
      {
        ad: "Ortaya bak",
        gorev:
          "Ortadaki sırayı bul ve o öğeyi oku. Öğeler sözcük olduğu için adreste sıra ikiyle çarpılır.",
        ipuclari: [
          "DI = (CX + DX) / 2; 2'ye bölmek için shr di, 1",
          "BX = DI × 2, sonra cmp ax, [tablo + bx]",
        ],
      },
      {
        ad: "Yarıyı at",
        gorev:
          "Aranan daha büyükse CX'i ortanın bir sonrasına, küçükse DX'i ortaya getir.",
        ipuclari: [
          "Kart numaraları işaretsizdir: JA ve JB.",
          "Büyükse mutlaka DI + 1; yoksa bölüm küçülmeyebilir.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov ax, [aranan]
        mov cx, 0           ; ilk sıra
        mov dx, 7           ; son sıradan bir sonrası
        mov di, 0FFFFh      ; bulunamadı
        ; bölümü yarıya indirerek ara
        hlt
tablo:  dw 120, 245, 310, 478, 512, 660, 905
aranan: dw 660`),
    hatalar: [
      {
        hata: "Program bitmiyor",
        neden:
          "Aranan büyükken CX'e DI konmuş. Bölümde tek öğe kalınca orta yine aynı yere düşer; DI + 1 gerekir.",
      },
      {
        hata: "Yanlış öğe okunuyor",
        neden:
          "Sıra numarası doğrudan adrese eklenmiş. Her öğe 2 bayt olduğu için sırayı ikiyle çarp.",
      },
      {
        hata: "Bulunamayınca son bakılan sıra dönüyor",
        neden:
          "DI hem orta hem sonuç olarak kullanılıyor. Bölüm boşalınca DI'ye FFFFh yaz.",
      },
    ],
    sinirlar: [
      "İlk ve son öğe",
      "Bütün öğelerden küçük ya da büyük kart",
      "Tablo sıralı değilse bu yöntem yanlış sonuç verir.",
    ],
    cozum: kod(`
        org 100h
        mov ax, [aranan]
        mov cx, 0           ; ilk sıra
        mov dx, 7           ; son sıradan bir sonrası
ara:    cmp cx, dx
        jae yok
        mov di, cx
        add di, dx
        shr di, 1           ; orta sıra
        mov bx, di
        shl bx, 1           ; öğe başına 2 bayt
        cmp ax, [tablo + bx]
        je bitti
        ja sagda
        mov dx, di          ; sol yarı kalır
        jmp ara
sagda:  mov cx, di
        inc cx              ; sağ yarı kalır
        jmp ara
yok:    mov di, 0FFFFh
bitti:  hlt
tablo:  dw 120, 245, 310, 478, 512, 660, 905
aranan: dw 660`),
    alternatif: {
      ad: "Baştan sona bakmak, geçince durmak",
      kod: kod(`
        org 100h
        mov ax, [aranan]
        mov di, 0
        mov bx, 0
ara:    cmp ax, [tablo + bx]
        je bitti
        jb yok              ; sıralı tabloda artık bulunamaz
        inc di
        add bx, 2
        cmp di, 7
        jb ara
yok:    mov di, 0FFFFh
bitti:  hlt
tablo:  dw 120, 245, 310, 478, 512, 660, 905
aranan: dw 660`),
      fark: "Yedi öğede fark önemsizdir ve kod daha kısadır. Bin öğede bu yol bin karşılaştırmaya kadar çıkar; yarıya bölerek arama en çok on karşılaştırma yapar.",
    },
    oz: [
      "İlk, son ve tabloda olmayan kartla denedim.",
      "Yedi öğede en çok kaç karşılaştırma yapıldığını saydım.",
      "Tablonun neden sıralı olması gerektiğini söyleyebiliyorum.",
    ],
    denetim: [
      { ad: "Kart tabloda", yazmac: { DI: 5 } },
      {
        ad: "İlk kart",
        veri: { etiket: "aranan", satir: "aranan: dw 120" },
        yazmac: { DI: 0 },
      },
      {
        ad: "Son kart",
        veri: { etiket: "aranan", satir: "aranan: dw 905" },
        yazmac: { DI: 6 },
      },
      {
        ad: "Arada olmayan kart",
        veri: { etiket: "aranan", satir: "aranan: dw 300" },
        yazmac: { DI: 0xffff },
      },
      {
        ad: "Hepsinden büyük kart",
        veri: { etiket: "aranan", satir: "aranan: dw 65000" },
        yazmac: { DI: 0xffff },
      },
    ],
  },
];
