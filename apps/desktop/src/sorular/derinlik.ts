/** Kendi sorusu olmayan ya da tek sorusu olan derslere ek tahmin soruları (0.9.4). */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const c = tahminKur("cpp", "Ekrana ne yazılır?");
const a = tahminKur("asm8086", "");
const s = tahminKur("tsql", "Sorgunun sonucu nedir?");
const yer = (y: string) => `Program durunca ${y} kaç olur?`;

export const ASM_DERIN: TahminSorusu[] = [
  a(
    "ilk-iskelet",
    "a00-egitim-ortami",
    "Kolay",
    `
        org 100h
        mov ax, 5
        mov bx, ax
        mov ax, 9
        hlt`,
    ["5", "9", "14", "100h"],
    "ORG yalnız adresleri belirler, çalışan bir komut değildir. BX, AX’in o andaki değerini aldı; AX sonradan değişse de BX değişmez.",
    yer("BX"),
  ),
  a(
    "ortak-bitler",
    "a01-mantik-temeli",
    "Orta",
    `
        mov al, 1100b
        and al, 1010b  ; VE: iki bit de 1 ise 1
        hlt`,
    ["1000b", "1110b", "0110b", "0010b"],
    "AND, iki sayıda da 1 olan bitleri bırakır. Yalnız 3. bit ikisinde de 1’dir. 1110b OR’un, 0110b XOR’un sonucudur.",
    yer("AL"),
  ),
  a(
    "iki-yol-tek-bayt",
    "a10-segment-ofset",
    "Zor",
    `
        mov ax, 1000h
        mov ds, ax
        mov byte [10h], 7
        mov ax, 1001h
        mov ds, ax
        mov bl, [0]
        hlt`,
    ["7", "0", "10h", "17h"],
    "Fiziksel adres = segment × 10h + ofset. 1000h:0010h ile 1001h:0000h aynı yeri, 10010h adresini gösterir.",
    yer("BL"),
  ),
  a(
    "tablo-girisi",
    "a16-kesme",
    "Orta",
    `
        mov ax, 21h   ; kesme numarası
        shl ax, 1
        shl ax, 1
        hlt`,
    ["84h", "42h", "21h", "23h"],
    "Kesme tablosunda her giriş dört bayttır: iki bayt IP, iki bayt CS. Girişin adresi numara × 4 olur: 21h × 4 = 84h.",
    yer("AX"),
  ),
  a(
    "mod-reg-rm",
    "a17-makine",
    "Zor",
    `
        mov al, 11b   ; MOD: iki yazmaç
        mov cl, 3
        shl al, cl
        or  al, 001b  ; REG: CX
        shl al, cl
        or  al, 010b  ; R/M: DX
        hlt`,
    ["0CAh", "0D1h", "0C1h", "0Bh"],
    "Alanlar soldan sağa dizilir: 11 001 010 = CAh. Bu bayt, 89h işlem kodundan sonra gelirse MOV DX, CX okunur. REG ile R/M yer değiştirseydi D1h çıkardı.",
    yer("AL"),
  ),
  a(
    "eski-islemciye-gore",
    "a17-sinir",
    "Orta",
    `
        mov ax, 3
        mov cl, 4     ; 8086'da shl ax, 4 yazılamaz
        shl ax, cl
        hlt`,
    ["48", "12", "7", "34h"],
    "8086’da kaydırma sayısı 1 ya da CL olabilir. Dört kez sola kaydırmak 16 ile çarpar: 3 × 16 = 48.",
    yer("AX"),
  ),
  a(
    "carpmadan-on-kat",
    "a17-sure",
    "Zor",
    `
        mov ax, 7
        shl ax, 1
        mov bx, ax
        shl ax, 1
        shl ax, 1
        add ax, bx
        hlt`,
    ["70", "56", "63", "14"],
    "BX iki katı (14), AX sekiz katı (56) tutar; toplamları on kattır. 8086’da bu yol MUL’dan daha kısa sürer.",
    yer("AX"),
  ),
  a(
    "dolu-kilit",
    "a19-eszaman",
    "Orta",
    `
        mov byte [200h], 1   ; kilit başkasında
        mov al, 1
        xchg al, [200h]
        cmp al, 0
        jne son
        mov bl, 9            ; kilit alınırsa
son:    hlt`,
    ["1", "0", "9", "2"],
    "XCHG eski değeri AL’ye getirir. AL = 1: kilit zaten dolu, bu yüzden korunan bölüme girilmez.",
    yer("AL"),
  ),
  a(
    "bayrak-sonra-mov",
    "a08-atlamalar",
    "Zor",
    `
        mov ax, 0
        mov bl, 5
        sub bl, 5
        mov bl, 3
        jz  sifir
        mov ax, 1
        jmp son
sifir:  mov ax, 2
son:    hlt`,
    ["2", "1", "0", "3"],
    "SUB sonucu 0 yaptı ve ZF = 1 oldu. MOV bayraklara dokunmaz; BL artık 3 olsa da JZ atlar.",
    yer("AX"),
  ),
  a(
    "test-bozmaz",
    "a08-cmp-test",
    "Orta",
    `
        mov al, 6
        test al, 1
        mov bl, al
        add al, bl
        hlt`,
    ["12", "6", "0", "1"],
    "TEST, AND işlemini yapar ama sonucu yazmaz; yalnız bayrakları değiştirir. AL 6 kalır, BL de 6 olur: 6 + 6 = 12.",
    yer("AL"),
  ),
  a(
    "alt-bayttan-oku",
    "a10-veri-tanimi",
    "Orta",
    `
        mov al, [sayi]
        hlt
sayi    dw 1234h`,
    ["34h", "12h", "1234h", "0"],
    "DW, düşük baytı önce yazar. [sayi] adresindeki ilk bayt 34h’dir; AL tek bayt okur.",
    yer("AL"),
  ),
  a(
    "iki-kez-tablo",
    "a11-xlat",
    "Zor",
    `
        mov bx, tablo
        mov al, 1
        xlat
        xlat
        hlt
tablo   db 3, 2, 9, 7`,
    ["9", "2", "7", "3"],
    "İlk XLAT tablo[1] = 2 değerini AL’ye yazar. İkincisi bu kez tablo[2] değerini, yani 9’u getirir.",
    yer("AL"),
  ),
  a(
    "ikili-adim",
    "a11-dizi-erisimi",
    "Orta",
    `
        mov bx, liste
        mov si, 4
        mov ax, [bx+si]
        hlt
liste   dw 10, 20, 30, 40`,
    ["30", "20", "40", "10"],
    "Her sözcük iki bayttır. 4 bayt ileride üçüncü sözcük, yani 30 durur.",
    yer("AX"),
  ),
  a(
    "bos-dizi-guvenli",
    "a09-jcxz-loopx",
    "Orta",
    `
        mov ax, 5
        mov cx, 0
        jcxz son
tekrar: inc ax
        loop tekrar
son:    hlt`,
    ["5", "6", "0", "4"],
    "CX baştan 0 olduğu için JCXZ döngünün üstünden atlar. JCXZ olmasaydı döngü 65536 kez dönerdi.",
    yer("AX"),
  ),
  a(
    "isaretli-kucuk",
    "a08-atlamalar",
    "Zor",
    `
        mov al, 0FEh
        mov bl, 1
        cmp al, bl
        jl  son
        mov bl, 0
son:    hlt`,
    ["1", "0", "0FEh", "0FFh"],
    "JL baytları işaretli okur: FEh = −2 ve −2 < 1’dir, bu yüzden atlar. JB yazılsaydı 254 < 1 yanlış olur, BL sıfırlanırdı.",
    yer("BL"),
  ),
  a(
    "alt-yari",
    "a01-bit-bayt-sozcuk",
    "Kolay",
    `
        mov ax, 0105h  ; AX = AH ve AL yan yana
        hlt`,
    ["5", "1", "261", "105h"],
    "Dört onaltılık hane iki bayttır: 01h AH’ye, 05h AL’ye düşer. Bütün AX onlukta 261’dir.",
    yer("AL"),
  ),
  a(
    "segment-kopya",
    "a02-segment-ip-flags",
    "Kolay",
    `
        mov ax, 2000h
        mov ds, ax
        mov ax, 0
        hlt`,
    ["2000h", "0", "2000", "20000h"],
    "DS değeri kopyalandığı anda alır. AX’in sonradan sıfırlanması DS’yi değiştirmez.",
    yer("DS"),
  ),
  a(
    "cikararak-bolme",
    "a09-dongu-kaliplari",
    "Orta",
    `
        mov al, 10
        mov bl, 0
tekrar: sub al, 3
        inc bl
        cmp al, 3
        jae tekrar
        hlt`,
    ["3", "4", "1", "2"],
    "AL sırayla 7, 4 ve 1 olur; 1 < 3 olunca döngü biter. BL kaç kez çıkarıldığını sayar: 10 / 3 = 3. AL’de kalan 1 durur.",
    yer("BL"),
  ),
  a(
    "taban-indis-sabit",
    "a11-dizi-erisimi",
    "Orta",
    `
        mov byte [203h], 4
        mov byte [204h], 9
        mov bx, 200h
        mov si, 3
        mov al, [bx+si+1]
        hlt`,
    ["9", "4", "204h", "5"],
    "Adres = 200h + 3 + 1 = 204h. Köşeli parantez o adresteki değeri okur; adresin kendisini ya da değere eklenmiş 1’i vermez.",
    yer("AL"),
  ),
  a(
    "ust-bayti-sil",
    "a11-bellek-mov",
    "Orta",
    `
        mov word [200h], 1234h
        mov byte [201h], 0
        mov ax, [200h]
        hlt`,
    ["34h", "1200h", "1234h", "0"],
    "8086 düşük baytı önce yazar: 200h’de 34h, 201h’de 12h vardı. İkincisi sıfırlanınca 0034h kalır.",
    yer("AX"),
  ),
  a(
    "once-kopya",
    "01-mov",
    "Kolay",
    `
        mov ax, 1
        mov bx, ax
        mov ax, 2
        mov cx, bx
        hlt`,
    ["1", "2", "3", "0"],
    "CX, BX’ten kopyalanır. BX ise AX’in ilk değerini almıştı; AX’e sonradan 2 yazmak BX’i değiştirmez.",
    yer("CX"),
  ),
  a(
    "adres-kopyasi",
    "a02-isaretci-indis",
    "Kolay",
    `
        mov si, 5
        mov di, si
        mov si, 8
        hlt`,
    ["5", "8", "13", "0"],
    "SI ile DI ayrı yazmaçlardır. DI, SI’nin o andaki değerini alır; sonra ayrı ayrı değişirler.",
    yer("DI"),
  ),
  a(
    "ust-yaridan",
    "a03-boyut",
    "Orta",
    `
        mov ax, 1234h
        mov bl, ah
        mov bh, 0
        hlt`,
    ["12h", "34h", "1200h", "1234h"],
    "AH = 12h, BL’ye kopyalanır. BH sıfırlandığı için BX = 0012h olur.",
    yer("BX"),
  ),
  a(
    "buyuk-olan",
    "a08-karar-kaliplari",
    "Orta",
    `
        mov al, 5
        mov bl, 9
        cmp al, bl
        jae son
        mov al, bl
son:    hlt`,
    ["9", "5", "4", "14"],
    "5 ≥ 9 yanlıştır, JAE atlamaz ve AL’ye 9 yazılır. Kalıp, iki sayıdan büyüğünü AL’de bırakır.",
    yer("AL"),
  ),
  a(
    "once-ofset",
    "a11-lds-les",
    "Orta",
    `
        mov word [200h], 1000h
        mov word [202h], 2000h
        les di, [200h]
        hlt`,
    ["2000h", "1000h", "200h", "202h"],
    "Bellekte önce ofset, sonra segment durur. LES ilk sözcüğü DI’ye, ikincisini ES’ye alır.",
    yer("ES"),
  ),
  a(
    "gonderince-kalir",
    "a16-port",
    "Kolay",
    `
        mov al, 7
        out 5, al
        hlt`,
    ["7", "5", "0", "FFh"],
    "OUT, AL’nin kopyasını porta gönderir; AL’yi değiştirmez. 5, portun numarasıdır.",
    yer("AL"),
  ),
  a(
    "uc-kati",
    "a17-sure",
    "Orta",
    `
        mov ax, 3
        mov bx, ax
        shl ax, 1
        add ax, bx
        hlt`,
    ["9", "6", "12", "8"],
    "SHL iki katını, ADD bir katını daha verir: 6 + 3 = 9. MUL kullanmadan üçle çarpma böyle yapılır.",
    yer("AX"),
  ),
  a(
    "bcd-elde",
    "a18-bcd",
    "Orta",
    `
        mov al, 19h
        add al, 1
        daa
        hlt`,
    ["20h", "1Ah", "20", "1Fh"],
    "ADD 1Ah üretir. DAA alt hanenin 9’u aştığını görüp 6 ekler; sonuç, onluk okunan 20h olur.",
    yer("AL"),
  ),
  a(
    "ucte-durur",
    "birlesik-karar-dongu",
    "Orta",
    `
        mov cx, 10
        mov bl, 0
tur:    inc bl
        cmp bl, 3
        je son
        loop tur
son:    hlt`,
    ["8", "7", "10", "0"],
    "BL 3 olunca JE döngüden çıkar. O ana kadar LOOP yalnız iki kez çalıştığı için CX 10’dan 8’e inmiştir.",
    yer("CX"),
  ),
  a(
    "nerede-durdu",
    "birlesik-yordam-dizi",
    "Zor",
    `
        cld
        mov di, 200h
        mov al, 7
        mov cx, 3
        rep stosb
        hlt`,
    ["203h", "202h", "200h", "206h"],
    "STOSB her yazışta DI’yi bir artırır. Üç bayt 200h–202h’ye yazılır, DI bir sonraki boş yeri gösterir.",
    yer("DI"),
  ),
  a(
    "indisli-okuma",
    "a11-adresleme-modlari",
    "Orta",
    `
        org 100h
        mov bx, veri
        mov al, [bx+3]
        hlt
veri:   db 4, 6, 8, 10`,
    ["10", "8", "3", "4"],
    "Adres, BX’teki veri adresinin 3 fazlasıdır. Sayma 0’dan başladığı için bu dördüncü bayttır. BX’in kendisi değişmez.",
    yer("AL"),
  ),
  a(
    "komut-sirasi",
    "a00-yurutme-sirasi",
    "Kolay",
    `
        mov ax, 4
        add ax, 1
        mov ax, 9
        hlt`,
    ["9", "5", "14", "4"],
    "Son MOV, AX’in üstüne yazar. Önceki toplama yapılmıştır ama sonucu artık yoktur.",
    yer("AX"),
  ),
  a(
    "etiket-komut-degil",
    "a00-satir-yapisi",
    "Kolay",
    `
        mov ax, 3
burasi:
        add ax, 2
        hlt`,
    ["5", "3", "2", "8"],
    "Etiket bir yere ad verir, çalışan bir komut değildir. Program durmadan sonraki satıra geçer.",
    yer("AX"),
  ),
  a(
    "tek-is-tek-komut",
    "a00-program-ve-islemci",
    "Kolay",
    `
        mov ax, 2
        add ax, ax
        add ax, 1
        hlt`,
    ["5", "4", "3", "6"],
    "İşlemci her seferinde bir komut yürütür: önce 2 + 2, sonra 4 + 1.",
    yer("AX"),
  ),
  a(
    "alttan-gelen-segment",
    "a10-segment-ofset",
    "Zor",
    `
        mov ax, 1001h
        mov ds, ax
        mov byte [0], 6
        mov ax, 1000h
        mov ds, ax
        mov al, [10h]
        hlt`,
    ["6", "0", "10h", "1"],
    "Fiziksel adres segment × 16 + offset’tir. 1001h:0000h ile 1000h:0010h aynı yeri, 10010h’yi gösterir; bu yüzden yazılan değer iki yoldan da okunur.",
    yer("AL"),
  ),
  a(
    "isaret-ve-elde",
    "a04-bayraklar",
    "Orta",
    `
        mov al, 100
        add al, 100
        hlt`,
    ["200", "-56", "0", "100"],
    "İşaretsiz 200, 8 bite sığar ve CF = 0 kalır. Aynı bitler işaretli okunursa −56’dır; bu yüzden OF = 1 olur.",
    yer("AL"),
  ),
  a(
    "segment-yolu",
    "a03-gecersiz-bicimler",
    "Orta",
    `
        mov ax, 1500h
        mov ds, ax
        mov bx, ds
        hlt`,
    ["1500h", "0", "15h", "0015h"],
    "Segment yazmacına sabit doğrudan yüklenemez; AX aracı olur. DS’den genel yazmaca okumak ise serbesttir.",
    yer("BX"),
  ),
];

