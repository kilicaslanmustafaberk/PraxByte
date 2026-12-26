/** Tek sorusu olan ya da hiç sorusu olmayan derslere ek sorular (0.9.4). */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const a = tahminKur("asm8086", "");
const yer = (y: string) => `Program durunca ${y} kaç olur?`;

export const ASM_TEKLI: TahminSorusu[] = [
  a(
    "int-iki-kez",
    "a16-int",
    "Orta",
    `
        mov word [180h], ekle   ; 60h × 4 = 180h
        mov [182h], cs
        mov ax, 5
        int 60h
        int 60h
        hlt
ekle:   add ax, 10
        iret`,
    ["25", "15", "5", "20"],
    "INT 60h tablodaki yordama gider, IRET çağrıdan sonraki komuta döner. IRET bayrakları geri yükler ama AX’e dokunmaz; iki çağrı 20 ekler.",
    yer("AX"),
  ),
  a(
    "into-elde",
    "a16-int",
    "Zor",
    `
        mov word [10h], tasma   ; tip 4 × 4 = 10h
        mov [12h], cs
        mov bl, 0
        mov al, 0FFh
        add al, 1
        into
        hlt
tasma:  mov bl, 9
        iret`,
    ["0", "9", "1", "0FFh"],
    "Toplam 00h olur ve CF = 1’dir. İşaretli okuyuşta −1 + 1 = 0 doğru sonuçtur, yani OF = 0. INTO yalnız OF’ye baktığı için yordam çalışmaz.",
    yer("BL"),
  ),
  a(
    "kesmede-yigin",
    "a16-kesme",
    "Zor",
    `
        mov word [180h], bak    ; 60h × 4 = 180h
        mov [182h], cs
        mov sp, 1000h
        int 60h
        hlt
bak:    mov ax, sp
        iret`,
    ["0FFAh", "0FFEh", "0FFCh", "1000h"],
    "Kesmeye girerken yığına bayraklar, CS ve IP konur: üç sözcük, 6 bayt. 1000h − 6 = 0FFAh. IRET üçünü de geri alır.",
    yer("AX"),
  ),
  a(
    "movzx-yerine",
    "a17-sinir",
    "Orta",
    `
        mov ax, 1234h
        mov al, 0F0h
        mov ah, 0       ; 8086'da movzx yok
        hlt`,
    ["0F0h", "0FFF0h", "12F0h", "1200h"],
    "Üst yarıyı 0 yapmak, işaretsiz baytı sözcüğe genişletir. İşaretli genişletme isteseydin CBW 0FFF0h verirdi.",
    yer("AX"),
  ),
  a(
    "olculen-boy",
    "a17-yonerge",
    "Orta",
    `
        mov cx, BOY
        hlt
dizi:   dw 5, 6, 7
BOY     equ $ - dizi`,
    ["6", "3", "7", "18"],
    "$ - dizi bayt sayar: üç sözcük 3 × 2 = 6 bayttır. Öge sayısı gerekiyorsa sonuç 2’ye bölünür.",
    yer("CX"),
  ),
  a(
    "komuttaki-sayi",
    "a17-makine",
    "Orta",
    `
        mov ax, [komut + 1]
        hlt
komut:  db 0B8h, 2Ch, 01h   ; bir MOV AX, sayı komutu`,
    ["012Ch", "2C01h", "0B82Ch", "01h"],
    "0B8h işlem kodundan sonra 16 bitlik sayı gelir. Düşük bayt önce yazıldığı için 2C 01 baytları 012Ch, yani 300 okunur.",
    yer("AX"),
  ),
  a(
    "kilidi-almak",
    "a19-eszaman",
    "Orta",
    `
        mov byte [200h], 0   ; kilit boş
        mov al, 1
        xchg al, [200h]
        cmp al, 0
        jne son
        mov bl, 9            ; korunan bölüm
son:    mov cl, [200h]
        hlt`,
    ["1", "0", "9", "2"],
    "XCHG tek adımda eski 0 değerini AL’ye alır ve kilide 1 yazar. Kilit alınmıştır; geri 0 yazılana kadar dolu kalır.",
    yer("CL"),
  ),
  a(
    "iki-kez-xor",
    "a01-mantik-temeli",
    "Orta",
    `
        mov al, 5Ah
        xor al, 0Fh   ; ÖZEL VEYA: bitler farklıysa 1
        xor al, 0Fh
        hlt`,
    ["5Ah", "55h", "0", "0Fh"],
    "ÖZEL VEYA, maskede 1 olan bitleri ters çevirir. Aynı maske ikinci kez uygulanınca bitler eski hâline döner.",
    yer("AL"),
  ),
  a(
    "kesmeyle-bcd",
    "birlesik-ileri",
    "Zor",
    `
        mov word [180h], arttir
        mov [182h], cs
        mov al, 08h
        int 60h
        int 60h
        int 60h
        hlt
arttir: add al, 1
        daa
        iret`,
    ["11h", "0Bh", "10h", "17h"],
    "Yordam BCD sayacı bir artırır: 08h, 09h, 10h, 11h. DAA olmasaydı 0Bh kalırdı.",
    yer("AL"),
  ),
];

