/** 8086 terimlerinin sözlük ekleri (0.9.5). Birim testi örnekleri ders benzetiminde çalıştırır ve `; Sonuç:` satırındaki yazmaç ve bayraklarla karşılaştırır. */
import { terimEki as t } from "./terimEkleri.ts";
import type { TerimEki } from "./terimler.ts";

export const ASM_TERIMLERI: Record<string, TerimEki> = {
  "asm8086|instruction": t(
    "mov al, 5\nadd al, 3\n; Sonuç: AL = 8",
    "İşlemci bir programı komut komut yürütür.",
    "Tek komuttan çok iş beklemek. İki bellek yerini toplamak için birkaç komut gerekir.",
  ),
  "asm8086|memory": t(
    "mov al, [sayi]\nhlt\n; Sonuç: AL = 7\nsayi: db 7",
    "Yazmaçlara sığmayan veriyi tutar.",
    "Köşeli ayracı unutmak. mov ax, sayi değeri değil adresi verir.",
    [
      "asm8086|register",
      "Yazmaç işlemcinin içindedir; sayısı az ama hızlıdır.",
    ],
  ),
  "asm8086|machine code": t(
    "mov al, 5 ; bellekte B0h 05h olarak durur\n; Sonuç: AL = 5",
    "İşlemcinin gerçekten okuduğu baytlardır.",
    "Her komutun aynı uzunlukta olduğunu sanmak. 8086'da komutlar 1 ile 6 bayt arasındadır.",
  ),
  "asm8086|comment": t(
    "mov cx, 60 ; bir dakikadaki saniye\n; Sonuç: CX = 60",
    "Yazmacın o anda ne taşıdığını okuyana anlatır.",
    '"CX\'e 60 koy" diye komutu yinelemek. Nedenini yaz.',
  ),
  "asm8086|syntax": t(
    "mov ax, bx ; komut hedef, kaynak",
    "Çeviricinin satırı anlayabilmesi için gerekir.",
    "Virgülü unutmak ya da sırayı ters yazmak.",
  ),
  "asm8086|logic error": t(
    "mov al, 10\nsub al, 3 ; toplama isteniyorsa bu bir mantık hatasıdır\n; Sonuç: AL = 7",
    "Çeviricinin gösteremeyeceği hatadır; izleme ile bulunur.",
    "Hata iletisi yok diye sonucu doğru saymak.",
  ),
  "asm8086|binary digit": t(
    "mov al, 1\nshl al, 1 ; 1 biti bir sola kaydı\n; Sonuç: AL = 2",
    "Bütün sayılar, bayraklar ve aygıt sinyalleri bitlerden oluşur.",
    "Bit ile baytı karıştırmak. Bir bayt 8 bittir.",
  ),
  "asm8086|nibble": t(
    "mov al, 4Bh\nand al, 0Fh ; alt yarım bayt\n; Sonuç: AL = 11",
    "Bir onaltılık basamağa tam karşılık gelir.",
    "Üst yarım baytı ayırırken kaydırmayı unutmak.",
  ),
  "asm8086|overflow / wrap-around": t(
    "mov al, 250\nadd al, 10 ; 260 bir bayta sığmaz\n; Sonuç: AL = 4, CF = 1",
    "Sonucun neden beklenenden küçük çıktığını açıklar.",
    "Bayrağa bakmadan sonucu kullanmak.",
  ),
  "asm8086|binary": t(
    "mov al, 1010b\n; Sonuç: AL = 10",
    "Hangi bitin açık olduğunu doğrudan gösterir.",
    "Sondaki b harfini unutmak. 1010 onluk sayı sayılır.",
  ),
  "asm8086|decimal": t(
    "mov al, 25 ; ek yazılmazsa sayı onluktur\n; Sonuç: AL = 25",
    "Günlük değerleri çevirmeden yazdırır.",
    "10 ile 10h'yi aynı sanmak. 10h, onluk 16'dır.",
  ),
  "asm8086|place value": t(
    "mov al, 25h ; 2 x 16 + 5\n; Sonuç: AL = 37",
    "Tabanlar arasında elle çeviri yaptırır.",
    "Onaltılık sayıda basamağı 10 ile çarpmak. Çarpan 16'dır.",
  ),
  "asm8086|suffix / prefix": t(
    "mov al, 0C8h\nmov bl, 0xC8\n; Sonuç: AL = 200, BL = 200",
    "Aynı rakamların hangi tabanda olduğunu bildirir.",
    "Harfle başlayan onaltılık sayıda baştaki 0'ı unutmak.",
  ),
  "asm8086|one's complement": t(
    "mov al, 00001111b\nnot al\n; Sonuç: AL = 240",
    "Bitleri ters çevirme işleminin adıdır.",
    "Sonucu sayının eksisi sanmak. Eksisi için 1 de eklenir.",
    ["asm8086|two's complement", "İkiye tümleyen, çevirdikten sonra 1 ekler."],
  ),
  "asm8086|sign bit": t(
    "mov al, 80h\ncmp al, 0\n; Sonuç: SF = 1",
    "İşaretli sayının eksi olup olmadığını gösterir.",
    "İşaretsiz sayıda da eksi anlamına geldiğini sanmak. 80h işaretsiz okunursa 128'dir.",
  ),
  "asm8086|and": t(
    "mov al, 1100b\nand al, 1010b\n; Sonuç: AL = 8",
    "İstenmeyen bitleri kapatır.",
    "Bit açmak için kullanmak. Açmak için OR gerekir.",
    ["asm8086|or", "OR bitleri açar."],
  ),
  "asm8086|or": t(
    "mov al, 1100b\nor al, 0010b\n; Sonuç: AL = 14",
    "Ötekileri bozmadan bit açar.",
    "Biti kapatmaya çalışmak. 0 ile OR hiçbir şeyi değiştirmez.",
    ["asm8086|and", "AND bitleri kapatır."],
  ),
  "asm8086|xor": t(
    "mov ax, 1234h\nxor ax, ax ; kendisiyle XOR her zaman 0\n; Sonuç: AX = 0",
    "Bit çevirir ve yazmacı kısa yoldan sıfırlar.",
    "OR ile karıştırmak. İki bit de 1 ise XOR 0 verir.",
  ),
  "asm8086|not": t(
    "mov al, 0\nnot al\n; Sonuç: AL = 255",
    "Bütün bitleri tek komutla çevirir.",
    "Bayrakları değiştirmesini beklemek. NOT hiçbir bayrağı değiştirmez.",
  ),
  "asm8086|bit position": t(
    "mov al, 1\nmov cl, 3\nshl al, cl ; bit 3'ü seçen maske\n; Sonuç: AL = 8",
    "Maskenin hangi biti seçeceğini söyler.",
    "Saymaya 1'den başlamak. En sağdaki bit 0'dır.",
  ),
  "asm8086|accumulator": t(
    "mov al, 6\nmov bl, 7\nmul bl ; sonuç AX'e yazılır\n; Sonuç: AX = 42",
    "Çarpma, bölme ve port komutları bu yazmacı kullanır.",
    "MUL öncesinde AX'te saklanan değeri unutmak. Üzerine yazılır.",
  ),
  "asm8086|high byte": t(
    "mov ax, 1234h\nmov bl, ah\n; Sonuç: BL = 12h",
    "16 bitin üst yarısını ayrı kullandırır.",
    "AH'yi değiştirmenin AX'i etkilemediğini sanmak.",
    ["asm8086|low byte", "Alt yarı AL'dir."],
  ),
  "asm8086|low byte": t(
    "mov ax, 1234h\nmov bl, al\n; Sonuç: BL = 34h",
    "Bayt boyundaki verilerle çalışırken kullanılır.",
    "AL'ye yazınca AH'nin sıfırlandığını sanmak. AH aynı kalır.",
    ["asm8086|high byte", "Üst yarı AH'dir."],
  ),
  "asm8086|implicit use": t(
    "mov cx, 3\nxor ax, ax\ntur:\ninc ax\nloop tur ; CX yazılmaz ama azalır\n; Sonuç: AX = 3, CX = 0",
    "Hangi yazmacın habersiz değişeceğini bildirir.",
    "Döngü gövdesinde CX'i başka iş için kullanmak.",
  ),
  "asm8086|stack pointer": t(
    "mov ax, 5\npush ax ; SP 2 azalır\npop bx ; SP 2 artar\n; Sonuç: BX = 5",
    "Yığına son konan değerin yerini tutar.",
    "PUSH'un SP'yi artırdığını sanmak. Yığın aşağı doğru büyür.",
    [
      "asm8086|base pointer",
      "BP çerçevede sabit durur, SP her PUSH ile değişir.",
    ],
  ),
  "asm8086|base pointer": t(
    "mov ax, 7\npush ax\nmov bp, sp\nmov bx, [bp] ; tepedeki değeri çekmeden oku\npop ax\n; Sonuç: BX = 7",
    "Yordamın parametrelerine sabit uzaklıkla ulaştırır.",
    "[bp] adresinin DS'te arandığını sanmak. BP varsayılan olarak SS'i kullanır.",
  ),
  "asm8086|source index": t(
    "mov si, dizi\nlodsb ; AL = [SI], sonra SI artar\nlodsb\nhlt\n; Sonuç: AL = 6\ndizi: db 5, 6",
    "Dizi komutlarında okunacak yeri gösterir.",
    "Yön bayrağını ayarlamamak. DF 1 ise SI geriye gider.",
    ["asm8086|destination index", "DI yazılacak yeri gösterir."],
  ),
  "asm8086|destination index": t(
    "mov di, hedef\nmov al, 9\nstosb ; [DI] = AL, sonra DI artar\nmov bl, [hedef]\nhlt\n; Sonuç: BL = 9\nhedef: db 0",
    "Dizi komutlarında yazılacak yeri gösterir.",
    "ES'i unutmak. STOS ve MOVS, DI ile ES segmentini kullanır.",
    ["asm8086|source index", "SI okunacak yeri gösterir."],
  ),
  "asm8086|status flag": t(
    "mov al, 5\nsub al, 5\n; Sonuç: ZF = 1",
    "Koşullu atlamalar kararını bu bayraklara göre verir.",
    "MOV'un bayrakları değiştirdiğini sanmak. Değiştirmez.",
    [
      "asm8086|control flag",
      "Denetim bayrakları sonucu değil, davranışı belirler.",
    ],
  ),
  "asm8086|control flag": t(
    "std ; dizi komutları geriye gitsin\ncld ; yeniden ileriye\n; Sonuç: DF = 0",
    "Dizi yönünü ve kesme iznini ayarlar.",
    "STD'den sonra CLD yazmamak. Sonraki dizi komutları ters yönde çalışır.",
  ),
  "asm8086|destination": t(
    "mov bx, 1\nmov ax, 9 ; hedef AX'tir\n; Sonuç: AX = 9, BX = 1",
    "Hangi yerin değişeceğini gösterir.",
    "Sola değil sağa yazıldığını sanmak.",
    ["asm8086|source", "Kaynak okunur, değişmez."],
  ),
  "asm8086|source": t(
    "mov bx, 4\nmov ax, bx ; kaynak BX değişmez\n; Sonuç: AX = 4, BX = 4",
    "Değerin nereden geldiğini gösterir.",
    "MOV'dan sonra kaynağın boşaldığını sanmak. Değer kopyalanır.",
    ["asm8086|destination", "Hedefin eski değeri kaybolur."],
  ),
  "asm8086|operand size": t(
    "mov byte [sayi], 5\nmov word [sayi], 300\nmov ax, [sayi]\nhlt\n; Sonuç: AX = 300\nsayi: dw 0",
    "Belleğe kaç bayt yazılacağını kesinleştirir.",
    "mov [sayi], 5 yazmak. Boy belli değildir ve çevirici hata verir.",
  ),
  "asm8086|byte transfer": t(
    "mov ax, 0\nmov al, 0FFh ; yalnız 8 bit taşınır\n; Sonuç: AX = 255",
    "Karakter ve küçük sayılar için yeterlidir.",
    "mov al, bx yazmak. İşlenenlerin boyu aynı olmalıdır.",
    ["asm8086|word transfer", "Sözcük aktarımı 16 bit taşır."],
  ),
  "asm8086|word transfer": t(
    "mov ax, 1234h\nmov bx, ax\n; Sonuç: BX = 1234h",
    "Adres ve büyük sayıları tek komutta taşır.",
    "Bellekte bir bayt ayırıp sözcük yazmak. Yandaki bayt da değişir.",
    ["asm8086|byte transfer", "Bayt aktarımı 8 bit taşır."],
  ),
  "asm8086|form / encoding": t(
    "mov ax, bx\nmov ax, 5\nmov ax, [2000h]\n; mov [2000h], [3000h] biçimi yoktur",
    "Hangi işlenenlerin birlikte yazılabildiğini söyler.",
    "Bellekten belleğe tek MOV yazmak. Araya yazmaç gerekir.",
  ),
  "asm8086|segment register": t(
    "mov ax, 1000h\nmov es, ax ; doğrudan sayı yüklenemez\n; Sonuç: ES = 1000h",
    "Adresin hangi 64 KB'lık bölgede olduğunu belirler.",
    "mov es, 1000h yazmak. Bu biçim yoktur.",
  ),
  "asm8086|intermediate register": t(
    "mov al, [a]\nmov [b], al ; AL ara yazmaçtır\nmov bl, [b]\nhlt\n; Sonuç: BL = 5\na: db 5\nb: db 0",
    "Doğrudan yapılamayan aktarımı iki adımda yaptırır.",
    "Ara yazmacın eski değerini korumayı unutmak.",
  ),
  "asm8086|addition": t(
    "mov ax, 20\nadd ax, 22\n; Sonuç: AX = 42",
    "Sayaç, toplam ve adres hesabının temelidir.",
    "İki bellek işleneni vermek. En az biri yazmaç ya da sabit olmalıdır.",
  ),
  "asm8086|wrap-around": t(
    "mov ax, 0FFFFh\nadd ax, 1\n; Sonuç: AX = 0, CF = 1",
    "Sığmayan sonucun nasıl göründüğünü açıklar.",
    "Hata iletisi beklemek. İşlemci yalnız CF'yi 1 yapar.",
  ),
  "asm8086|sum": t(
    "mov al, 0\nadd al, 10\nadd al, 20\nadd al, 30\n; Sonuç: AL = 60",
    "Birçok değeri tek yazmaçta biriktirir.",
    "Biriktirmeden önce yazmacı sıfırlamamak.",
  ),
  "asm8086|auxiliary carry": t(
    "mov al, 0Fh\nadd al, 1\n; Sonuç: AL = 10h, AF = 1",
    "Ondalık düzeltme komutları bu bilgiyi kullanır.",
    "CF ile karıştırmak. CF en üst bitten çıkan eldedir.",
  ),
  "asm8086|parity flag": t(
    "mov al, 0\nor al, 3 ; 00000011b: iki tane 1\n; Sonuç: PF = 1",
    "Eski haberleşmede hata denetiminde kullanılırdı.",
    "Sayının çift olduğunu gösterdiğini sanmak. 1 olan bitlerin sayısına bakar.",
  ),
  "asm8086|subtraction": t(
    "mov ax, 50\nsub ax, 8\n; Sonuç: AX = 42",
    "Farkı bulur, karşılaştırmanın da temelidir.",
    "sub 8, ax yazmak. Hedef sabit olamaz.",
  ),
  "asm8086|difference": t(
    "mov al, 3\nsub al, 5\n; Sonuç: AL = 254, CF = 1, SF = 1",
    "İşaretli okunursa -2, işaretsiz okunursa ödünçlü bir sonuçtur.",
    "CF ile SF'yi aynı anlamda kullanmak.",
  ),
  "asm8086|negate": t(
    "mov al, 5\nneg al\n; Sonuç: AL = 0FBh",
    "Sayının eksisini tek komutla verir.",
    "NOT ile karıştırmak. NOT yalnız bitleri çevirir.",
  ),
  "asm8086|increment": t(
    "mov cx, 9\ninc cx\n; Sonuç: CX = 10",
    "Sayaç ve indis için kısa bir komuttur.",
    "Taşmayı CF ile denetlemek. INC, CF'yi değiştirmez.",
    ["asm8086|decrement", "DEC bir azaltır."],
  ),
  "asm8086|counter": t(
    "mov si, dizi\nmov cx, 4\nxor bl, bl\ntur:\nlodsb\ncmp al, 5\njb atla\ninc bl ; 5 ve üstünü say\natla:\nloop tur\nhlt\n; Sonuç: BL = 2\ndizi: db 3, 7, 5, 1",
    "Koşula uyan öğelerin sayısını tutar.",
    "Sayacı döngünün içinde sıfırlamak.",
  ),
  "asm8086|decrement": t(
    "mov cx, 9\ndec cx\n; Sonuç: CX = 8",
    "Geri sayımda sayacı azaltır ve ZF'yi ayarlar.",
    "0 iken azaltmak. Sonuç FFFFh olur.",
    ["asm8086|increment", "INC bir artırır."],
  ),
  "asm8086|countdown": t(
    "mov cx, 3\nxor ax, ax\ntur:\nadd ax, cx\ndec cx\njnz tur\n; Sonuç: AX = 6",
    "Bitişi ayrı bir CMP yazmadan ZF ile denetler.",
    "DEC ile JNZ arasına bayrak değiştiren komut koymak.",
  ),
  "asm8086|wrap below zero": t(
    "mov cx, 0\ndec cx\n; Sonuç: CX = 0FFFFh",
    "Sıfırla girilen LOOP'un neden 65.536 kez döndüğünü açıklar.",
    "Döngüye girmeden CX'in 0 olup olmadığına bakmamak. JCXZ bunu denetler.",
  ),
  "asm8086|combined exercise": t(
    "mov si, dizi\nmov cx, 3\nxor ax, ax\ntur:\nadd al, [si]\ninc si\nloop tur\nhlt\n; Sonuç: AX = 60\ndizi: db 10, 20, 30",
    "Adresleme, toplama ve döngüyü birlikte kullandırır.",
    "Hepsini birden yazıp denemek. Önce tek öğeyi oku, sonra döngüye al.",
  ),
  "asm8086|test": t(
    "mov al, 0101b\ntest al, 0100b\n; Sonuç: AL = 5, ZF = 0",
    "Değeri bozmadan bir bitin açık olup olmadığını sorar.",
    "Sonucu AL'de aramak. Yalnız bayraklar değişir.",
    ["asm8086|compare", "CMP çıkarma yapar, TEST ise VE işlemi."],
  ),
  "asm8086|unconditional jump": t(
    "mov al, 1\njmp son\nmov al, 2 ; atlanır\nson:\n; Sonuç: AL = 1",
    "Akışı koşulsuz başka yere taşır.",
    "if-else'in ilk kolundan sonra unutmak. İki kol da çalışır.",
  ),
  "asm8086|greater / less": t(
    "mov al, -1\ncmp al, 1\njl kucuk ; işaretli karşılaştırma\nmov bl, 0\njmp son\nkucuk:\nmov bl, 1\nson:\n; Sonuç: BL = 1",
    "İşaretli sayıları doğru karşılaştırır.",
    "İşaretli sayıda JB kullanmak. -1 işaretsiz okunursa 255'tir.",
  ),
  "asm8086|if": t(
    "mov al, 70\nmov bl, 0\ncmp al, 50\njb son\nmov bl, 1 ; yalnız 50 ve üstünde\nson:\n; Sonuç: BL = 1",
    "Bir işi yalnız koşul sağlanınca yaptırır.",
    "Koşulun kendisiyle atlamak. Bloğu atlamak için tersi yazılır.",
  ),
  "asm8086|if–else": t(
    "mov al, 30\ncmp al, 50\njb kaldi\nmov bl, 1\njmp son\nkaldi:\nmov bl, 0\nson:\n; Sonuç: BL = 0",
    "İki işten yalnız birini yaptırır.",
    "İlk kolun sonundaki JMP'yi unutmak.",
  ),
  "asm8086|inverted condition": t(
    "; if (AX == 0) BX = 1\nmov ax, 0\nmov bx, 0\ncmp ax, 0\njne son ; koşul sağlanmıyorsa atla\nmov bx, 1\nson:\n; Sonuç: BX = 1",
    "Yüksek seviyeli if'in Assembly karşılığını kurdurur.",
    "JA'nın tersini JB sanmak. Tersi JBE'dir; eşitlik de sayılır.",
  ),
  "asm8086|loop": t(
    "mov cx, 4\nmov ax, 1\ntur:\nadd ax, ax\nloop tur\n; Sonuç: AX = 16",
    "Aynı işi satırları çoğaltmadan yineletir.",
    "Etiketi başlangıç değerinin üstüne koymak. Değer her turda sıfırlanır.",
  ),
  "asm8086|loop body": t(
    "mov cx, 3\nxor bx, bx\ntur:\nadd bx, 2 ; gövde\nloop tur\n; Sonuç: BX = 6",
    "Her turda yinelenen satırları ayırt ettirir.",
    "Bir kez yapılacak hazırlığı gövdeye koymak.",
  ),
  "asm8086|iteration": t(
    "mov cx, 5\nxor dx, dx\ntur:\ninc dx ; tur sayısı\nloop tur\n; Sonuç: DX = 5",
    "Döngünün kaç kez döndüğünü konuşturur.",
    "CX'in tur numarası olduğunu sanmak. Kalan tur sayısını tutar.",
  ),
  "asm8086|conditional loop": t(
    "mov si, dizi - 1\nmov cx, 4\nara:\ninc si\ncmp byte [si], 7\nloopne ara ; bulununca ya da CX bitince dur\nhlt\n; Sonuç: ZF = 1, CX = 2\ndizi: db 3, 7, 5, 1",
    "Hem öğe sayısını hem aranan değeri birlikte denetler.",
    "Çıkıştan sonra ZF'ye bakmamak. Bulundu mu, bitti mi belli olmaz.",
  ),
  "asm8086|pre-test loop": t(
    "mov cx, 0\nxor ax, ax\nbas:\ncmp cx, 0\nje son\ninc ax\ndec cx\njmp bas\nson:\n; Sonuç: AX = 0",
    "Hiç dönmemesi gereken durumda gövdeyi çalıştırmaz.",
    "Sondaki JMP'yi unutmak. Gövde yalnız bir kez çalışır.",
    ["asm8086|post-test loop", "Sonda sınanan döngü en az bir kez döner."],
  ),
  "asm8086|post-test loop": t(
    "mov cx, 1\nxor ax, ax\nbas:\ninc ax\ndec cx\njnz bas\n; Sonuç: AX = 1",
    "En az bir kez yapılacak işte bir atlama kazandırır.",
    "Sayaç 0 olabilecekken kullanmak.",
    ["asm8086|pre-test loop", "Başta sınanan döngü hiç dönmeyebilir."],
  ),
  "asm8086|infinite loop": t(
    "mov cx, 3\nbekle:\ndec cx ; bu satır olmazsa döngü bitmez\njnz bekle\n; Sonuç: CX = 0",
    "Gömülü sistemde ana döngü bilerek böyle yazılır; başka yerde hatadır.",
    "Koşulu etkileyen yazmacı değiştirmemek.",
  ),
  "asm8086|early exit": t(
    "mov si, dizi\nmov cx, 4\nara:\ncmp byte [si], 7\nje bulundu ; kalanlara bakma\ninc si\nloop ara\nbulundu:\nhlt\n; Sonuç: CX = 3\ndizi: db 3, 7, 5, 1",
    "Sonuç bulununca gereksiz turları önler.",
    "Bulunamama durumunu ayırmamak. İki yol da aynı etikete gelir.",
  ),
  "asm8086|nesting": t(
    "mov bx, 2\nxor ax, ax\ndis:\nmov cx, 3\nic:\ninc ax\nloop ic\ndec bx\njnz dis\n; Sonuç: AX = 6",
    "Tablo gibi iki yönlü işleri yaptırır.",
    "İki döngüde de CX kullanmak. Dış sayaç için başka yazmaç seç ya da sakla.",
  ),
  "asm8086|address": t(
    "mov bx, sayi ; adres\nmov al, [bx] ; o adresteki değer\nhlt\n; Sonuç: AL = 9\nsayi: db 9",
    "Verinin yerini söyler, değerini değil.",
    "Adresle değeri karıştırmak.",
  ),
  "asm8086|memory dump": t(
    "mov al, [sayi]\nmov ah, [sayi + 1]\nhlt\n; Sonuç: AL = 34h, AH = 12h\nsayi: dw 1234h",
    "Verinin bellekte gerçekten nasıl durduğunu gösterir.",
    "Sözcüğü yazıldığı sırada aramak. Düşük bayt önce gelir.",
  ),
  "asm8086|alignment": t(
    "mov ax, [dizi + 2]\nhlt\n; Sonuç: AX = 20\ndizi: dw 10, 20, 30 ; öğeler iki bayt arayla",
    "8086 çift adresteki sözcüğü tek seferde okur.",
    "Tek adresteki sözcüğün okunamadığını sanmak. Okunur ama daha uzun sürer.",
  ),
  "asm8086|logical address": t(
    "mov bx, 10h\nmov al, [ds:bx] ; segment DS, ofset BX",
    "20 bitlik adresi iki 16 bitlik değerle anlatır.",
    "Segment ile ofseti doğrudan toplamak. Segment önce 16 ile çarpılır.",
    ["asm8086|physical address", "Fiziksel adres bu hesabın sonucudur."],
  ),
  "asm8086|paragraph": t(
    "mov ax, 1000h\nmov bx, 1001h ; bir sonraki paragraf, 16 bayt ileride\nsub bx, ax\n; Sonuç: BX = 1",
    "Segment değerindeki 1'in neden 16 bayt ettiğini açıklar.",
    "Segmenti 1 artırınca adresin 1 bayt ilerlediğini sanmak.",
  ),
  "asm8086|variable": t(
    "inc word [sayac]\nmov ax, [sayac]\nhlt\n; Sonuç: AX = 6\nsayac: dw 5",
    "Yazmaçlar yetmediğinde değeri adıyla saklatır.",
    "Veriyi komutların akışına koymak. İşlemci baytları komut sanıp yürütür.",
  ),
  "asm8086|uninitialized data": t(
    "mov byte [yer], 3\nmov al, [yer]\nhlt\n; Sonuç: AL = 3\nyer: resb 4 ; dört bayt ayır",
    "İlk değeri önemli olmayan alanı ayırır.",
    "Yazmadan okumak. Değerine güvenilemez.",
  ),
  "asm8086|displacement": t(
    "mov bx, dizi\nmov al, [bx + 2] ; 2 yer değiştirmedir\nhlt\n; Sonuç: AL = 30\ndizi: db 10, 20, 30",
    "Taban adresten sabit uzaklıktaki öğeye ulaştırır.",
    "Sözcük dizisinde öğe numarasını yazmak. Uzaklık bayt olarak verilir.",
  ),
  "asm8086|index register": t(
    "mov si, 1\nmov al, [dizi + si]\nhlt\n; Sonuç: AL = 20\ndizi: db 10, 20, 30",
    "Döngüde ilerleyerek dizinin öğelerini gezdirir.",
    "[cx] yazmak. Adreste yalnız BX, BP, SI ve DI kullanılabilir.",
  ),
  "asm8086|memory operand": t(
    "add word [sayi], 3\nmov ax, [sayi]\nhlt\n; Sonuç: AX = 10\nsayi: dw 7",
    "Değeri yazmaca almadan yerinde değiştirir.",
    "Bir komutta iki bellek işleneni kullanmak.",
  ),
  "asm8086|load effective address": t(
    "mov bx, 100\nmov si, 5\nlea ax, [bx + si + 3] ; bellek okunmaz\n; Sonuç: AX = 108",
    "Adres hesabını tek komutta yapar.",
    "Adresteki değeri getirdiğini sanmak. Bunun için MOV gerekir.",
  ),
  "asm8086|temporary register": t(
    "mov ax, 1\nmov bx, 2\nmov dx, ax ; geçici sakla\nmov ax, bx\nmov bx, dx\n; Sonuç: AX = 2, BX = 1",
    "Yer değiştirme gibi işlerde değeri kaybettirmez.",
    "Dolu bir yazmacı geçici diye kullanmak.",
  ),
  "asm8086|index": t(
    "mov si, 2\nshl si, 1 ; sözcük: bayt uzaklığı = indis x 2\nmov ax, [dizi + si]\nhlt\n; Sonuç: AX = 300\ndizi: dw 100, 200, 300",
    "Kaçıncı öğeyi istediğini anlatır.",
    "Sözcük dizisinde indisi 2 ile çarpmamak.",
  ),
  "asm8086|element size": t(
    "mov ax, [dizi + 2]\nhlt\n; Sonuç: AX = 8\ndizi: dw 7, 8",
    "Bir sonraki öğe için adresin ne kadar artacağını belirler.",
    "Sözcük dizisinde SI'yı 1 artırmak.",
  ),
  "asm8086|translation table": t(
    "mov bx, tablo\nmov al, 11\nxlatb ; AL = [BX + AL]\nhlt\n; Sonuç: AL = 'B'\ntablo: db \"0123456789ABCDEF\"",
    "Hesaplamak yerine karşılığı tablodan okutur.",
    "Tablodan büyük indis vermek. Rastgele bir bayt gelir.",
  ),
  "asm8086|set": t(
    "mov al, 0\nor al, 100b\n; Sonuç: AL = 4",
    "Ötekilere dokunmadan bir biti 1 yapar.",
    "ADD ile yapmak. Bit zaten 1 ise elde üst bite taşar.",
    ["asm8086|clear", "Temizlemek biti 0 yapar."],
  ),
  "asm8086|clear": t(
    "mov al, 111b\nand al, 11111101b\n; Sonuç: AL = 5",
    "Ötekilere dokunmadan bir biti 0 yapar.",
    "Maskeyi çevirmeyi unutmak. O zaman yalnız o bit kalır.",
    ["asm8086|set", "Kurmak biti 1 yapar."],
  ),
  "asm8086|toggle / complement": t(
    "mov al, 1\nxor al, 1\nxor al, 1\n; Sonuç: AL = 1",
    "Açık olanı kapatır, kapalı olanı açar.",
    "Biti kesin olarak kapatmak isterken kullanmak. Kapalıysa açılır.",
  ),
  "asm8086|shift": t(
    "mov al, 3\nshl al, 1\nshl al, 1\n; Sonuç: AL = 12",
    "İkinin kuvvetleriyle hızlı çarpma ve bölme yapar.",
    "8086'da shl al, 2 yazmak. Sayı CL'ye konur ya da 1'er kaydırılır.",
  ),
  "asm8086|arithmetic shift": t(
    "mov al, -8\nsar al, 1\n; Sonuç: AL = 0FCh",
    "Eksi sayıyı işaretini koruyarak ikiye böler: -8 iken -4.",
    "İşaretli sayıda SHR kullanmak. Üst bit 0 olur ve sayı artıya döner.",
  ),
  "asm8086|rotate through carry": t(
    "mov al, 80h\nclc\nrcl al, 1 ; üst bit CF'ye, CF en alta\n; Sonuç: AL = 0, CF = 1",
    "32 bitlik kaydırmada iki sözcüğü birbirine bağlar.",
    "Önce CF'yi temizlememek. Eski elde sayıya karışır.",
  ),
  "asm8086|stc / clc / cmc": t(
    "stc\ncmc\n; Sonuç: CF = 0",
    "Çok sözcüklü hesaba başlarken eldeyi hazırlar.",
    "ADC döngüsünden önce CLC yazmamak.",
  ),
  "asm8086|subtract with borrow": t(
    "; 00010000h - 1\nmov ax, 0\nmov dx, 1\nsub ax, 1\nsbb dx, 0\n; Sonuç: AX = 0FFFFh, DX = 0",
    "16 bitten büyük sayıları parça parça çıkarır.",
    "Düşük parçada da SBB kullanmak. İlk adım SUB ile yapılır.",
  ),
  "asm8086|doubleword": t(
    "mov ax, 300\nmov bx, 300\nmul bx ; sonuç DX:AX\n; Sonuç: DX = 1, AX = 5F90h",
    "16 bite sığmayan sonucu iki yazmaçta tutar.",
    "Yalnız AX'e bakmak. Üst yarı DX'tedir.",
  ),
  "asm8086|implicit operand": t(
    "mov al, 100\nmov bl, 4\nmul bl ; AL yazılmadan kullanılır\n; Sonuç: AX = 400",
    "Komutun habersiz okuduğu ve yazdığı yerleri hatırlatır.",
    "16 bitlik MUL'un DX'i de değiştirdiğini unutmak.",
  ),
  "asm8086|dividend": t(
    "mov ax, 100\nmov bl, 7\ndiv bl\n; Sonuç: AL = 14, AH = 2",
    "DIV'den önce hangi yazmacın hazırlanacağını söyler.",
    "16 bitlik bölmede DX'i sıfırlamamak.",
    ["asm8086|divisor", "Bölen komuta yazılan işlenendir."],
  ),
  "asm8086|divisor": t(
    "mov dx, 0\nmov ax, 1000\nmov bx, 10\ndiv bx\n; Sonuç: AX = 100, DX = 0",
    "Boyu, sonucun hangi yazmaçlara yazılacağını belirler.",
    "div 10 yazmak. Bölen sabit olamaz.",
    ["asm8086|dividend", "Bölünen AX ya da DX:AX'tedir."],
  ),
  "asm8086|quotient / remainder": t(
    "mov ax, 17\nmov bl, 5\ndiv bl\n; Sonuç: AL = 3, AH = 2",
    "Sayıyı basamaklarına ayırırken ikisi birden gerekir.",
    "Bölümle kalanın yerini karıştırmak. Baytta AL bölüm, AH kalandır.",
  ),
  "asm8086|long division": t(
    "; 186A0h (100.000) / 10\nmov ax, 1\nmov dx, 0\nmov bx, 10\ndiv bx ; önce üst sözcük\nmov cx, ax\nmov ax, 86A0h\ndiv bx ; kalan DX'te devam eder\n; Sonuç: CX = 0, AX = 10000, DX = 0",
    "Bölümü 16 bite sığmayan sayılarda taşma hatasını önler.",
    "İki adım arasında DX'i sıfırlamak. Kalan kaybolur.",
  ),
  "asm8086|top of stack": t(
    "mov ax, 1\npush ax\nmov ax, 2\npush ax\npop bx ; tepedeki değer\npop cx\n; Sonuç: BX = 2, CX = 1",
    "POP'un hangi değeri vereceğini söyler.",
    "Değerlerin itildiği sırada çıkacağını sanmak.",
  ),
  "asm8086|lifo": t(
    "mov ax, 1\nmov bx, 2\npush ax\npush bx\npop ax\npop bx\n; Sonuç: AX = 2, BX = 1",
    "Yazmaçları geri yüklerken ters sıra gerektiğini açıklar.",
    "Aynı sırayla çekmek. Değerler yer değiştirir.",
  ),
  "asm8086|procedure / subroutine": t(
    "mov ax, 5\ncall iki\nhlt\niki:\nadd ax, ax\nret\n; Sonuç: AX = 10",
    "Aynı işi bir kez yazıp birçok yerden çağırtır.",
    "RET yazmamak. Yürütme sonraki satırlara akar.",
  ),
  "asm8086|near / far call": t(
    "call yakin ; yalnız IP yığına konur\nhlt\nyakin:\nmov al, 1\nret\n; Sonuç: AL = 1",
    "Dönüş için yığına ne kadar bilgi konduğunu belirler.",
    "Uzak çağrılan yordamdan RET ile dönmek. RETF gerekir.",
  ),
  "asm8086|parameter / argument": t(
    "mov ax, 6\npush ax ; parametre yığından geçer\ncall kare\nhlt\nkare:\npush bp\nmov bp, sp\nmov ax, [bp + 4]\nmul ax\npop bp\nret 2\n; Sonuç: AX = 36",
    "Yordamı farklı değerlerle kullandırır.",
    "[bp + 2] okumak. Orada dönüş adresi vardır.",
  ),
  "asm8086|stack frame": t(
    "mov ax, 9\npush ax\ncall al1\nhlt\nal1:\npush bp\nmov bp, sp ; çerçeve kuruldu\nmov bx, [bp + 4]\npop bp\nret 2\n; Sonuç: BX = 9",
    "Her çağrının parametre ve yerellerini ayrı tutar.",
    "Çıkarken BP'yi geri yüklememek. Çağıranın çerçevesi bozulur.",
  ),
  "asm8086|local variable": t(
    "call hesap\nhlt\nhesap:\npush bp\nmov bp, sp\nsub sp, 2 ; bir sözcük yer\nmov word [bp - 2], 8\nmov ax, [bp - 2]\nmov sp, bp ; yeri geri ver\npop bp\nret\n; Sonuç: AX = 8",
    "Yordamın geçici verisini ötekilerden ayrı tutar.",
    "SP'yi geri almadan RET yazmak. Yanlış adrese dönülür.",
  ),
  "asm8086|recursion": t(
    "; 4! = 24\nmov ax, 1\nmov cx, 4\ncall carp\nhlt\ncarp:\ncmp cx, 1\njbe bitti\nmul cx\ndec cx\ncall carp\nbitti:\nret\n; Sonuç: AX = 24",
    "Kendine benzeyen küçük işlere bölünen problemleri kısa yazdırır.",
    "Bitiş koşulunu unutmak. Yığın dolar.",
  ),
  "asm8086|base case": t(
    "mov cx, 3\ncall in\nhlt\nin:\ncmp cx, 0\nje bitti ; bitiş koşulu\ndec cx\ncall in\nbitti:\nret\n; Sonuç: CX = 0",
    "Çağrı zincirinin bir yerde durmasını sağlar.",
    "Koşula hiç ulaşmayan bir değerle başlamak.",
  ),
  "asm8086|stack overflow": t(
    "mov cx, 3\nsakla:\npush cx\nloop sakla\nadd sp, 6 ; üç sözcüğü geri ver\n; Sonuç: CX = 0",
    "Bir döngüde çekilmeden itilen değerlerin sonucunu açıklar.",
    "Taşmada uyarı beklemek. 8086 denetlemez, başka veriler ezilir.",
  ),
  "asm8086|string instruction": t(
    "mov si, dizi\nlodsw\nhlt\n; Sonuç: AX = 500\ndizi: dw 500",
    "Okuma ile adres ilerletmeyi tek komutta yapar.",
    "Adından yalnız metin için olduğunu sanmak. Her tür dizide kullanılır.",
  ),
  "asm8086|block move": t(
    "mov si, kaynak\nmov di, hedef\nmov cx, 3\ncld\nrep movsb\nmov al, [hedef + 2]\nhlt\n; Sonuç: AL = 3, CX = 0\nkaynak: db 1, 2, 3\nhedef: db 0, 0, 0",
    "Büyük alanı kısa kodla kopyalar.",
    "Üst üste binen alanlarda yönü düşünmemek. Kaynak okunmadan ezilir.",
  ),
  "asm8086|load / store": t(
    "mov si, a\nlodsb ; yükle\nmov di, b\nstosb ; sakla\nmov bl, [b]\nhlt\n; Sonuç: BL = 4\na: db 4\nb: db 0",
    "Kopyalarken arada değeri değiştirmeye izin verir.",
    "LODS'u REP ile kullanmak. Yalnız son değer kalır.",
  ),
  "asm8086|repe / repne": t(
    "mov di, metin\nmov al, 'l'\nmov cx, 5\ncld\nrepne scasb ; bulunana ya da CX bitene kadar\nhlt\n; Sonuç: ZF = 1, CX = 2\nmetin: db \"kalem\"",
    "Aramayı ve karşılaştırmayı tek satıra indirir.",
    "Bulunan yerin DI olduğunu sanmak. DI bir sonrakini gösterir.",
  ),
  "asm8086|scan": t(
    "mov di, dizi\nmov al, 0\nmov cx, 4\ncld\nrepne scasb\ndec di\nmov bl, [di]\nhlt\n; Sonuç: BL = 0\ndizi: db 5, 6, 0, 7",
    "Metnin sonundaki 0 gibi bir değeri hızlı bulur.",
    "CX'i ayarlamadan başlamak. Tarama alanın dışına taşar.",
  ),
  "asm8086|calling convention": t(
    "; Giriş: AX, BX. Çıkış: AX. Korunan: BX.\nmov ax, 2\nmov bx, 3\ncall topla\nhlt\ntopla:\nadd ax, bx\nret\n; Sonuç: AX = 5, BX = 3",
    "Yordamı içine bakmadan doğru kullandırır.",
    "Değiştirilen yazmacı belgeye yazmamak.",
  ),
  "asm8086|string library": t(
    'mov si, metin\nxor cx, cx\nsay:\nlodsb\ncmp al, 0\nje son\ninc cx\njmp say\nson:\nhlt\n; Sonuç: CX = 5\nmetin: db "kalem", 0',
    "Uzunluk ve kopya gibi işleri bir kez yazdırır.",
    "Metnin sonuna 0 koymayı unutmak. Uzunluk bulan yordam durmaz.",
  ),
  "asm8086|interrupt pointer table": t(
    "mov bx, 21h\nshl bx, 1\nshl bx, 1 ; tip x 4 = tablodaki yer\n; Sonuç: BX = 84h",
    "Kesme numarasından yordamın adresini buldurur.",
    "Önce CS'in durduğunu sanmak. Önce IP, sonra CS yazılıdır.",
  ),
  "asm8086|interrupt-enable flag": t(
    "sti\ncli\n; Sonuç: IF = 0",
    "Aygıtlardan gelen kesmelerin alınıp alınmayacağını belirler.",
    "INT komutunu da durdurduğunu sanmak. Yazılım kesmesi yine çalışır.",
  ),
  "asm8086|polling": t(
    "bekle:\nin al, 60h ; örnek durum portu\ntest al, 1\njz bekle ; hazır değilse yeniden sor",
    "Aygıtın hazır olmasını en basit yolla bekletir.",
    "Süre sınırı koymamak. Aygıt yanıt vermezse program takılır.",
  ),
  "asm8086|read-modify-write": t(
    "mov al, [kutu]\nor al, 00000100b\nmov [kutu], al\nhlt\n; Sonuç: AL = 85h\nkutu: db 10000001b",
    "Aynı bayttaki öteki ayarları korur.",
    "Doğrudan yeni değeri yazmak. Öteki bitler sıfırlanır.",
  ),
  "asm8086|zero extension": t(
    "mov al, 200\nxor ah, ah\n; Sonuç: AX = 200",
    "İşaretsiz baytı 16 bitlik hesaba hazırlar.",
    "Eksi sayıda kullanmak. Orada CBW gerekir.",
    [
      "asm8086|sign extension",
      "İşaret genişletme üst bitleri işaret bitiyle doldurur.",
    ],
  ),
  "asm8086|immediate shift count": t(
    "mov al, 1\nmov cl, 4\nshl al, cl ; 8086'da sayı CL'den verilir\n; Sonuç: AL = 16",
    "Eski işlemcide çalışan kod yazmayı sağlar.",
    "shl al, 4 yazmak. Bu biçim 80186 ile gelmiştir.",
  ),
  "asm8086|origin": t(
    "org 100h\nmov ax, 5\n; Sonuç: AX = 5",
    "Etiket adreslerinin programın yükleneceği yere göre hesaplanmasını sağlar.",
    "ORG'un programı taşıdığını sanmak. Yalnız adres hesabını değiştirir.",
  ),
  "asm8086|equate": t(
    "ADET equ 5\nmov cx, ADET\n; Sonuç: CX = 5",
    "Sayıya ad verir ve tek yerden değiştirtir.",
    "Bellekte yer kapladığını sanmak. Çevirme sırasında yerine sayı konur.",
  ),
  "asm8086|binary-coded decimal": t(
    "mov al, 25h ; BCD olarak 25\nmov bl, al\nand bl, 0Fh ; birler basamağı\n; Sonuç: BL = 5",
    "Saat ve gösterge gibi rakam rakam çalışan aygıtlarda kullanılır.",
    "25h'yi 37 diye okumak. BCD'de her yarım bayt bir rakamdır.",
  ),
  "asm8086|packed bcd": t(
    "mov al, 38h\nadd al, 45h\ndaa\n; Sonuç: AL = 83h",
    "İki rakamı tek bayta sığdırır.",
    "Toplamadan sonra DAA yazmamak.",
    ["asm8086|unpacked bcd", "Paketsiz BCD'de her bayt tek rakam taşır."],
  ),
  "asm8086|unpacked bcd": t(
    "mov al, 7\nmov bl, 8\nmul bl\naam ; 56 -> AH = 5, AL = 6\n; Sonuç: AH = 5, AL = 6",
    "Rakamları '0' ekleyip doğrudan yazdırmayı sağlar.",
    "AH'yi temizlemeden AAA kullanmak.",
    ["asm8086|packed bcd", "Paketli BCD bir bayta iki rakam koyar."],
  ),
  "asm8086|decimal adjust": t(
    "mov al, 19h\nadd al, 1\ndaa\n; Sonuç: AL = 20h",
    "İkilik toplamanın sonucunu ondalık rakamlara uydurur.",
    "INC'ten sonra kullanmak. DAA, AL ile yapılan ADD ya da ADC'den sonra yazılır.",
  ),
  "asm8086|ascii adjust": t(
    "mov ah, 0\nmov al, '8'\nadd al, '5'\naaa ; 13 -> AH = 1, AL = 3\n; Sonuç: AH = 1, AL = 3",
    "Rakam karakterleriyle doğrudan toplama yaptırır.",
    "Sonucu yazdırırken yeniden '0' eklemeyi unutmak.",
  ),
  "asm8086|auxiliary carry flag": t(
    "mov al, 18h\nadd al, 9\n; Sonuç: AL = 21h, AF = 1",
    "DAA'nın düzeltme yapıp yapmayacağını belirler.",
    "Bununla atlama yapmaya çalışmak. AF için koşullu atlama yoktur.",
  ),
  "asm8086|complement carry": t(
    "clc\ncmc\n; Sonuç: CF = 1",
    "Yordamdan dönen başarı bilgisini tersine çevirebilir.",
    "CLC ile karıştırmak. CLC her zaman 0 yapar.",
  ),
  "asm8086|interrupt enable": t(
    "cli\nsti\n; Sonuç: IF = 1",
    "Kısa bir süre kapatılan kesmeleri yeniden açar.",
    "CLI'den sonra STI yazmamak. Klavye ve saat yanıt vermez.",
  ),
  "asm8086|critical section": t(
    "cli\ninc word [sayac] ; kesme araya giremez\nsti\nmov ax, [sayac]\nhlt\n; Sonuç: AX = 1, IF = 1\nsayac: dw 0",
    "Kesme yordamıyla paylaşılan verinin yarım kalmasını önler.",
    "Bölümü uzun tutmak. Kesmeler gecikir.",
  ),
  "asm8086|load ah from flags": t(
    "stc\nlahf\nand ah, 1 ; bit 0 = CF\n; Sonuç: AH = 1",
    "Bayrakları yazmaçta saklayıp incelettirir.",
    "OF'yi de aramak. LAHF yalnız SF, ZF, AF, PF ve CF'yi kopyalar.",
  ),
  "asm8086|halt": t(
    "mov al, 7\nhlt\n; Sonuç: AL = 7",
    "Programın veriye akmasını önler.",
    "Yordamlardan önce yazmamak. Yürütme yordamın içine girer.",
  ),
  "asm8086|semaphore": t(
    "mov al, 1\nxchg al, [kilit] ; eski değeri al, 1 yaz\nhlt\n; Sonuç: AL = 0\nkilit: db 0",
    "Paylaşılan kaynağın boş olup olmadığını tek adımda sorup kapatır.",
    "Önce okuyup sonra yazmak. Araya başka işlemci girebilir.",
  ),
  "asm8086|display": t(
    "mov bx, desen\nmov al, 2\nxlatb ; 2 rakamının çubukları\nout 82h, al ; sanal yedi parçalı gösterge\nhlt\n; Sonuç: AL = 5Bh\ndesen: db 3Fh, 06h, 5Bh, 4Fh",
    "Sayıyı insanın okuyacağı rakama dönüştürür.",
    "Rakamın kendisini göndermek. Gösterge hangi çubukların yanacağını bekler.",
  ),
  "asm8086|local label": t(
    "yordam:\nmov cx, 2\n.tur:\nloop .tur ; yalnız bu yordama ait ad\n; Sonuç: CX = 0",
    "Aynı kısa adı birçok yordamda kullandırır.",
    "Başka bir ana etiketin altından aynı adla ulaşmaya çalışmak.",
  ),
  "asm8086|software interrupt": t(
    "; Gerçek DOS ortamında ekrana A yazar:\n; mov ah, 2\n; mov dl, 'A'\n; int 21h\nmov ah, 2\n; Sonuç: AH = 2",
    "İşletim sisteminin hazır hizmetlerini çağırır.",
    "Numarayı AH yerine başka yazmaca koymak.",
  ),
  "asm8086|undefined": t(
    "mov al, 3\nmov bl, 4\nmul bl ; ZF ve SF burada tanımsızdır\n; Sonuç: AX = 12",
    "Komuttan sonra hangi bayrağa bakılmayacağını söyler.",
    "MUL'dan sonra JZ yazmak. Önce CMP ile karşılaştır.",
  ),
  "asm8086|processor": t(
    "mov al, 5   ; işlemci bu komutu getirir, çözer ve yürütür\nadd al, 2   ; sonra sıradakine geçer\n; Sonuç: AL = 7",
    "Programdaki her işi sırayla yapan parçadır.",
    "İşlemciyi bellekle karıştırmak. Program ve veri bellekte durur, işlemci onları okur.",
    ["asm8086|memory", "Bellek saklar, işlemci işler."],
  ),
  "asm8086|embedded system": t(
    "mov al, 0Fh\nout 80h, al ; cihazın çıkış kapısı: dört LED yanar\n; Sonuç: AL = 0Fh",
    "Çamaşır makinesi, asansör ve kumanda gibi cihazların içinde çalışır.",
    "Masaüstü bilgisayar gibi bol bellek ve ekran beklemek.",
  ),
  "asm8086|fetch": t(
    "mov al, 5 ; işlemci önce B0h, sonra 05h baytını bellekten alır\n; Sonuç: AL = 5",
    "Her komutun ilk aşamasıdır; adresi CS:IP verir.",
    "Getirmeyi yürütme sanmak. Bayt alınır ama yazmaçlar henüz değişmez.",
    ["asm8086|execute", "Yürütme, getirilen ve çözülen komutun işini yapar."],
  ),
  "asm8086|decode": t(
    "inc ax ; 40h baytı “AX’i bir artır” diye çözülür\n; Sonuç: AX = 1",
    "Baytın hangi komut ve hangi yazmaç olduğunu belirler.",
    "Baytların kendi başına komut ya da veri olduğunu sanmak. IP oraya gelirse veri de komut gibi çözülür.",
  ),
  "asm8086|execute": t(
    "mov ax, 2\nadd ax, 3 ; toplama bu aşamada yapılır, bayraklar da burada değişir\n; Sonuç: AX = 5",
    "Yazmaç, bellek ve bayraklar bu aşamada değişir.",
    "İzleme ekranında sarı satırı yürütülmüş sanmak. O satır sıradakidir.",
  ),
  "asm8086|instruction queue": t(
    "    jmp son    ; kuyruktaki sonraki baytlar atılır\n    mov al, 1\nson:\n    mov bl, 2\n; Sonuç: AL = 0, BL = 2",
    "Bir komut yürürken sonrakiler hazır bekler; program hızlanır.",
    "Kuyruğun komut sırasını değiştirdiğini sanmak. Yalnız baytları önceden okur.",
  ),
  "asm8086|linker": t(
    "; topla.obj ve ana.obj ayrı çevrilir, bağlayıcı birleştirir:\n; nasm -f obj ana.asm\n; Buradaki programlar tek dosyadır, bağlayıcı gerekmez.\nmov ax, 1\n; Sonuç: AX = 1",
    "Ayrı dosyalardaki etiketleri birbirine bağlar.",
    "“Etiket bulunamadı” bağlama hatasını yazım hatası sanmak. Öteki dosya bağlamaya verilmemiş olabilir.",
  ),
  "asm8086|debugger": t(
    "mov cx, 3\nsub cx, 1 ; Adımla: CX kutusunda 3 yerine 2 görünür\n; Sonuç: CX = 2",
    "Hatalı değerin ilk ortaya çıktığı komutu buldurur.",
    "Programı baştan sona çalıştırıp yalnız son değere bakmak.",
  ),
  "asm8086|emulator": t(
    "mov ax, 1234h ; bu komutu bilgisayarındaki işlemci değil, 8086’yı taklit eden program yürütür\n; Sonuç: AX = 1234h",
    "Gerçek 8086 olmadan aynı komutları denetir.",
    "Süreleri gerçek donanımla bir tutmak. Laboratuvardaki hız gerçek 8086 hızı değildir.",
  ),
  "asm8086|compiler": t(
    "; C++: int toplam = 2 + 3;\nmov ax, 2\nadd ax, 3 ; derleyicinin üretebileceği komutlardan biri\n; Sonuç: AX = 5",
    "Bir satır C++ kodundan birkaç makine komutu üretir.",
    "Derleyici ile çeviriciyi bir saymak.",
    [
      "asm8086|assembler",
      "Çevirici her Assembly komutunu karşılığı olan makine komutuna çevirir.",
    ],
  ),
  "asm8086|far pointer": t(
    "les bx, [adres]\nhlt\n; Sonuç: BX = 0010h\nadres: dw 0010h, 0200h ; önce ofset, sonra segment",
    "Başka segmentteki veriyi tek değişkende gösterir.",
    "Segmenti önce yazmak. Bellekte önce ofset durur.",
  ),
  "asm8086|interrupt type": t(
    "mov word [180h], yordam ; tip 60h × 4 = 180h\nmov [182h], cs\nint 60h\nhlt\nyordam:\nmov al, 9\niret\n; Sonuç: AL = 9",
    "Hangi yordamın çalışacağını tablodan seçer.",
    "Tablo adresini tipin kendisi sanmak. Her girdi 4 bayttır; tip 4 ile çarpılır.",
  ),
  "asm8086|interrupt return": t(
    "mov word [180h], yordam\nmov [182h], cs\nmov cx, 1\nint 60h\nadd cx, 1 ; IRET buraya döner\nhlt\nyordam:\nadd cx, 5\niret\n; Sonuç: CX = 7",
    "Kesilen program kaldığı yerden, eski bayraklarıyla sürer.",
    "RET yazmak. RET bayrakları ve CS’yi yığında bırakır.",
    [
      "asm8086|return address",
      "RET yalnız bu adresi geri alır; bayraklara dokunmaz.",
    ],
  ),
  "asm8086|interrupt on overflow": t(
    "mov word [10h], tasma ; tip 4 × 4 = 10h\nmov [12h], cs\nmov al, 100\nadd al, 50 ; 150, işaretli bayta sığmaz: OF = 1\ninto\nhlt\ntasma:\nmov bl, 1\niret\n; Sonuç: BL = 1",
    "İşaretli taşmayı her toplamadan sonra ayrı koşul yazmadan yakalar.",
    "CF için kullanmak. INTO yalnız OF bayrağına bakar.",
  ),
  "asm8086|trap flag": t(
    "; Hata ayıklayıcı TF’yi 1 yapar ve her komuttan sonra durur.\npushf\npop ax\nor ax, 0100h ; bit 8: TF\nand ax, 0100h\n; Sonuç: AX = 0100h",
    "Adım adım çalıştırma bu bayrakla yapılır.",
    "TF’yi değiştiren bir komut aramak. Doğrudan komutu yoktur; bayraklar yığın üzerinden yazılır.",
  ),
  "asm8086|breakpoint": t(
    "; Hata ayıklayıcı, durulacak komutun ilk baytını CCh (int3) yapar.\n; Program oraya gelince denetim ona geçer:\nmov al, 1\n; int3 ; burada durup AL'ye bakılır\nadd al, 1\n; Sonuç: AL = 2",
    "Programı istediğin satırda durdurup değerleri okutur.",
    "Kesme noktasını hatanın göründüğü satıra koymak. Değer çoğu zaman daha önce bozulur.",
  ),
  "asm8086|service call": t(
    "; Gerçek DOS ortamında tuş okur:\n; mov ah, 1\n; int 21h      ; okunan karakter AL’de\nmov ah, 1 ; hizmet numarası AH’ye yazılır\n; Sonuç: AH = 1",
    "Ekran ve klavye için ortamın hazır yordamlarını kullandırır.",
    "Bu hizmetleri 8086 komutu sanmak. INT 21h yalnız DOS’ta, INT 10h yalnız PC BIOS’unda vardır.",
  ),
  "asm8086|basic input/output system": t(
    "; Gerçek PC’de ekrana A yazar:\n; mov ah, 0Eh\n; mov al, 'A'\n; int 10h\nmov ah, 0Eh ; ekrana karakter yazma hizmeti\n; Sonuç: AH = 0Eh",
    "İşletim sistemi yüklenmeden önce de ekran, klavye ve disk hizmeti verir.",
    "Her 8086 kartında bulunduğunu sanmak. Gömülü bir kartta BIOS olmayabilir.",
  ),
  "asm8086|dispatcher": t(
    "mov ah, 2\ncmp ah, 1\nje birinci\ncmp ah, 2\nje ikinci\nhlt\nbirinci:\nmov bl, 10\nhlt\nikinci:\nmov bl, 20\nhlt\n; Sonuç: BL = 20",
    "Tek kesme numarasıyla birçok hizmet sunar.",
    "Tanınmayan numarayı unutmak. Son karşılaştırmadan sonra bir hata yolu bırak.",
  ),
  "asm8086|d and w bits": t(
    "add ax, bx ; 01 D8: işlem kodu 000000, D = 0, W = 1\n; Sonuç: AX = 0",
    "Aynı işlem kodunun bayt ve sözcük biçimlerini ayırır.",
    "D ve W’yi ikinci baytta aramak. İkisi de ilk baytın son iki bitidir.",
  ),
  "asm8086|modr/m byte": t(
    "mov cx, bx ; 89 D9: D9h = 11 011 001 (yazmaç kipi, BX, CX)\n; Sonuç: CX = 0",
    "Hangi yazmacın ve hangi bellek adresinin kullanıldığını taşır.",
    "Her komutta bulunduğunu sanmak. INC AX gibi tek baytlık komutlarda yoktur.",
  ),
  "asm8086|backward compatibility": t(
    "mov ax, 5\nadd ax, 6 ; bu baytlar gerçek kipte bugünkü PC işlemcisinde de aynı işi yapar\n; Sonuç: AX = 11",
    "Eski programların yeni işlemcide çalışmasını sağlar.",
    "Tersini de beklemek. Yeni işlemcinin komutları 8086’da çalışmaz.",
  ),
  "asm8086|current position": t(
    'mov cx, uzunluk\nhlt\nmetin: db "PraxByte"\nuzunluk equ $ - metin\n; Sonuç: CX = 8',
    "Metin değişince uzunluğu elle saymaktan kurtarır.",
    "$ satırını araya başka veri koyduktan sonra yazmak. O veri de sayılır.",
  ),
  "asm8086|clock period": t(
    "; 5 MHz’te bir saat 0,2 mikrosaniyedir.\nmov ax, bx ; 2 saat = 0,4 mikrosaniye\nadd ax, bx ; 3 saat = 0,6 mikrosaniye\n; Sonuç: AX = 0",
    "Bir döngünün ne kadar süreceğini hesaplatır.",
    "Her komutun bir saat sürdüğünü sanmak.",
  ),
  "asm8086|effective address time": t(
    "; [bx] için 5 saat, [bx+si+4] için 11 ya da 12 saat eklenir.\nmov bx, sayi\nmov al, [bx]\nhlt\nsayi: db 3\n; Sonuç: AL = 3",
    "Yavaş döngüde adresleme biçimini seçmeye yarar.",
    "Yazmaç işlenenine de eklemek. Süre yalnız bellek işleneninde vardır.",
  ),
  "asm8086|prefetch queue": t(
    "mov cx, 3\ntekrar:\nloop tekrar ; her atlama kuyruğu boşaltır\n; Sonuç: CX = 0",
    "Düz giden kodun neden dallanan koddan hızlı olduğunu açıklar.",
    "8088 ile 8086’yı bir saymak. 8088’in kuyruğu 4 bayttır.",
  ),
  "asm8086|wait": t(
    "; fild word [sayi] ; 8087 işe başlar\n; wait             ; 8086, 8087 bitene dek bekler\nmov ax, 1\n; Sonuç: AX = 1",
    "Yardımcı işlemcinin sonucunu erken okumayı önler.",
    "Zaman gecikmesi için kullanmak. WAIT süreye değil TEST ucuna bakar.",
  ),
  "asm8086|escape": t(
    "; fadd komutu D8h ile başlar: bir ESC komutu.\n; 8086 adresi hesaplar, işi 8087 yapar.\nmov ax, 0D8h\n; Sonuç: AX = 0D8h",
    "8087 matematik işlemcisinin komutlarını aynı programa yazdırır.",
    "Klavyedeki Esc tuşuyla ya da \\n gibi kaçış dizileriyle karıştırmak.",
  ),
  "asm8086|bus lock": t(
    "mov al, 1\n; Çok işlemcili kartta: lock xchg al, [kilit]\nxchg al, [kilit] ; LOCK, okuma ile yazma arasına kimseyi sokmaz\nhlt\nkilit: db 0\n; Sonuç: AL = 0",
    "İki işlemcinin aynı kaynağı birlikte almasını önler.",
    "Birkaç komutu birden koruduğunu sanmak. LOCK yalnız hemen ardından gelen komutu korur.",
  ),
};
