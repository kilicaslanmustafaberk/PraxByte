/**
 * Assembly ile elektronik (0.9.6): dokuz devre. Devreler ve portlar PraxByte'ın modelidir; fiziksel donanım yoktur.
 * Programlar derslerin 8086 değerlendiricisinde (sim8086) çalışır; aynı kodlar NASM ile de çevrilerek sınanır.
 */
import { run } from "../lessons/sim8086.ts";

export const LED_PORTU = 0x80;
export const GIRIS_PORTU = 0x81;
export const BIRLER_PORTU = 0x82;
export const ONLAR_PORTU = 0x83;

export interface Yazis {
  port: number;
  deger: number;
}
export interface DevreSonucu {
  /** OUT komutlarının sırası. */
  yazilan: Yazis[];
  hata: { satir: number; metin: string } | null;
}
/** Programı verilen giriş okumalarıyla çalıştırır. Son okuma, program okudukça yinelenir. */
export function devreCalistir(
  kod: string,
  giris: readonly number[] = [0],
): DevreSonucu {
  const sira: [number, number][] = [];
  const r = run(
    kod.replace(/\r/g, "").split("\n"),
    Object.fromEntries(giris.map((v, i) => [`p:${GIRIS_PORTU}#${i}`, v])),
    {
      trace: false,
      stepLimit: 5000,
      onPort: (yon, port, genislik) => {
        if (yon === "OUT") sira.push([port, genislik]);
      },
    },
  );
  const kalan = new Map([...r.state.io.out].map(([p, l]) => [p, [...l]]));
  const yazilan = sira.flatMap(([port, genislik]) => {
    const v = kalan.get(port)?.shift();
    if (v === undefined) return [];
    return genislik === 16
      ? [
          { port, deger: v & 0xff },
          { port: (port + 1) & 0xffff, deger: (v >> 8) & 0xff },
        ]
      : [{ port, deger: v & 0xff }];
  });
  return {
    yazilan,
    hata: r.error ? { satir: r.error.line + 1, metin: r.error.message } : null,
  };
}
/** İlk `adet` yazmadan sonra portta duran bayt. Hiç yazılmadıysa 0. */
export const portDegeri = (
  l: readonly Yazis[],
  port: number,
  adet = l.length,
) =>
  l
    .slice(0, adet)
    .filter((y) => y.port === port)
    .at(-1)?.deger ?? 0;

export type DevreGorunumu = "led" | "trafik" | "gosterge" | "iki-gosterge";
export type DevreGirisi =
  | { tur: "yok" }
  /** Düğmenin art arda sekiz okunuşu. */
  | { tur: "okumalar"; ilk: number[] }
  /** Her anahtarın biti ve adı. */
  | { tur: "anahtar"; ilk: number; adlar: [number, string][] };
type Calistir = (giris?: readonly number[]) => Yazis[];
export interface Devre {
  id: string;
  ad: string;
  amac: string;
  gorunum: DevreGorunumu;
  /** Çıkış bitleri ve bağlı oldukları parça. */
  cikislar: [number, string][];
  giris: DevreGirisi;
  kod: string;
  aciklama: string[];
  /** Gerçek bir devrede ne farklı olurdu? */
  gercekte: string;
  gorevler: {
    metin: string;
    ipucu: string;
    cozum: string;
    sart: (calistir: Calistir) => boolean;
  }[];
}

const deger = (l: Yazis[], port = LED_PORTU) =>
  l.filter((y) => y.port === port).map((y) => y.deger);
const ayni = (a: number[], b: number[]) => a.join() === b.join();
const BAYTLAR = Array.from({ length: 16 }, (_, i) => i);
const LEDLER: [number, string][] = [0, 1, 2, 3, 4, 5, 6, 7].map((b) => [
  b,
  `LED ${b}`,
]);
const PARCA = "3Fh, 06h, 5Bh, 4Fh, 66h, 6Dh, 7Dh, 07h, 7Fh, 6Fh";
export const RAKAMLAR = [
  0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f,
];
const govde = (s: string) => `${s.replace(/^\n/, "").trimEnd()}\n`;