export const CPP_DERIN: TahminSorusu[] = [
  c(
    "yaz-kapat-oku",
    "c15-dosya-islemleri",
    "Orta",
    `
#include <cstdio>
#include <fstream>
#include <iostream>

int main() {
    std::ofstream yaz("praxbyte-soru.txt");
    yaz << "3 4 bes 6";
    yaz.close();

    std::ifstream oku("praxbyte-soru.txt");
    int n = 0, toplam = 0;
    while (oku >> n) toplam += n;
    oku.close();
    std::remove("praxbyte-soru.txt");
    std::cout << toplam;
}`,
    ["7", "13", "3", "0"],
    "oku >> n sayı bulamayınca başarısız olur ve döngü biter. “bes” yüzünden ardındaki 6 hiç okunmaz: 3 + 4 = 7.",
  ),
  c(
    "once-bildirim",
    "c23-coklu-dosya",
    "Orta",
    `
#include <iostream>

int ucKati(int);  // başlık dosyasında dururdu

int main() {
    std::cout << ucKati(4);
}

int ucKati(int x) { return x * 3; }  // başka bir .cpp dosyasında dururdu`,
    ["12", "4", "43", "7"],
    "Derleyiciye çağrı satırında bildirim yeter; adı, parametreyi ve dönüş türünü öğrenir. Gövde daha sonra ya da başka bir dosyada olabilir.",
  ),
  c(
    "iki-takas",
    "c00-program-ve-algoritma",
    "Orta",
    `
int a = 1, b = 2, c = 3;
int gecici = a;
a = b;
b = c;
c = gecici;
std::cout << a << b << c;`,
    ["231", "312", "321", "222"],
    "Değerler sola kayar. İlk değer silinmeden önce gecici içinde saklandığı için sona yazılabilir.",
  ),
  c(
    "cok-satir-cikti",
    "c01-ilk-program",
    "Kolay",
    `
std::cout << "Bir";
std::cout << "Iki" << "Uc";`,
    ["BirIkiUc", "Bir Iki Uc", "Bir IkiUc", "Bir"],
    "cout kendiliğinden boşluk ya da satır sonu koymaz. Ayrı deyimler de aynı satıra yazar.",
  ),
  c(
    "bool-yazimi",
    "c02-veri-turleri",
    "Orta",
    `
bool acik = 5 > 3;
char harf = 'A';
double oran = 2.50;
std::cout << acik << harf << oran;`,
    ["1A2.5", "trueA2.50", "1652.5", "1A2.50"],
    "bool 1 olarak, char karakter olarak yazılır. Sondaki gereksiz sıfır kendiliğinden gösterilmez.",
  ),
  c(
    "eksi-kalan",
    "c03-aritmetik",
    "Zor",
    `
std::cout << -7 / 2 << " " << -7 % 2;`,
    ["-3 -1", "-4 1", "-3 1", "-3.5 -1"],
    "Tam sayı bölmesi sıfıra doğru keser: −3. Kalan, −7 = 2 × (−3) + (−1) eşitliğini sağlar; bu yüzden −1’dir.",
  ),
  c(
    "sayac-sonrasi",
    "c05-dongu-kaliplari",
    "Orta",
    `
int say = 0, toplam = 0;
for (int i = 1; i <= 10; ++i)
    if (i % 3 == 0) {
        ++say;
        toplam += i;
    }
std::cout << say << " " << toplam;`,
    ["3 18", "10 55", "3 55", "4 18"],
    "Aynı döngüde iki kalıp var: koşula uyan her sayıda sayaç 1, toplam sayının kendisi kadar artar. Uyanlar 3, 6 ve 9’dur.",
  ),
  c(
    "yalniz-ic-dongu",
    "c05-break-continue",
    "Zor",
    `
for (int i = 1; i <= 3; ++i) {
    for (int j = 1; j <= 3; ++j) {
        if (j == 2) break;
        std::cout << i << j << " ";
    }
}
std::cout << "bitti";`,
    [
      "11 21 31 bitti",
      "11 bitti",
      "11 13 21 23 31 33 bitti",
      "11 12 21 22 31 32 bitti",
    ],
    "break yalnız içinde bulunduğu en yakın döngüyü bitirir. Dış döngü sıradaki turla sürer.",
  ),
  c(
    "bosluklu-satir",
    "c06-getline",
    "Zor",
    `
#include <iostream>
#include <sstream>
#include <string>

int main() {
    // Klavye yerine hazır metin: 20, Enter, Ali Can, Enter
    std::istringstream giris("20\\nAli Can\\n");
    int yas;
    std::string ilk, sonraki;
    giris >> yas;
    std::getline(giris, ilk);
    std::getline(giris, sonraki);
    std::cout << "[" << ilk << "][" << sonraki << "]";
}`,
    ["[][Ali Can]", "[Ali Can][]", "[20][Ali Can]", "[Ali][Can]"],
    ">> sayıyı alır ama ardındaki satır sonunu bırakır. İlk getline orada durup boş metin okur; ad ikinci getline ile gelir.",
  ),
  c(
    "gosterilen-toplam",
    "c09-pointer-mantigi",
    "Orta",
    `
int a = 4, b = 6;
int* p = &a;
*p += 1;
p = &b;
*p += 1;
std::cout << a << " " << b;`,
    ["5 7", "4 7", "6 6", "5 6"],
    "Yıldızlı atama, p o anda hangi değişkeni gösteriyorsa onu değiştirir. Önce a, sonra b bir artar.",
  ),
  c(
    "ic-ice-yapi",
    "c11-struct",
    "Orta",
    `
struct Tarih { int gun; int ay; };
struct Kayit { int no; Tarih t; };

int main() {
    Kayit k{7, {24, 12}};
    Kayit y = k;
    y.t.gun = 1;
    std::cout << k.t.gun << " " << y.t.gun << " " << y.t.ay;
}`,
    ["24 1 12", "1 1 12", "24 1 0", "7 1 12"],
    "Atama, içteki yapıyla birlikte bütün üyeleri kopyalar. y’deki değişiklik k’ye geçmez.",
  ),
  c(
    "sayi-kac-sahip",
    "c11-union-variant",
    "Orta",
    `
std::variant<int, std::string> v = 5;
v = std::string("bes");
std::cout << std::holds_alternative<int>(v) << v.index();`,
    ["01", "10", "11", "05"],
    "Atamadan sonra etkin tür string olur. int artık saklanmaz (0) ve listedeki ikinci türün sırası 1’dir.",
  ),
  c(
    "kural-koruyan",
    "c12-kapsulleme",
    "Orta",
    `
class Depo {
    int adet = 0;
public:
    bool al(int n) {
        if (n > adet) return false;
        adet -= n;
        return true;
    }
    void koy(int n) { if (n > 0) adet += n; }
    int kac() const { return adet; }
};

int main() {
    Depo d;
    d.koy(5);
    d.koy(-3);
    std::cout << d.al(9) << d.al(2) << d.kac();
}`,
    ["013", "010", "112", "015"],
    "Eksi miktar ve stoktan fazla istek reddedilir. Yalnız 2 adet alınır: 5 − 2 = 3. adet private olduğu için bu kurallar atlanamaz.",
  ),
  c(
    "ust-surumu-cagir",
    "c13-cok-bicimlilik",
    "Zor",
    `
struct Alet {
    virtual ~Alet() = default;
    virtual std::string ad() const { return "alet"; }
};
struct Testere : Alet {
    std::string ad() const override { return "testere+" + Alet::ad(); }
};

int main() {
    Testere t;
    const Alet& a = t;
    std::cout << a.ad();
}`,
    ["testere+alet", "alet", "testere+", "alet+testere"],
    "a, Alet referansı olsa da virtual fonksiyonda gerçek türe bakılır. Alet::ad() ise temel sınıftaki sürümü açıkça çağırır.",
  ),
  c(
    "yedek-deger",
    "c15-hata-stratejileri",
    "Orta",
    `
std::optional<int> yarisi(int n) {
    if (n % 2 != 0) return std::nullopt;
    return n / 2;
}

int main() {
    std::cout << yarisi(8).value_or(-1) << " " << yarisi(7).value_or(-1);
}`,
    ["4 -1", "4 3", "4 0", "-1 -1"],
    "7’nin tam yarısı yoktur; fonksiyon boş optional döndürür ve value_or yedek değeri verir.",
  ),
  c(
    "araya-ekle",
    "c17-iterator",
    "Zor",
    `
std::vector<int> v{1, 2, 4};
auto it = v.insert(v.begin() + 2, 3);
std::cout << *it << *(it + 1) << v.size();`,
    ["344", "343", "234", "433"],
    "insert, verilen yerin önüne ekler ve yeni elemanı gösteren iterator’ı döndürür: 3. Ardından 4 gelir; boyut 4 olur.",
  ),
  c(
    "iki-sablon-turu",
    "c18-fonksiyon-sablonu",
    "Orta",
    `
template <typename T>
T yarisi(T x) { return x / 2; }

int main() {
    std::cout << yarisi(5) << " " << yarisi(5.0);
}`,
    ["2 2.5", "2.5 2.5", "2 2", "3 2.5"],
    "Her çağrı için T ayrı çıkarılır. int sürümünde bölme kesri atar, double sürümünde korur.",
  ),
  c(
    "yikilis-sirasi",
    "c19-raii",
    "Orta",
    `
struct Kapi {
    char ad;
    ~Kapi() { std::cout << ad; }
};

int main() {
    Kapi a{'a'};
    {
        Kapi b{'b'};
    }
    Kapi c{'c'};
    std::cout << '-';
}`,
    ["b-ca", "b-ac", "-bca", "abc-"],
    "b iç blok bitince yıkılır. main sonunda kalanlar oluşma sırasının tersine yıkılır: önce c, sonra a.",
  ),
  c(
    "tasinan-sahip",
    "c19-tasima",
    "Orta",
    `
auto p = std::make_unique<int>(8);
auto q = std::move(p);
std::cout << (p == nullptr) << *q;`,
    ["18", "08", "88", "00"],
    "unique_ptr taşınınca sahiplik q’ya geçer ve p kesin olarak nullptr olur. Sayı yerinden kıpırdamaz.",
  ),
  c(
    "sola-kaydir",
    "c20-span-string-view",
    "Zor",
    `
std::string_view g = "2026-12-24";
g.remove_prefix(5);
g.remove_suffix(3);
std::cout << g;`,
    ["12", "12-24", "2026", "-12"],
    "Baştan beş, sondan üç karakter pencerenin dışında kalır. Metin kopyalanmaz, yalnız görünen bölüm daralır.",
  ),
  c(
    "iki-kat-is",
    "c22-karmasiklik",
    "Orta",
    `
int is = 0;
for (int n = 64; n > 1; n /= 2) ++is;
std::cout << is;`,
    ["6", "7", "32", "64"],
    "64 → 32 → 16 → 8 → 4 → 2 → 1: altı bölme. Her turda yarıya inen iş logaritmik büyür; veri iki katına çıkınca yalnız bir tur eklenir.",
  ),
  c(
    "arama-siniri",
    "c22-arama",
    "Zor",
    `
std::vector<int> v{2, 5, 5, 9};
auto a = std::lower_bound(v.begin(), v.end(), 5);
auto u = std::upper_bound(v.begin(), v.end(), 5);
std::cout << a - v.begin() << u - v.begin() << u - a;`,
    ["132", "122", "231", "021"],
    "lower_bound 5’ten küçük olmayan ilk yeri (1), upper_bound 5’ten büyük ilk yeri (3) verir. Fark, kaç tane 5 olduğunu söyler.",
  ),
  c(
    "metin-ve-hesap",
    "c01-cout",
    "Kolay",
    `
std::cout << "2 + 3 = " << 2 + 3;`,
    ["2 + 3 = 5", "2 + 3 = 2 + 3", "5 = 5", "2 + 3 = 23"],
    "Tırnak içindeki yazı olduğu gibi çıkar. Tırnaksız 2 + 3 ise önce hesaplanır.",
  ),
  c(
    "sonradan-degisen",
    "c02-degiskenler",
    "Kolay",
    `
int a = 3;
int b = a;
a = 7;
std::cout << b;`,
    ["3", "7", "10", "a"],
    "b, a’nın o andaki değerini alır. Sonra a değişince b değişmez; aralarında bağ yoktur.",
  ),
  c(
    "cagrilmayan-fonksiyon",
    "c07-fonksiyon-temel",
    "Kolay",
    `
#include <iostream>

void selam() {
    std::cout << "A";
}

int main() {
    std::cout << "B";
}`,
    ["B", "AB", "BA", "A"],
    "Fonksiyonu tanımlamak onu çalıştırmaz. Program main ile başlar ve selam hiç çağrılmaz.",
  ),
  c(
    "karakter-mi-sayi-mi",
    "c07-asiri-yukleme",
    "Orta",
    `
#include <iostream>

void tur(int) { std::cout << "int "; }
void tur(char) { std::cout << "char "; }

int main() {
    tur('7');
    tur('7' + 1);
    std::cout << '.';
}`,
    ["char int .", "char char .", "int int .", "int char ."],
    "Tek tırnaklı '7' bir char’dır. char ile int toplanınca sonuç int olur; bu yüzden ikinci çağrı int sürümünü seçer.",
  ),
  c(
    "kalici-yerel",
    "c10-bellek-bolgeleri",
    "Orta",
    `
#include <iostream>

int say() {
    static int n = 0;
    return ++n;
}

int main() {
    say();
    say();
    std::cout << say();
}`,
    ["3", "1", "0", "2"],
    "static yerel değişken yığında değil, program boyunca duran bellektedir. = 0 yalnız bir kez uygulanır; değer çağrılar arasında korunur.",
  ),
  c(
    "iki-pointer-bir-nesne",
    "c10-dinamik-bellek",
    "Orta",
    `
int* p = new int(5);
int* q = p;
*q = 8;
std::cout << *p;
delete p;`,
    ["8", "5", "13", "0"],
    "q = p adresi kopyalar; tek bir int vardır ve ikisi de onu gösterir. Bu yüzden delete de bir kez yapılır.",
  ),
  c(
    "liste-araya",
    "c16-array-deque-list",
    "Orta",
    `
#include <iostream>
#include <list>

int main() {
    std::list<int> l{1, 3};
    auto it = l.begin();
    ++it;
    l.insert(it, 2);
    for (int x : l) std::cout << x;
}`,
    ["123", "132", "213", "12"],
    "insert, verilen konumun önüne ekler. it 3’ü gösterdiği için 2, 1 ile 3’ün arasına girer.",
  ),
  c(
    "sondan-iki",
    "c17-ranges",
    "Orta",
    `
std::vector<int> v{1, 2, 3, 4};
for (int x : v | std::views::reverse | std::views::take(2))
    std::cout << x;`,
    ["43", "21", "12", "34"],
    "Görünümler soldan sağa uygulanır: önce ters çevrilir (4 3 2 1), sonra ilk ikisi alınır. v değişmez.",
  ),
  c(
    "ture-ozel-sayac",
    "c18-sinif-sablonu",
    "Zor",
    `
template <typename T>
struct Kutu {
    inline static int adet = 0;
    Kutu() { ++adet; }
};

int main() {
    Kutu<int> a, b;
    Kutu<double> c;
    std::cout << Kutu<int>::adet << Kutu<double>::adet;
}`,
    ["21", "33", "30", "12"],
    "Kutu<int> ile Kutu<double> iki ayrı sınıftır. Her birinin kendi static sayacı vardır.",
  ),
  c(
    "kopya-mi-atama-mi",
    "c19-sifir-uc-bes",
    "Zor",
    `
struct Belge {
    Belge() = default;
    Belge(const Belge&) { std::cout << "K"; }
    Belge& operator=(const Belge&) {
        std::cout << "A";
        return *this;
    }
};

int main() {
    Belge a;
    Belge b = a;
    Belge c;
    c = a;
}`,
    ["KA", "AA", "KK", "AK"],
    "Belge b = a yeni bir nesne kurar; eşittir işareti olsa da kopya kurucusu çalışır. c zaten vardı, bu yüzden c = a atamadır.",
  ),
  c(
    "bag-kopyaya",
    "c20-structured-binding",
    "Orta",
    `
std::pair<int, int> p{1, 2};
auto [x, y] = p;
x = 9;
std::cout << p.first << y;`,
    ["12", "92", "99", "19"],
    "auto [x, y] çiftin bir kopyasına ad verir; x’i değiştirmek p’yi değiştirmez. Aslına bağlanmak için auto& [x, y] yazılır.",
  ),
  c(
    "dugumu-atla",
    "c21-bagli-liste",
    "Orta",
    `
struct Dugum {
    int deger;
    Dugum* sonraki = nullptr;
};

int main() {
    Dugum c{3};
    Dugum b{2, &c};
    Dugum a{1, &b};
    a.sonraki = b.sonraki;
    for (Dugum* d = &a; d != nullptr; d = d->sonraki)
        std::cout << d->deger;
}`,
    ["13", "123", "12", "23"],
    "a artık doğrudan c’yi gösterir; b hâlâ bellektedir ama listeden ulaşılamaz. Bağlı listede silme böyle, bağı değiştirerek yapılır.",
  ),
  c(
    "agac-yuksekligi",
    "c21-agac-temelleri",
    "Zor",
    `
struct Dugum {
    int deger;
    Dugum* sol = nullptr;
    Dugum* sag = nullptr;
};

int boy(const Dugum* d) {
    if (d == nullptr) return 0;
    int a = boy(d->sol);
    int b = boy(d->sag);
    return 1 + (a > b ? a : b);
}

int main() {
    Dugum iki{2};
    Dugum uc{3, &iki};
    Dugum yedi{7};
    Dugum bes{5, &uc, &yedi};
    std::cout << boy(&bes);
}`,
    ["3", "4", "2", "5"],
    "En uzun yol 5 → 3 → 2’dir: üç düğüm. Fonksiyon her düğümde daha uzun kolu seçip 1 ekler; dört düğümün hepsini saymaz.",
  ),
  c(
    "var-olan-anahtar",
    "c21-karma-tablo",
    "Orta",
    `
std::unordered_map<std::string, int> m;
m.insert({"elma", 1});
m.insert({"elma", 5});
std::cout << m["elma"] << m.size();`,
    ["11", "51", "12", "62"],
    'insert, anahtar zaten varsa hiçbir şey yapmaz; değer 1, eleman sayısı 1 kalır. Değiştirmek için m["elma"] = 5 yazılır.',
  ),
  c(
    "ayri-nesneler",
    "c12-sinif-nesne",
    "Kolay",
    `
struct Sayac {
    int n = 0;
    void artir() { ++n; }
};

int main() {
    Sayac a, b;
    a.artir();
    a.artir();
    b.artir();
    std::cout << a.n << b.n;
}`,
    ["21", "33", "12", "30"],
    "Her nesnenin kendi n üyesi vardır. artir, hangi nesneyle çağrıldıysa onun sayacını değiştirir.",
  ),
  c(
    "dar-olan-secilir",
    "c18-concepts",
    "Zor",
    `
#include <concepts>
#include <iostream>

void tur(auto) { std::cout << "genel "; }
void tur(std::integral auto) { std::cout << "tam "; }

int main() {
    tur(2);
    tur(2.5);
    std::cout << '.';
}`,
    ["tam genel .", "genel genel .", "tam tam .", "genel tam ."],
    "2 iki sürüme de uyar; derleyici daha dar koşulu olanı seçer. 2.5 tam sayı olmadığı için yalnız genel sürüme uyar.",
  ),
  c(
    "dizi-boyu",
    "c20-constexpr-consteval",
    "Orta",
    `
constexpr int kare(int x) { return x * x; }

int main() {
    int d[kare(3)]{};
    std::cout << sizeof(d) / sizeof(d[0]);
}`,
    ["9", "3", "36", "6"],
    "Dizinin boyu derleme sırasında bilinmelidir. constexpr fonksiyon 9’u derlerken hesaplar.",
  ),
  c(
    "sabit-kopya",
    "c02-sabitler",
    "Kolay",
    `
int x = 2;
const int ilk = x;
x = 5;
std::cout << ilk;`,
    ["2", "5", "7", "0"],
    "const, ilk’in sonradan değişmesini engeller. x’i dondurmaz; x değişse de ilk aldığı değerde kalır.",
  ),
  c(
    "once-yaz-sonra-degis",
    "c01-calisma-sirasi",
    "Kolay",
    `
int n = 1;
std::cout << n;
n = n + 4;
std::cout << n;`,
    ["15", "55", "14", "11"],
    "Satırlar yukarıdan aşağıya çalışır. İlk yazdırma sırasında n henüz 1’dir; sonra 5 olur.",
  ),
  c(
    "okuyamayinca",
    "c10-bellek-hatalari",
    "Orta",
    `
int* p = new int(5);
delete p;
p = nullptr;
if (p)
    std::cout << *p;
else
    std::cout << "yok";
delete p;
std::cout << "!";`,
    ["yok!", "5!", "yok", "0!"],
    "nullptr koşulda yanlış sayılır, bu yüzden else çalışır. İkinci delete zararsızdır: nullptr üzerinde delete hiçbir şey yapmaz. p boşaltılmasaydı aynı bellek iki kez bırakılır ve davranış tanımsız olurdu.",
  ),
  c(
    "sinirda-iddia",
    "c08-assert-ve-test",
    "Orta",
    `
#include <cassert>
#include <iostream>

int gun(int saat) { return saat / 24; }

int main() {
    assert(gun(23) == 0);
    assert(gun(24) == 1);
    std::cout << gun(49);
}`,
    ["2", "1", "3", "2.04"],
    "İki sınır denetimi de doğrudur, program sürer. 49 / 24 tam sayı bölmesinde 2 verir.",
  ),
  c(
    "yanlis-yer-izi",
    "c08-hata-ayiklayici",
    "Orta",
    `
int enBuyuk = 0;
int d[] = {-5, -2, -9};
for (int x : d) {
    if (x > enBuyuk) enBuyuk = x;
}
std::cout << enBuyuk;`,
    ["0", "-2", "-5", "-9"],
    "Koşul hiç doğru olmaz. Hata ayıklayıcıda enBuyuk’ün her turda 0 kaldığını görmek, başlangıç değerinin yanlış seçildiğini gösterir.",
  ),
  c(
    "adli-sabit",
    "c23-kod-duzeni",
    "Kolay",
    `
constexpr int kutudakiAdet = 12;
int urun = 30;
std::cout << (urun + kutudakiAdet - 1) / kutudakiAdet;`,
    ["3", "2", "2.5", "4"],
    "30 ürün iki kutuya sığmaz, üçüncü gerekir. Adet − 1 eklemek tam sayı bölmesini yukarı yuvarlar; sabitin adı formülü okunur kılar.",
  ),
  c(
    "sona-ekleme",
    "c15-dosya-islemleri",
    "Orta",
    `
#include <cstdio>
#include <fstream>
#include <iostream>
#include <string>

int main() {
    const char* ad = "praxbyte-soru-ek.txt";
    { std::ofstream d(ad); d << "bir"; }
    { std::ofstream d(ad, std::ios::app); d << "iki"; }
    { std::ofstream d(ad); d << "son"; }
    std::ifstream oku(ad);
    std::string s;
    oku >> s;
    oku.close();
    std::remove(ad);
    std::cout << s;
}`,
    ["son", "biriki", "birikison", "bir"],
    "std::ios::app sona ekler. Kip verilmeden açılan çıktı dosyasının eski içeriği silinir; geriye yalnız son yazılan kalır.",
  ),
  c(
    "bildirim-ve-tanim",
    "c23-coklu-dosya",
    "Kolay",
    `
int kare(int);

int main() {
    std::cout << kare(4);
}

int kare(int x) {
    return x * x;
}`,
    ["16", "4", "8", "Derlenmez"],
    "Bildirim, fonksiyonun biçimini önceden söyler. Tanım daha sonra, hatta başka bir dosyada gelebilir.",
  ),
];