const h = hataKur("asm8086");
export const ASM_TEKLI_HATA: HataSorusu[] = [
  h(
    "kesmeden-ret",
    "a16-int",
    "Zor",
    "mantik",
    "Kesme yordamından dönünce SP başlangıçtaki 1000h değerinde olsun.",
    `
        mov word [180h], isle   ; 60h × 4 = 180h
        mov [182h], cs
        mov sp, 1000h
        int 60h
        hlt
isle:   mov bl, 7
        ret`,
    7,
    "SP = 1000h",
    ["        iret", "        ret 2", "        hlt"],
    [
      "RET yalnız IP’yi alır; CS ile bayraklar yığında kalır.",
      "BL kesme yordamında değiştirilemez.",
      "INT 60h yığına hiçbir şey koymaz.",
    ],
    "INT üç sözcük koyar: bayraklar, CS, IP. IRET üçünü de geri alır. RET ile program sürüyor gibi görünür, ama her kesmede yığında 4 bayt kalır.",
  ),
];

const c = tahminKur("cpp", "Ekrana ne yazılır?");
export const CPP_TEKLI: TahminSorusu[] = [
  c(
    "metinde-biriktir",
    "c20-cpp23",
    "Orta",
    `
#include <iostream>
#include <sstream>

int main() {
    std::ostringstream s;
    s << 12 << '-' << 5;
    std::cout << s.str().size();
}`,
    ["4", "3", "7", "12-5"],
    "ostringstream yazılanları ekrana göndermeden metinde biriktirir. Metin “12-5” olur; dört karakterdir.",
  ),
  c(
    "bos-olabilen-sonuc",
    "c20-cpp23",
    "Orta",
    `
#include <iostream>
#include <optional>

std::optional<int> ikiKat(int x) {
    if (x < 0) return std::nullopt;
    return x * 2;
}

int main() {
    std::cout << ikiKat(4).value_or(1) << ' ' << ikiKat(-4).value_or(1);
}`,
    ["8 1", "8 -8", "1 1", "8 0"],
    "İlk çağrı değer taşır, value_or onu verir. İkincisi boştur; yedek değer 1 yazılır. optional hatanın nedenini söylemez; C++23’te bunun için std::expected vardır.",
  ),
  c(
    "blok-aciklama",
    "c00-derleme",
    "Kolay",
    `
std::cout << "A";
/* std::cout << "B";
std::cout << "C"; */
std::cout << "D";`,
    ["AD", "ABCD", "ACD", "A"],
    "/* ile */ arasındaki her şey açıklamadır; birden çok satır sürebilir. B ve C programa girmez.",
  ),
];

const hc = hataKur("cpp");
export const CPP_TEKLI_HATA: HataSorusu[] = [
  hc(
    "virgulle-oku",
    "c02-cin",
    "Orta",
    "mantik",
    "Girilen iki sayının farkını yaz. Giriş 9 4 olunca 5 çıkmalı.",
    `
int a = 0, b = 0;
std::cin >> a, b;
std::cout << a - b;`,
    2,
    "5",
    ["std::cin >> a >> b;", "std::cin >> b >> a;", "std::cin >> a + b;"],
    [
      "Virgülden sonraki b okunmaz; her değişken için ayrı >> gerekir.",
      "İki sayı tek satırda girilemez.",
      "a ile b ayrı satırlarda tanımlanmalıdır.",
    ],
    "Virgül burada ayrı bir işleçtir: önce a okunur, sonra b hiçbir şey yapmadan değerlendirilir. b 0 kalır ve sonuç 9 çıkar. Derleyici yalnız uyarı verir.",
    { girdi: "9 4\n" },
  ),
  hc(
    "metinden-sayiya",
    "c08-derleyici-iletileri",
    "Kolay",
    "derleme",
    "12 ile 3’ün toplamını yaz.",
    `
int a = "12";
int b = 3;
std::cout << a + b;`,
    1,
    "15",
    ["int a = 12;", 'std::string a = "12";', "int a = '12';"],
    [
      "Tırnak içindeki 12 metindir; int değişkene konamaz.",
      "a adı zaten kullanılmıştır.",
      "int en çok tek basamak saklar.",
    ],
    "İletide “cannot initialize a variable of type 'int'” geçer. Önce türlere bak: solda int, sağda metin vardır.",
  ),
];

const s = tahminKur("tsql", "Sorgunun sonucu nedir?");
export const SQL_TEKLI: TahminSorusu[] = [
  s(
    "varsayilanli-sutun",
    "t10-alter-table-ve-drop",
    "Orta",
    `
ALTER TABLE Uye ADD Puan int NOT NULL DEFAULT 5;
SELECT SUM(Puan) FROM Uye;`,
    ["15", "5", "0", "NULL"],
    "Tabloda üç üye var. NOT NULL sütun DEFAULT ile eklenince eski satırlar da varsayılan değeri alır: 3 × 5 = 15.",
  ),
  s(
    "bire-cok",
    "t10-iliski-turleri-ve-er",
    "Orta",
    `
SELECT COUNT(KategoriId), COUNT(DISTINCT KategoriId)
FROM Urun;`,
    ["7, 3", "8, 3", "3, 3", "7, 7"],
    "Yabancı anahtar “çok” tarafında, yani Urun tablosunda durur ve tekrarlanabilir. Kategorisi olan yedi ürün üç kategoriye dağılır; NULL sayılmaz.",
  ),
];