const KAPILAR = govde(`
org 100h
    in al, 81h
    mov bl, al
    and bl, 1           ; BL = S0
    mov bh, al
    shr bh, 1
    and bh, 1           ; BH = S1
    mov dl, bl
    and dl, bh          ; bit 0: S0 VE S1
    mov al, bl
    or al, bh
    shl al, 1
    or dl, al           ; bit 1: S0 VEYA S1
    mov al, bl
    xor al, bh
    shl al, 1
    shl al, 1
    or dl, al           ; bit 2: yalnız biri
    mov al, dl
    out 80h, al
    hlt
`);
const TEK_LED = govde(`
org 100h
    mov al, 00000001b   ; yalnız bit 0 bir
    out 80h, al         ; baytı 80h portuna yaz
    hlt
`);
const SEKIZ_LED = govde(`
org 100h
    mov al, 00000001b   ; ışık en sağdan başlar
    mov cx, 8           ; sekiz adım
adim:
    out 80h, al
    shl al, 1           ; yanan bit bir sola kayar
    loop adim
    hlt
`);
const BUTON = govde(`
org 100h
    mov cx, 8           ; düğmeyi sekiz kez oku
    xor bl, bl          ; BL = basış sayısı
    xor ah, ah          ; AH = önceki okuma
oku:
    in al, 81h
    and al, 00000001b   ; düğme bit 0'a bağlı
    cmp al, ah
    je ayni             ; durum değişmedi
    mov ah, al
    test al, al
    jz ayni             ; düğme bırakıldı, sayma
    inc bl              ; 0'dan 1'e geçiş: yeni basış
ayni:
    loop oku
    mov al, bl
    out 80h, al         ; sayıyı LED'lerde ikili göster
    hlt
`);
const ANAHTAR = govde(`
org 100h
    in al, 81h          ; anahtarların durumunu oku
    and al, 00001111b   ; yalnız dört anahtar bağlı
    out 80h, al
    hlt
`);
const GOSTERGE = govde(`
org 100h
    in al, 81h
    and al, 00001111b   ; 0-15 arası sayı
    cmp al, 9
    ja buyuk
    mov bx, parca
    xlat                ; AL = parca[AL]
    jmp yaz
buyuk:
    mov al, 01000000b   ; yalnız orta çizgi: "-"
yaz:
    out 82h, al
    hlt
parca: db ${PARCA}
`);
const TRAFIK = govde(`
org 100h
    mov si, 2           ; iki tur
tur:
    mov al, 00000001b   ; kırmızı
    out 80h, al
    mov al, 00000011b   ; kırmızı ve sarı: hazırlan
    out 80h, al
    mov al, 00000100b   ; yeşil
    out 80h, al
    mov al, 00000010b   ; sarı
    out 80h, al
    dec si
    jnz tur
    mov al, 00000001b   ; kırmızıda bitir
    out 80h, al
    hlt
`);
const SAYICI = govde(`
org 100h
    xor cl, cl          ; CL = sayaç
    mov bx, parca
say:
    mov al, cl
    aam                 ; AH = onlar, AL = birler
    xlat
    out 82h, al         ; birler basamağı
    mov al, ah
    xlat
    out 83h, al         ; onlar basamağı
    inc cl
    cmp cl, 13
    jb say              ; 00'dan 12'ye kadar
    hlt
parca: db ${PARCA}
`);
const PANEL = govde(`
org 100h
    in al, 81h
    mov bl, al
    xor dl, dl          ; DL = çıkış, başta her şey kapalı
    test bl, 00000100b  ; acil durdurma her şeyden önce
    jnz acil
    test bl, 00000001b  ; başlat açık mı?
    jz yaz
    test bl, 00000010b  ; kapak kapalı mı?
    jz kapak
    mov dl, 00000001b   ; motor
    jmp yaz
kapak:
    mov dl, 00000010b   ; uyarı: kapak açık
    jmp yaz
acil:
    mov dl, 00000100b   ; alarm
yaz:
    mov al, dl
    out 80h, al
    hlt
`);