export const SQL_DERIN: TahminSorusu[] = [
  s(
    "coka-cok",
    "t10-iliski-turleri-ve-er",
    "Orta",
    `
SELECT d.Ad
FROM DersKaydi AS k
JOIN Ders AS d ON d.DersId = k.DersId
WHERE k.OgrenciNo = 105
ORDER BY d.DersId;`,
    [
      "Programlamaya Giriş | Matematik I",
      "Programlamaya Giriş",
      "Matematik I | Yapı Bilgisi",
      "Zeynep | Zeynep",
    ],
    "Öğrenci ile ders arasında çoka çok ilişki vardır; bağı DersKaydi tutar. 105 numaralı öğrencinin orada iki satırı var.",
  ),
  s(
    "bos-gorevli",
    "t00-null",
    "Orta",
    `
SELECT Kod
FROM Ders
WHERE GorevliId IS NULL;`,
    ["SEC110", "BIL101", "MIM201", "0"],
    "Görevlisi henüz belli olmayan tek ders SEC110’dur. NULL 0 demek değildir; IS NULL ile aranır.",
  ),
  s(
    "sutun-sirasi",
    "t01-select-from",
    "Kolay",
    `
SELECT Kredi, Kod
FROM Ders
WHERE DersId = 2;`,
    ["5, MAT101", "MAT101, 5", "2, MAT101", "5"],
    "Sonucun sütunları tablodaki sırayla değil, SELECT listesinde yazdığın sırayla gelir. Tablonun kendisi değişmez.",
  ),
  s(
    "once-and",
    "t02-and-or-not",
    "Zor",
    `
SELECT UrunId
FROM Urun
WHERE KategoriId = 1 OR KategoriId = 3 AND Stok = 0
ORDER BY UrunId;`,
    ["1 | 2 | 6 | 7", "2 | 6", "6", "1 | 2 | 5 | 6 | 7"],
    "AND, OR’dan önce değerlendirilir. İçeceklerin hepsi gelir; temizlik ürünlerinden yalnız stoku 0 olan gelir. Başka bir şey istiyorsan ayraç kullan.",
  ),
  s(
    "grup-basina",
    "t05-group-by",
    "Orta",
    `
SELECT Durum, COUNT(*) AS Adet
FROM Siparis
GROUP BY Durum
ORDER BY Adet DESC, Durum;`,
    [
      "Teslim edildi, 3 | Hazırlanıyor, 2 | İptal, 1",
      "Teslim edildi, 3",
      "Hazırlanıyor, 2 | Teslim edildi, 3 | İptal, 1",
      "6",
    ],
    "Her farklı durum tek satıra iner. Satırlar adede göre çoktan aza dizilir.",
  ),
  s(
    "sehirsiz-tedarikci",
    "t06-diger-birlestirmeler",
    "Zor",
    `
SELECT t.Ad
FROM StokHareketi AS h
RIGHT JOIN Tedarikci AS t ON t.TedarikciId = h.TedarikciId
WHERE h.Miktar < 20;`,
    ["Temiz Ev", "Temiz Ev | Ege İçecek", "Anadolu Gıda", "NULL"],
    "RIGHT JOIN sağdaki bütün tedarikçileri korur; ardından WHERE süzer. Miktarı 20’den küçük olup tedarikçisi bulunan tek hareket Temiz Ev’indir.",
  ),
  s(
    "iki-adimli-cte",
    "t07-with-ile-cte",
    "Orta",
    `
WITH Pahali AS (
    SELECT Ad, Fiyat FROM Urun WHERE Fiyat > 30
)
SELECT COUNT(*) FROM Pahali WHERE Fiyat < 60;`,
    ["2", "4", "5", "3"],
    "Önce 30’dan pahalı dört ürün ayrılır. Bunlardan 60’ın altında olanlar Sıvı sabun ile Süt’tür. Fiyatı tam 30 olan Bez çanta ilk adımda elenir.",
  ),
  s(
    "son-sayfa",
    "t08-sayfalama-offset-ve-fetch",
    "Orta",
    `
SELECT Ad
FROM Tedarikci
ORDER BY TedarikciId
OFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;`,
    [
      "Temiz Ev",
      "Ege İçecek | Temiz Ev",
      "Temiz Ev | NULL",
      "Anadolu Gıda | Ege İçecek",
    ],
    "İki satır atlanınca geriye tek tedarikçi kalır. Sayfa dolmasa da eksik satır için NULL üretilmez.",
  ),
  s(
    "uc-basamak",
    "t10-normallestirme",
    "Orta",
    `
SELECT DISTINCT Yazar
FROM Kitap
WHERE Yil < 2010
ORDER BY Yazar;`,
    [
      "Orhan Tek | Selin Acar",
      "Selin Acar",
      "Orhan Tek | Selin Acar | Selin Acar",
      "2",
    ],
    "Yazar adı kitap satırlarında yinelenir. DISTINCT yalnız sonucu sadeleştirir; tekrarı kökünden kaldırmak için yazarlar ayrı tabloya alınır.",
  ),
  s(
    "kesir-atilir",
    "t04-cast-ve-convert",
    "Kolay",
    `
SELECT CAST(7.9 AS int);`,
    ["7", "8", "7.9", "NULL"],
    "Ondalıklı sayı int’e çevrilirken yuvarlanmaz; kesir atılır. Yuvarlamak için önce ROUND kullanılır.",
  ),
  s(
    "tarihten-ay",
    "t04-tarih-fonksiyonlari",
    "Kolay",
    `
SELECT MONTH('2026-03-15');`,
    ["3", "15", "2026", "Mart"],
    "MONTH, tarihin ayını sayı olarak verir. Ayın adı için DATENAME gibi başka bir fonksiyon gerekir.",
  ),
  s(
    "sutun-sayisi",
    "t00-tablo-satir-sutun",
    "Kolay",
    `
SELECT KategoriId
FROM Kategori
WHERE Ad = N'Temizlik';`,
    ["3", "Temizlik", "4", "1"],
    "Bir satır bir kategoriyi, bir sütun onun bir özelliğini tutar. Adı Temizlik olan satırın numara hücresinde 3 vardır.",
  ),
  s(
    "ayni-fiyatli",
    "t00-birincil-anahtar",
    "Kolay",
    `
SELECT Ad
FROM Urun
WHERE Fiyat = 64.90;`,
    ["Pirinç | Çamaşır suyu", "Pirinç", "Çamaşır suyu", "64.90"],
    "Fiyat iki üründe aynıdır, bu yüzden satırı tek başına belirleyemez. Birincil anahtar olarak UrunId seçilir.",
  ),
  s(
    "bagin-hedefi",
    "t00-yabanci-anahtar",
    "Orta",
    `
SELECT KategoriId
FROM Urun
WHERE UrunId = 5;`,
    ["3", "Temizlik", "5", "Sıvı sabun"],
    "Yabancı anahtar sütunu, bağlı satırın adını değil numarasını tutar. Adı öğrenmek için Kategori tablosundaki 3 numaralı satıra bakılır.",
  ),
  s(
    "yazi-mi-sayi-mi",
    "t00-veri-turleri",
    "Orta",
    `
SELECT 9 / 2.0;`,
    ["4.5", "4", "5", "4.0"],
    "2.0 ondalıklıdır; bu yüzden bölme de ondalıklı yapılır. 9 / 2 yazılsaydı sonuç 4 olurdu.",
  ),
  s(
    "dizinle-siralama",
    "t13-dizin-index",
    "Orta",
    `
CREATE INDEX IX_Urun_Stok ON Urun (Stok);
SELECT Ad
FROM Urun
WHERE Stok > 30
ORDER BY Ad;`,
    [
      "Ayran | Bez çanta | Makarna",
      "Bez çanta | Ayran | Makarna",
      "Makarna | Ayran | Bez çanta",
      "Makarna",
    ],
    "Dizin satırların nasıl bulunacağını etkiler, sonucun sırasını belirlemez. Sırayı yalnız ORDER BY verir.",
  ),
  s(
    "cogalan-satir",
    "t06-cogalan-satir-hatasi",
    "Orta",
    `
SELECT COUNT(*)
FROM Kategori AS k
JOIN Urun AS u ON u.KategoriId = k.KategoriId;`,
    ["7", "4", "8", "3"],
    "Kategori satırı, kendisine bağlı her ürün için yinelenir. Kategorisi olmayan Bez çanta ve ürünü olmayan Kırtasiye eşleşmez: 7 satır.",
  ),
  s(
    "ekleyince-say",
    "t09-insert",
    "Kolay",
    `
INSERT INTO Bolum (BolumId, Ad)
VALUES (5, N'Tarih'), (6, N'Fizik');
SELECT COUNT(*) FROM Bolum;`,
    ["6", "5", "4", "2"],
    "Tek INSERT iki satır ekler: 4 + 2 = 6.",
  ),
];
