/** Meslek görevi (0.9.5): Gömülü sistem geliştiricisi. Şirket, kişi ve veriler uydurmadır; portlar sanaldır. */
import { kod, type Uygulama } from "./tip.ts";

const sicaklik = (...l: number[]) => l.map((x) => x & 0xff);

export const IS_ASM: Uygulama[] = [
  {
    id: "asm8086.uygulama.is-soguk-depo",
    ad: "Soğuk hava deposunda yanlış alarm",
    sure: "35–50 dakika",
    senaryo:
      "Dondurulmuş gıda deposundaki kart, sıcaklığı bir algılayıcıdan okuyup alarmı yönetiyor. Kapı her açıldığında alarm çalıyor ve çalışanlar artık onu dikkate almıyor. Yazılımı sen düzelteceksin.",
    is: {
      rol: "Gömülü sistem geliştiricisi",
      yer: "Kutup Soğutma · Donanım ekibi",
      kimden: "Saha mühendisi",
      ileti:
        "Merhaba. Kapı birkaç saniye açık kalınca tek bir okuma yükseliyor, alarm hemen çalıyor. Gerçek arızada sıcaklık yüksek kalır. Üç okuma art arda sınırı aşarsa çalsın, yoksa sussun. Sıcaklık eksi değer olarak geliyor; geçen sürümde birisi bunu kaçırmıştı.",
      kabul: [
        "80h portundan art arda 8 sıcaklık okunur; her okumadan sonra 81h portuna 0 ya da 1 yazılır.",
        "Sınır −15 °C. −15’in kendisi normaldir, daha sıcağı sınırı aşar.",
        "Alarm (1), art arda üçüncü sıcak okumada başlar ve sıcaklık normale dönene kadar sürer.",
        "Normal bir okuma sayımı sıfırlar.",
      ],
      teslim:
        "Alarm artık art arda üç sıcak okumadan sonra çalıyor; tek okumalık yükselişte susuyor. Karşılaştırmayı işaretli yaptım, eksi ve artı sıcaklıkları denedim. Yazılım yalnız sanal portlarla denendi; gerçek kartta algılayıcıyla ayrıca sınanmalı.",
    },
    hedefler: [
      "İki tümleyenli (eksi olabilen) değeri doğru karşılaştırmak",
      "Art arda gelen olayları saymak ve sayımı sıfırlamak",
      "Her turda tam bir okuma ve bir yazma yapmak",
    ],
    dersler: [
      ["asm8086.a08-cmp-test", "CMP ve TEST"],
      ["asm8086.a08-atlamalar", "JMP ve koşullu atlamalar"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      {
        ad: "Kapı bir kez açılıyor, sonra gerçek arıza",
        giris: "−18, −12, −18, −12, −11, −10, −16, −18",
        cikis: "0, 0, 0, 0, 0, 1, 0, 0",
      },
    ],
    adimlar: [
      {
        ad: "Tabloyu çıkar",
        gorev: "Örnekteki sekiz okuma için sıcak sayısını ve alarmı elle yaz.",
        ipuclari: ["Sayım: 0, 1, 0, 1, 2, 3, 0, 0. Alarm yalnız 3’te 1 olur."],
      },
      {
        ad: "Karşılaştırmayı düzelt",
        gorev:
          "Eski kod JA kullanıyor. −18 ile −15’in onaltılık karşılıklarına bakıp neyin yanlış gittiğini bul; +5 dereceyi de dene.",
        ipuclari: [
          "−18 = EEh, −15 = F1h, +5 = 05h. İşaretsiz okuyunca 05h en küçüktür ve “soğuk” sayılır.",
          "İşaretli karşılaştırmada büyükse atlayan komut JG’dir.",
        ],
      },
      {
        ad: "Art arda say",
        gorev:
          "Sıcak okumada BL’yi bir artır, normal okumada sıfırla. Sayaç 3’ten ileri gitmesin.",
        ipuclari: [
          "Sayacı 3’te tutmazsan çok uzun bir arızada taşıp 0’a döner ve alarm susar.",
        ],
      },
      {
        ad: "Alarmı yaz",
        gorev: "Her turun sonunda 81h portuna 0 ya da 1 gönder.",
        ipuclari: [
          "AL’yi yeni değerle doldurmadan önce sıcaklıkla işin bitmiş olmalı.",
          "Döngüyü CX ve LOOP ile sekiz kez döndür.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov cx, 8
oku:    in al, 80h
        cmp al, -15
        ja sicak
        mov al, 0
        jmp yaz
sicak:  mov al, 1
yaz:    out 81h, al
        loop oku
        hlt`),
    hatalar: [
      {
        hata: "+5 derecede alarm çalmıyor",
        neden:
          "JA işaretsiz karşılaştırır. 05h, F1h’den küçük olduğu için sıcak okuma soğuk sayılır.",
      },
      {
        hata: "Alarm toplam üç sıcak okumada çalıyor",
        neden:
          "Normal okumada sayaç sıfırlanmamış. Gün boyunca açılıp kapanan kapı yine yanlış alarm üretir.",
      },
      {
        hata: "Bir turda iki kez IN çalıştırmak",
        neden:
          "Her IN yeni bir okuma alır. Karar bir sıcaklığa, kayıt başka bir sıcaklığa göre verilir.",
      },
    ],
    sinirlar: [
      "Tam −15 °C",
      "Sıfırın üstündeki sıcaklık",
      "Üçten uzun süren arıza",
    ],
    cozum: kod(`
        org 100h
        mov cx, 8
        mov bl, 0
oku:    in al, 80h
        cmp al, -15
        jg sicak
        mov bl, 0
        jmp yaz
sicak:  cmp bl, 3
        jae yaz
        inc bl
yaz:    mov al, 0
        cmp bl, 3
        jb gonder
        mov al, 1
gonder: out 81h, al
        loop oku
        hlt`),
    alternatif: {
      ad: "Son üç okumayı bitlerde tutmak",
      kod: kod(`
        org 100h
        mov cx, 8
        mov bl, 0
oku:    in al, 80h
        shl bl, 1
        cmp al, -15
        jle normal
        or bl, 1
normal: and bl, 7
        mov al, 0
        cmp bl, 7
        jne gonder
        mov al, 1
gonder: out 81h, al
        loop oku
        hlt`),
      fark: "Her bit bir okumayı gösterir; üçü de 1 ise alarm çalar. Sayacı sınırlamak gerekmez. “Son beş okumanın dördü” gibi yeni bir kural gelirse geçmiş elde hazırdır.",
    },
    oz: [
      "JA ile JG’nin hangi sıcaklıkta farklı karar verdiğini söyleyebiliyorum.",
      "Tam −15 °C’yi ayrıca denedim.",
      "Sanal portla denemenin gerçek kartta denemek olmadığını notuma yazdım.",
    ],
    denetim: [
      {
        ad: "Kapı açılması ve gerçek arıza",
        giris: {
          no: 0x80,
          degerler: sicaklik(-18, -12, -18, -12, -11, -10, -16, -18),
        },
        port: { no: 0x81, degerler: [0, 0, 0, 0, 0, 1, 0, 0] },
      },
      {
        ad: "Sıfırın üstünde süren arıza",
        giris: { no: 0x80, degerler: sicaklik(5, 6, 8, 10, 12, 12, 9, 4) },
        port: { no: 0x81, degerler: [0, 0, 1, 1, 1, 1, 1, 1] },
      },
      {
        ad: "Tam sınırda",
        giris: {
          no: 0x80,
          degerler: sicaklik(-15, -15, -15, -15, -14, -14, -15, -14),
        },
        port: { no: 0x81, degerler: [0, 0, 0, 0, 0, 0, 0, 0] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.is-sayac-paneli",
    ad: "Üretim bandının sayaç paneli",
    sure: "35–50 dakika",
    senaryo:
      "Paketleme bandındaki göstergede iki basamaklı sayaç var. Ürün geçtikçe artması gerekirken aynı ürünü birkaç kez sayıyor ve 9'dan sonra anlamsız bir işaret gösteriyor. Panelin yazılımını sen düzelteceksin.",
    is: {
      rol: "Gömülü sistem geliştiricisi",
      yer: "Çınar Otomasyon · Panel ekibi",
      kimden: "Üretim şefi",
      ileti:
        "Göz, önünde ürün varken 1 veriyor, geçince 0. Ürün yavaş geçince panel iki üç artıyor; bir ürün bir kez sayılmalı. Gösterge her yarım baytı bir rakam olarak yazıyor, yani 10 için 10h bekliyor. Bizimki 0Ah yolluyor, ekranda çizgi çıkıyor.",
      kabul: [
        "80h portundan 8 okuma alınır; her okumadan sonra sayaç 81h portuna yazılır.",
        "Sayaç yalnız 0'dan 1'e geçişte artar. Başlangıçta önceki durum 0 sayılır.",
        "Sayaç 8'den başlar ve göstergeye paketli BCD olarak gider: 9'dan sonra 10h gelir.",
        "Okunan değerin yalnız en düşük biti anlamlıdır.",
      ],
      teslim:
        "Sayaç artık yalnız ürün göze girdiği anda artıyor; bekleyen ürün yeniden sayılmıyor. Toplamadan sonra DAA ile onluk düzeltme yaptım, 9'dan sonra 10 görünüyor. Yalnız sanal portlarla denendi. Gözün titreşip arka arkaya 0 ve 1 vermesi bu yazılımla süzülmüyor; gerçek bantta bakılmalı.",
    },
    hedefler: [
      "Durumu değil, durum değişimini saymak",
      "Paketli BCD toplamak",
      "Gereksiz bitleri maskelemek",
    ],
    dersler: [
      ["asm8086.a18-duzeltme", "DAA ve düzeltme komutları"],
      ["asm8086.a12-mantik", "AND, OR, XOR ve NOT"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      {
        ad: "Yavaş geçen iki ürün",
        giris: "0, 1, 1, 0, 1, 1, 1, 0",
        cikis: "08h, 09h, 09h, 09h, 10h, 10h, 10h, 10h",
      },
    ],
    adimlar: [
      {
        ad: "Geçişi bul",
        gorev:
          "Örnekteki sekiz okumanın hangilerinde 0'dan 1'e geçildiğini işaretle.",
        ipuclari: [
          "İkinci ve beşinci okuma. Ötekilerde ürün ya bekliyor ya da yok.",
        ],
      },
      {
        ad: "Öncekini sakla",
        gorev:
          "Her turda önceki okumayı bir yazmaçta tut. Önceki 0, yeni 1 ise say.",
        ipuclari: [
          "AND AL, 1 ile öteki bitleri sil.",
          "Yeni değer saklandıktan sonra karşılaştırırsan geçiş hiç görülmez; önce karşılaştır.",
        ],
      },
      {
        ad: "Onluk düzelt",
        gorev:
          "Sayacı AL içinde bir artır ve göstergenin beklediği biçime getir.",
        ipuclari: [
          "DAA yalnız AL üzerinde ve toplamanın hemen ardından çalışır.",
          "INC elde bayrağını değiştirmez; DAA'dan önce ADD AL, 1 kullan.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov cx, 8
        mov bl, 8
oku:    in al, 80h
        cmp al, 1
        jne yaz
        inc bl
yaz:    mov al, bl
        out 81h, al
        loop oku
        hlt`),
    hatalar: [
      {
        hata: "Bekleyen ürün her okumada sayılıyor",
        neden:
          "Yalnız o anki değere bakılmış. Ürünün yeni geldiğini anlamak için önceki okuma da gerekir.",
      },
      {
        hata: "9'dan sonra 0Ah gidiyor",
        neden:
          "Toplamadan sonra DAA yok; ikilik sayı gösterge için onluk değildir.",
      },
      {
        hata: "DAA'dan sonra sayaç değişmiyor",
        neden:
          "Toplama BL üzerinde yapılmış. DAA yalnız AL'yi düzeltir; sayacı AL'ye al, sonra geri koy.",
      },
    ],
    sinirlar: [
      "İlk okumada ürün var",
      "Okumanın üst bitleri dolu",
      "Hiç ürün geçmiyor",
    ],
    cozum: kod(`
        org 100h
        mov cx, 8
        mov bl, 8
        mov bh, 0
oku:    in al, 80h
        and al, 1
        mov dl, al
        cmp al, bh
        jbe yaz
        mov al, bl
        add al, 1
        daa
        mov bl, al
yaz:    mov bh, dl
        mov al, bl
        out 81h, al
        loop oku
        hlt`),
    alternatif: {
      ad: "Geçişi mantık işlemiyle bulmak",
      kod: kod(`
        org 100h
        mov cx, 8
        mov bl, 8
        mov bh, 0
oku:    in al, 80h
        and al, 1
        mov ah, bh
        mov bh, al
        not ah
        and al, ah
        add al, bl
        daa
        mov bl, al
        out 81h, al
        loop oku
        hlt`),
      fark: "“Yeni 1 ve eski 0” koşulu 1 ya da 0 üretir ve doğrudan sayaca eklenir; koşullu atlama kalmaz. İlk yazımda ise karar daha açık okunur.",
    },
    oz: [
      "Durum ile durum değişimi arasındaki farkı örnekle gösterebiliyorum.",
      "09h'den 10h'ye geçişte DAA'nın ne eklediğini biliyorum.",
      "Gerçek göstergede denenmeyen kısmı notuma yazdım.",
    ],
    denetim: [
      {
        ad: "Yavaş geçen iki ürün",
        giris: { no: 0x80, degerler: [0, 1, 1, 0, 1, 1, 1, 0] },
        port: {
          no: 0x81,
          degerler: [0x08, 0x09, 0x09, 0x09, 0x10, 0x10, 0x10, 0x10],
        },
      },
      {
        ad: "İlk okumada ürün, üst bitler dolu",
        giris: {
          no: 0x80,
          degerler: [0x81, 0x80, 0x03, 0x02, 0xff, 0xfe, 1, 1],
        },
        port: {
          no: 0x81,
          degerler: [0x09, 0x09, 0x10, 0x10, 0x11, 0x11, 0x12, 0x12],
        },
      },
      {
        ad: "Boş bant",
        giris: { no: 0x80, degerler: [0, 0, 0, 0, 0, 0, 0, 0] },
        port: { no: 0x81, degerler: [8, 8, 8, 8, 8, 8, 8, 8] },
      },
    ],
  },
  {
    id: "asm8086.uygulama.is-trafik-lambasi",
    ad: "Yanlış sırada yanan trafik lambası",
    sure: "30–45 dakika",
    senaryo:
      "Okul önündeki yaya geçidinin lambası kırmızıdan doğrudan yeşile geçiyor ve düğmeye kimse basmadan sarıya dönüyor. Kart sana sanal port modeliyle geldi; durum geçişlerini sen düzelteceksin.",
    is: {
      rol: "Gömülü sistem geliştiricisi",
      yer: "Yaman Sinyalizasyon · Kavşak ekibi",
      kimden: "Saha sorumlusu",
      ileti:
        "Sürücüler hazırlanamıyor: kırmızıdan sonra kırmızı ile sarının birlikte yanması gerekir. Bir de yaya yokken trafik boşuna duruyor. Yeşil, düğmeye basılana kadar kalsın; basılınca önce sarı, sonra kırmızı gelsin.",
      kabul: [
        "Program sekiz adım çalışır. Her adımda önce lamba 80h portuna yazılır, sonra düğme 81h portundan okunur.",
        "Bit 0 kırmızı, bit 1 sarı, bit 2 yeşildir. İlk durum kırmızıdır.",
        "Sıra: kırmızı, kırmızı ile sarı, yeşil, sarı, kırmızı.",
        "Yeşil, düğme okuması 1 olana kadar kalır. Öteki durumlar düğmeyi beklemez.",
        "Düğmenin yalnız en düşük biti anlamlıdır.",
      ],
      teslim:
        "Kırmızı ile yeşil arasına kırmızı-sarı durumunu ekledim; yeşil artık düğmeyi bekliyor. Basılı tutulan düğmeyi, hiç basılmayan düğmeyi ve üst bitleri dolu okumayı denedim. Durum süreleri bu programda yok; gerçek kartta her adımın bekleme süresi ayrıca ayarlanmalı.",
    },
    hedefler: [
      "Sıralı bir işi durum makinesi olarak kurmak",
      "Girişe yalnız ilgili durumda bakmak",
      "Çıkışı tek baytla değiştirmek",
    ],
    dersler: [
      ["asm8086.a08-atlamalar", "Koşullu atlamalar"],
      ["asm8086.a12-mantik", "AND, OR, XOR ve NOT"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      {
        ad: "Beşinci adımda basılan düğme",
        giris: "0, 0, 0, 0, 1, 0, 0, 0",
        cikis: "1, 3, 4, 4, 4, 2, 1, 3",
      },
    ],
    adimlar: [
      {
        ad: "Durumları çiz",
        gorev:
          "Dört durumu ve aralarındaki okları kâğıda çiz. Hangi okun düğmeye bağlı olduğunu işaretle.",
        ipuclari: [
          "Kırmızı 1, kırmızı-sarı 3, yeşil 4, sarı 2 baytıdır.",
          "Yalnız yeşilden sarıya giden ok düğmeyi bekler.",
        ],
      },
      {
        ad: "Eksik durumu ekle",
        gorev: "Kırmızıdan sonra kırmızı ile sarıyı birlikte yak.",
        ipuclari: ["Durum 1 ise 3, durum 3 ise 4 yap."],
      },
      {
        ad: "Düğmeyi doğru yerde oku",
        gorev:
          "Her adımda düğmeyi oku ama sonucunu yalnız yeşil yanarken kullan.",
        ipuclari: [
          "AND AL, 1 yalnız düğmenin bitini bırakır.",
          "Yeşilde ve bit 0 ise durumu değiştirmeden döngüye dön.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov cx, 8
        mov bl, 1           ; durum: kırmızı
adim:   mov al, bl
        out 80h, al
        in al, 81h
        cmp bl, 1
        je yesil
        cmp bl, 4
        je sari
        mov bl, 1
        jmp devam
yesil:  mov bl, 4
        jmp devam
sari:   mov bl, 2
devam:  loop adim
        hlt`),
    hatalar: [
      {
        hata: "Yeşil hiç bitmiyor",
        neden:
          "Okunan bayt 1 ile karşılaştırılmış. Üst bitler doluysa basılı düğme 1 değil 81h okunur; önce AND ile maskele.",
      },
      {
        hata: "Kırmızı da düğmeyi bekliyor",
        neden:
          "Düğme denetimi bütün durumların önüne konmuş. Yalnız yeşil durumunun içinde olmalı.",
      },
      {
        hata: "Kırmızı ile yeşil birlikte yanıyor",
        neden:
          "Yeni lamba OR ile eklenmiş, eskisi söndürülmemiş. Yeni durumu bütün bayt olarak yaz.",
      },
    ],
    sinirlar: [
      "Düğme baştan sona basılı",
      "Düğmeye hiç basılmıyor",
      "Okumanın üst bitleri dolu",
    ],
    cozum: kod(`
        org 100h
        mov cx, 8
        mov bl, 1           ; durum: kırmızı
adim:   mov al, bl
        out 80h, al
        in al, 81h
        cmp bl, 1
        je hazir
        cmp bl, 3
        je yesil
        cmp bl, 4
        je bekle
        mov bl, 1           ; sarıdan kırmızıya
        jmp devam
hazir:  mov bl, 3
        jmp devam
yesil:  mov bl, 4
        jmp devam
bekle:  test al, 1          ; düğmeye basıldı mı?
        jz devam
        mov bl, 2
devam:  loop adim
        hlt`),
    alternatif: {
      ad: "Sıradaki durumu tablodan okumak",
      kod: kod(`
        org 100h
        mov cx, 8
        mov bx, 1
adim:   mov al, bl
        out 80h, al
        in al, 81h
        test al, 1
        jnz gec
        cmp bl, 4
        je devam
gec:    mov bl, [sonraki + bx]
devam:  loop adim
        hlt
sonraki: db 1, 3, 1, 4, 2`),
      fark: "Geçişler koddan veriye taşınır: yeni bir durum eklemek için tabloya bir bayt yazmak yeter. Tablo durumun kendi değeriyle dizinlendiği için kullanılmayan 0 sırası da kırmızıya gider.",
    },
    oz: [
      "Dört durumu ve geçişlerini ezberden çizebiliyorum.",
      "Düğmenin neden yalnız yeşilde önemli olduğunu açıklayabiliyorum.",
      "Üst bitleri dolu bir okumayla denedim.",
    ],
    denetim: [
      {
        ad: "Beşinci adımda basılan düğme",
        giris: { no: 0x81, degerler: [0, 0, 0, 0, 1, 0, 0, 0] },
        port: { no: 0x80, degerler: [1, 3, 4, 4, 4, 2, 1, 3] },
      },
      {
        ad: "Basılı tutulan düğme, üst bitler dolu",
        giris: {
          no: 0x81,
          degerler: [0xff, 0x81, 0xff, 0x81, 0xff, 0x81, 0xff, 0x81],
        },
        port: { no: 0x80, degerler: [1, 3, 4, 2, 1, 3, 4, 2] },
      },
      {
        ad: "Hiç basılmayan düğme",
        giris: {
          no: 0x81,
          degerler: [0xfe, 0xfe, 0xfe, 0xfe, 0xfe, 0xfe, 0xfe, 0xfe],
        },
        port: { no: 0x80, degerler: [1, 3, 4, 4, 4, 4, 4, 4] },
      },
    ],
  },
];