export const DEVRELER: Devre[] = [
  {
    id: "tek-led",
    ad: "Tek LED",
    amac: "Bir baytın tek biti bir ışığı yakar.",
    gorunum: "led",
    cikislar: [[0, "LED"]],
    giris: { tur: "yok" },
    kod: TEK_LED,
    aciklama: [
      "80h portuna yazılan baytın her biti ayrı bir uca gider. LED bit 0'ın ucuna bağlı; bit 1 olunca uç yüksek gerilime çıkar ve LED'den akım geçer.",
      "Direnç akımı sınırlar. LED'in kendisi akımı sınırlamadığı için dirençsiz bağlanırsa aşırı ısınır ve bozulur.",
      "LED tek yönlü iletir: uzun bacak (anot) porta, kısa bacak (katot) toprağa bakar.",
    ],
    gercekte:
      "Port numarasını ve hangi bitin hangi uca gittiğini gerçek kartta devrenin tasarımı belirler. 80h bu modelin seçimidir.",
    gorevler: [
      {
        metin: "LED önce yansın, sonra sönsün.",
        ipucu: "Söndürmek için aynı porta bit 0'ı 0 olan bir bayt yaz.",
        cozum: TEK_LED.replace(
          "    hlt",
          "    mov al, 00000000b\n    out 80h, al\n    hlt",
        ),
        sart: (c) =>
          ayni(
            deger(c()).map((d) => d & 1),
            [1, 0],
          ),
      },
    ],
  },
  {
    id: "sekiz-led",
    ad: "Sekiz LED",
    amac: "Bir baytla sekiz ışığı birden yönetirsin; kaydırma ışığı yürütür.",
    gorunum: "led",
    cikislar: LEDLER,
    giris: { tur: "yok" },
    kod: SEKIZ_LED,
    aciklama: [
      "SHL bütün bitleri bir sola kaydırır. 00000001b, 00000010b olur ve ışık yandaki LED'e geçer.",
      "Her OUT portun önceki değerinin yerine geçer. Eski LED'i ayrıca söndürmek gerekmez.",
    ],
    gercekte:
      "İşlemci bu sekiz adımı gözün göremeyeceği kadar kısa sürede bitirir. Gerçek devrede adımların arasına bekleme koyulur; burada adımları sen oynatırsın.",
    gorevler: [
      {
        metin: "Sekiz LED'in hepsi aynı anda yansın.",
        ipucu:
          "Sekiz biti de 1 olan bayt 0FFh. Harfle başlayan sayının önüne 0 yazılır.",
        cozum: govde(`
org 100h
    mov al, 0FFh
    out 80h, al
    hlt
`),
        sart: (c) => deger(c()).includes(0xff),
      },
      {
        metin: "Işık soldan sağa yürüsün: önce LED 7, en son LED 0.",
        ipucu: "10000000b ile başla, SHL yerine SHR kullan.",
        cozum: SEKIZ_LED.replace("00000001b", "10000000b").replace(
          "shl",
          "shr",
        ),
        sart: (c) => ayni(deger(c()), [128, 64, 32, 16, 8, 4, 2, 1]),
      },
    ],
  },
  {
    id: "buton",
    ad: "Buton ve basış sayma",
    amac: "Düğmenin basılı kalmasını değil, basılma anını sayarsın.",
    gorunum: "led",
    cikislar: LEDLER.slice(0, 4),
    giris: { tur: "okumalar", ilk: [0, 1, 1, 0, 0, 1, 1, 0] },
    kod: BUTON,
    aciklama: [
      "Düğme basılıyken her okumada 1 gelir. Yalnız 0'dan 1'e geçiş sayılırsa uzun basış da bir kez sayılır. Buna yükselen kenar denir.",
      "Düğme bırakılınca uç boşta kalmasın diye bir direnç onu toprağa çeker (pull-down). Direnç olmasa okunan değer rastgele değişebilirdi.",
      "Gerçek düğmenin teması ilk anda titrer: 0, 1, 0, 1, 1 gibi. Program bunu iki basış sanar. Titreşimi elemek için birkaç okuma aynı kalınca durum kabul edilir (debounce).",
    ],
    gercekte:
      "Birçok kartta düğme ters bağlanır: basılınca 0, bırakılınca 1 okunur (pull-up). Program o zaman 1'den 0'a geçişi saymalıdır.",
    gorevler: [
      {
        metin:
          "Titreşimi ele: 1 ancak art arda iki okumada görülürse basış sayılsın.",
        ipucu:
          "İlk 1 okunduğunda hemen sayma. Önceki okumayı da sakla; iki okuma 1 ve basış daha sayılmamışsa BL'yi artır.",
        cozum: govde(`
org 100h
    mov cx, 8
    xor bl, bl          ; BL = basış sayısı
    xor ah, ah          ; AH = önceki okuma
    xor bh, bh          ; BH = bu basış sayıldı mı?
oku:
    in al, 81h
    and al, 00000001b
    jnz basili
    xor bh, bh          ; bırakıldı: yeni basışa hazır
    jmp sakla
basili:
    test ah, ah
    jz sakla            ; ilk 1: ikinci okumayı bekle
    test bh, bh
    jnz sakla           ; bu basış sayıldı
    inc bl
    mov bh, 1
sakla:
    mov ah, al
    loop oku
    mov al, bl
    out 80h, al
    hlt
`),
        sart: (c) =>
          (
            [
              [[0, 1, 0, 1, 1, 1, 0, 0], 1],
              [[0, 1, 1, 0, 0, 1, 1, 0], 2],
              [[0, 1, 0, 0, 1, 0, 0, 0], 0],
              [[0, 1, 1, 1, 1, 1, 1, 1], 1],
            ] as [number[], number][]
          ).every(([g, n]) => deger(c(g)).at(-1) === n),
      },
    ],
  },
  {
    id: "anahtar",
    ad: "Dört anahtar",
    amac: "Girişi okuyup doğrudan çıkışa verirsin; maskeyle yalnız bağlı bitleri alırsın.",
    gorunum: "led",
    cikislar: LEDLER.slice(0, 4),
    giris: {
      tur: "anahtar",
      ilk: 0b0101,
      adlar: [
        [3, "S3"],
        [2, "S2"],
        [1, "S1"],
        [0, "S0"],
      ],
    },
    kod: ANAHTAR,
    aciklama: [
      "IN, porttaki sekiz biti birden okur. Hiçbir şey bağlı olmayan uçlarda ne okunacağı belli değildir; AND bu bitleri sıfırlar.",
      "Anahtar düğmeden farklı olarak bırakıldığı yerde kalır. Bu yüzden geçişe değil, o anki duruma bakılır.",
    ],
    gercekte:
      "Gerçek program girişi sürekli okur. Buradaki program bir kez okuyup durur; anahtarı her değiştirdiğinde baştan çalıştırılır.",
    gorevler: [
      {
        metin: "LED'ler ters çalışsın: anahtar kapalıyken yansın.",
        ipucu: "XOR al, 00001111b yalnız dört biti ters çevirir.",
        cozum: ANAHTAR.replace(
          "    out 80h",
          "    xor al, 00001111b\n    out 80h",
        ),
        sart: (c) =>
          BAYTLAR.every((g) => (deger(c([g])).at(-1) ?? -1) === (~g & 15)),
      },
      {
        metin:
          "LED 0 yalnız S0 ile S1 birlikte açıkken yansın; öteki LED'ler sönük kalsın.",
        ipucu:
          "AND ile iki biti al, 3 ile karşılaştır. Sonuca göre 1 ya da 0 yaz.",
        cozum: govde(`
org 100h
    in al, 81h
    and al, 00000011b
    cmp al, 3
    mov al, 0           ; MOV bayrakları değiştirmez
    jne yaz
    mov al, 1
yaz:
    out 80h, al
    hlt
`),
        sart: (c) =>
          BAYTLAR.every(
            (g) => deger(c([g])).at(-1) === ((g & 3) === 3 ? 1 : 0),
          ),
      },
    ],
  },
  {
    id: "kapilar",
    ad: "Mantık kapıları",
    amac: "AND, OR ve XOR iki anahtarın durumundan bir sonuç üretir.",
    gorunum: "led",
    cikislar: [
      [0, "AND: ikisi de"],
      [1, "OR: en az biri"],
      [2, "XOR: yalnız biri"],
    ],
    giris: {
      tur: "anahtar",
      ilk: 0b01,
      adlar: [
        [1, "S1"],
        [0, "S0"],
      ],
    },
    kod: KAPILAR,
    aciklama: [
      "Mantık kapısı, girişlerindeki 0 ve 1 değerlerinden tek bir çıkış üretir. İki anahtarın dört durumunu deneyip LED'leri karşılaştır.",
      "AND, iki anahtarın art arda bağlanmasına benzer: akım ikisi de kapalıyken geçer. OR, yan yana bağlanmasına benzer: biri yeter.",
      "NOT kapısının tek girişi vardır ve değeri ters çevirir. AND ile NOT birleşince NAND olur; öteki kapıların hepsi NAND ile kurulabilir.",
    ],
    gercekte:
      "Kapılar transistörlerden yapılan küçük devrelerdir. İşlemcinin AND komutu da içeride her bit için böyle bir kapı kullanır; burada kapıyı komut taklit ediyor.",
    gorevler: [
      {
        metin: "Bit 3'e NAND ekle: S0 ile S1 birlikte açık değilse 1 olsun.",
        ipucu:
          "BL ile BH'yi AND'le, XOR al, 1 ile ters çevir, üç kez sola kaydırıp DL'ye ekle.",
        cozum: KAPILAR.replace(
          "    mov al, dl\n",
          `    mov al, bl
    and al, bh
    xor al, 1
    shl al, 1
    shl al, 1
    shl al, 1
    or dl, al           ; bit 3: NAND
    mov al, dl
`,
        ),
        sart: (c) =>
          BAYTLAR.slice(0, 4).every((g) => {
            const a = g & 1;
            const b = g >> 1;
            return (
              deger(c([g])).at(-1) ===
              ((a & b) | ((a | b) << 1) | ((a ^ b) << 2) | ((1 - (a & b)) << 3))
            );
          }),
      },
    ],
  },
  {
    id: "gosterge",
    ad: "Yedi parçalı gösterge",
    amac: "Sayının yanacak parçalarını tablodan bulursun.",
    gorunum: "gosterge",
    cikislar: [0, 1, 2, 3, 4, 5, 6].map((b) => [b, `${"abcdefg"[b]} parçası`]),
    giris: {
      tur: "anahtar",
      ilk: 5,
      adlar: [
        [3, "8"],
        [2, "4"],
        [1, "2"],
        [0, "1"],
      ],
    },
    kod: GOSTERGE,
    aciklama: [
      "Göstergede yedi ayrı LED vardır. 5 rakamı için a, f, g, c ve d yanar; bunların bitleri 6Dh baytını verir.",
      "XLAT, BX'teki tablonun AL sıradaki baytını AL'ye koyar. Rakam başına karşılaştırma yazmak gerekmez.",
      "Bu gösterge ortak katotludur: bütün katotlar toprağa bağlıdır ve parça 1 ile yanar.",
    ],
    gercekte:
      "Ortak anotlu göstergede parça 0 ile yanar. Aynı tablo orada NOT ile ters çevrilerek kullanılır.",
    gorevler: [
      {
        metin: "10 okununca çizgi yerine A harfi görünsün; 11-15 çizgi kalsın.",
        ipucu: "Tabloya on birinci bayt olarak 77h ekle ve sınırı 10 yap.",
        cozum: GOSTERGE.replace("cmp al, 9", "cmp al, 10").replace(
          "7Fh, 6Fh",
          "7Fh, 6Fh, 77h",
        ),
        sart: (c) =>
          BAYTLAR.every(
            (g) =>
              deger(c([g]), BIRLER_PORTU).at(-1) ===
              (g === 10 ? 0x77 : (RAKAMLAR[g] ?? 0x40)),
          ),
      },
    ],
  },
  {
    id: "trafik",
    ad: "Trafik lambası",
    amac: "Durumları sırayla gezersin; her durum bir bayttır.",
    gorunum: "trafik",
    cikislar: [
      [0, "kırmızı"],
      [1, "sarı"],
      [2, "yeşil"],
    ],
    giris: { tur: "yok" },
    kod: TRAFIK,
    aciklama: [
      "Lamba bir durum makinesidir: her an tek bir durumdadır ve sıradaki durum bellidir.",
      "Üç lamba tek baytta olduğu için durum tek OUT ile değişir. Ayrı ayrı yazılsaydı arada yanlış bir görüntü oluşabilirdi.",
    ],
    gercekte:
      "Her durum farklı süre bekler ve gerçek kavşakta kırmızı ile yeşilin birlikte yanmasını ayrı bir güvenlik devresi de engeller.",
    gorevler: [
      {
        metin:
          "Yeşilden sonra, sarı yanmadan önce yeşil iki kez sönüp yeniden yansın.",
        ipucu:
          "Yeşil (100b) ile sönük (000b) baytlarını sırayla ikişer kez yaz.",
        cozum: TRAFIK.replace(
          "    mov al, 00000010b   ; sarı",
          `${"    mov al, 0\n    out 80h, al\n    mov al, 00000100b\n    out 80h, al\n".repeat(2)}    mov al, 00000010b   ; sarı`,
        ),
        sart: (c) => {
          const l = deger(c()).join();
          return (
            l.startsWith("1,3,4,0,4,0,4,2,1") &&
            !deger(c()).some((d) => (d & 5) === 5)
          );
        },
      },
    ],
  },
  {
    id: "sayici",
    ad: "İki basamaklı sayıcı",
    amac: "Bir sayıyı onlar ve birler basamağına ayırıp iki göstergede sayarsın.",
    gorunum: "iki-gosterge",
    cikislar: [
      [0, "birler: 82h portu"],
      [1, "onlar: 83h portu"],
    ],
    giris: { tur: "yok" },
    kod: SAYICI,
    aciklama: [
      "AAM, AL'yi 10'a böler: bölüm AH'ye, kalan AL'ye gider. 12 için AH = 1, AL = 2 olur.",
      "XLAT yalnız AL'yi değiştirir; onlar basamağı AH'de beklerken bozulmaz.",
      "Birler ve onlar ayrı portlara yazılır. İki yazma arasında kısa bir an eski onlar basamağı görünür.",
    ],
    gercekte:
      "Çok basamaklı göstergelerde uç sayısını azaltmak için basamaklar tek hattı paylaşır ve sırayla çok hızlı yakılır (multiplexing). Göz hepsini birden yanıyor görür.",
    gorevler: [
      {
        metin: "12'den 00'a geri saysın.",
        ipucu:
          "CL'yi 12 ile başlat. DEC sonrası JNS, sonuç negatif olana kadar döner.",
        cozum: SAYICI.replace("xor cl, cl ", "mov cl, 12 ")
          .replace("inc cl", "dec cl")
          .replace(/ {4}cmp cl, 13\n/, "")
          .replace("jb say ", "jns say"),
        sart: (c) => {
          const l = c();
          const beklenen = Array.from({ length: 13 }, (_, i) => 12 - i);
          return (
            ayni(
              deger(l, BIRLER_PORTU),
              beklenen.map((n) => RAKAMLAR[n % 10] as number),
            ) &&
            ayni(
              deger(l, ONLAR_PORTU),
              beklenen.map((n) => RAKAMLAR[Math.floor(n / 10)] as number),
            )
          );
        },
      },
    ],
  },
  {
    id: "panel",
    ad: "Kontrol paneli",
    amac: "Birkaç girişi önem sırasıyla değerlendirip motoru güvenle yönetirsin.",
    gorunum: "led",
    cikislar: [
      [0, "motor"],
      [1, "uyarı"],
      [2, "alarm"],
    ],
    giris: {
      tur: "anahtar",
      ilk: 0b001,
      adlar: [
        [2, "Acil durdurma"],
        [1, "Kapak kapalı"],
        [0, "Başlat"],
      ],
    },
    kod: PANEL,
    aciklama: [
      "Acil durdurma ilk denetlenir. Sonraki koşullar ne olursa olsun motor çalışmaz.",
      "Çıkış DL'de hazırlanır ve en sonda bir kez yazılır. Böylece motor ucu denetim sırasında bir an bile açılmaz.",
      "Başlangıç değeri her şeyi kapalı tutar. Beklenmeyen bir durumda devre güvenli tarafta kalır.",
    ],
    gercekte:
      "Gerçek makinede acil durdurma yalnız yazılıma bırakılmaz; motorun akımını doğrudan kesen ayrı bir devredir. Teli kopunca da durduracak biçimde bağlanır.",
    gorevler: [
      {
        metin:
          "Acil durdurma açıkken alarmla birlikte uyarı lambası da yansın; öteki durumlar değişmesin.",
        ipucu: "Alarm baytında bit 1'i de 1 yap: 00000110b.",
        cozum: PANEL.replace("mov dl, 00000100b", "mov dl, 00000110b"),
        sart: (c) =>
          BAYTLAR.slice(0, 8).every(
            (g) =>
              deger(c([g])).at(-1) ===
              (g & 4 ? 6 : !(g & 1) ? 0 : g & 2 ? 1 : 2),
          ),
      },
    ],
  },
];

/** Başlangıç elektroniği: programcının bilmesi gereken kadar. */
export const KAVRAMLAR: [string, string][] = [
  [
    "Bit",
    "0 ya da 1 olabilen en küçük bilgidir. Devrede bir telin durumunu, programda baytın bir basamağını anlatır.",
  ],
  [
    "Dijital 0 ve 1",
    "Tel üzerindeki gerilim iki aralıktan birine düşer: düşükse 0, yüksekse 1 okunur. Aradaki değerler belirsizdir; devre onlardan uzak duracak biçimde kurulur.",
  ],
  [
    "Giriş ve çıkış",
    "Yön işlemciye göre söylenir. Düğme bilgi verdiği için giriştir ve IN ile okunur. LED işlemciden aldığı değeri gösterdiği için çıkıştır ve OUT ile yazılır.",
  ],
  [
    "Gerilim (volt)",
    "İki nokta arasındaki elektrik farkıdır. Akımı iten budur. Bu devrelerde 1, yaklaşık 5 voltu; 0, toprağı anlatır.",
  ],
  [
    "Akım (amper)",
    "Devreden geçen yük miktarıdır. LED birkaç miliamper ile yanar.",
  ],
  [
    "Direnç (ohm)",
    "Akımı sınırlar. Ohm yasası: akım = gerilim / direnç. 5 V'luk uçta 2 V harcayan LED için 330 ohm, yaklaşık 9 miliamper geçirir.",
  ],
  [
    "Toprak (GND)",
    "Bütün gerilimlerin ölçüldüğü ortak noktadır. Devre toprağa dönmezse akım geçmez.",
  ],
  [
    "Aktif yüksek, aktif düşük",
    "Parça 1 ile çalışıyorsa aktif yüksek, 0 ile çalışıyorsa aktif düşük denir. Programdaki maske buna göre yazılır.",
  ],
  [
    "Pull-up ve pull-down",
    "Boşta kalan girişi 1'e ya da 0'a çeken dirençtir. Düğme basılı değilken ne okunacağını belirler.",
  ],
  [
    "Titreşim (bounce)",
    "Düğmenin teması ilk milisaniyelerde birkaç kez açılıp kapanır. Program tek basışı birden çok basış sanabilir.",
  ],
  [
    "Port",
    "İşlemcinin dış dünyayla bayt alıp verdiği adrestir. 8086'da IN ve OUT ile kullanılır; bellek adresinden ayrıdır.",
  ],
];
