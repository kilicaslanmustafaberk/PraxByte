/** Assembly soru bankası, üçüncü bölüm (0.9.5): az sorusu olan dersler. Yanıtlar eğitim modelinde denetlenir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("asm8086", "");
const T = (
  yer: string,
  ad: string,
  ders: string,
  zorluk: TahminSorusu["zorluk"],
  kod: string,
  secenekler: [string, string, string, string],
  aciklama: string,
) =>
  t(
    ad,
    ders,
    zorluk,
    kod,
    secenekler,
    aciklama,
    `Program durunca ${yer} kaç olur?`,
  );

export const TAHMINLER_3: TahminSorusu[] = [
  T(
    "BX",
    "sifirdan-baslar",
    "a00-egitim-ortami",
    "Orta",
    `
        org 100h
        mov bx, ax
        mov ax, 3
        hlt`,
    ["0", "3", "100h", "1"],
    "Eğitim ortamı yazmaçları 0 ile başlatır; BX bu ilk değeri alır. Gerçek programda başlangıç değerine güvenme, kendin yaz.",
  ),
  T(
    "AX",
    "iki-yari-ayri",
    "a03-boyut",
    "Orta",
    `
        mov ax, 0A0Bh
        mov ah, al
        mov al, 1
        hlt`,
    ["0B01h", "0A01h", "010Bh", "0A0Bh"],
    "AH ve AL aynı yazmacın iki yarısıdır. Önce 0Bh üst yarıya kopyalanır, sonra alt yarı 1 olur.",
  ),
  T(
    "AX",
    "kendisiyle-topla",
    "a04-add",
    "Kolay",
    `
        mov ax, 5
        add ax, ax
        add ax, ax
        hlt`,
    ["20", "10", "15", "25"],
    "Kendisiyle toplamak ikiye katlar: 5, 10, 20. İkinci satır yeni değeri kullanır.",
  ),
  T(
    "BL",
    "tek-mi-cift-mi",
    "a08-atlamalar",
    "Orta",
    `
        mov al, 6
        mov bl, 0
        test al, 1
        jnz son
        mov bl, 1
son:    hlt`,
    ["1", "0", "6", "7"],
    "TEST yalnız en sağdaki bite bakar. 6'da o bit 0'dır; atlama olmaz ve BL 1 yapılır. BL = 1 çift demektir.",
  ),
  T(
    "BL",
    "isaretli-okununca",
    "a08-karar-kaliplari",
    "Zor",
    `
        mov al, 200
        mov bl, 1
        cmp al, 100
        jg son
        mov bl, 2
son:    hlt`,
    ["2", "1", "200", "100"],
    "JG işaretli karşılaştırır; bayt olarak 200, -56 okunur ve 100'den büyük sayılmaz. İşaretsiz sayı için JA gerekir.",
  ),
  T(
    "AX",
    "sayaci-topla",
    "a09-loop",
    "Orta",
    `
        mov ax, 0
        mov cx, 4
don:    add ax, cx
        loop don
        hlt`,
    ["10", "4", "6", "16"],
    "CX her turda bir azalır: 4 + 3 + 2 + 1 = 10. CX 0 olunca döngüden çıkılır.",
  ),
  T(
    "AL",
    "ikinci-harf",
    "a10-veri-tanimi",
    "Kolay",
    `
        mov al, [harf + 1]
        hlt
harf:   db 'A', 'B', 'C'`,
    ["66", "65", "67", "1"],
    "Harfler bellekte sayı olarak durur: A 65, B 66. harf + 1 ikinci baytın adresidir.",
  ),
  T(
    "BX",
    "uclu-kaydirma",
    "a11-xchg",
    "Orta",
    `
        mov ax, 1
        mov bx, 2
        mov cx, 3
        xchg ax, bx
        xchg bx, cx
        hlt`,
    ["3", "1", "2", "0"],
    "İlk takasla AX = 2, BX = 1 olur. İkincisi BX ile CX'i değiştirir: BX = 3, CX = 1.",
  ),
  T(
    "DX",
    "ust-yari-dxte",
    "a13-carpma",
    "Zor",
    `
        mov ax, 1000h
        mov bx, 20h
        mul bx
        hlt`,
    ["2", "0", "20h", "1000h"],
    "1000h × 20h = 20000h, 16 bite sığmaz. 16 bitlik MUL alt yarıyı AX'e, taşan üst yarıyı DX'e yazar.",
  ),
  T(
    "AX",
    "iki-kez-cagir",
    "a14-call-ret",
    "Kolay",
    `
        mov ax, 3
        call kat
        call kat
        hlt
kat:    add ax, ax
        ret`,
    ["12", "6", "3", "24"],
    "Her CALL yordamı bir kez çalıştırır ve RET sonraki satıra döner: 3, 6, 12.",
  ),
  T(
    "BL",
    "rep-ile-doldur",
    "a15-movs-lods-stos",
    "Orta",
    `
        cld
        mov di, hedef
        mov al, 7
        mov cx, 3
        rep stosb
        mov bl, [hedef + 3]
        hlt
hedef:  db 1, 1, 1, 1`,
    ["1", "7", "0", "3"],
    "REP üç bayt yazar: hedef, hedef + 1 ve hedef + 2. Dördüncü bayt eski değerinde kalır.",
  ),
  T(
    "BX",
    "bilinmeyen-hizmet",
    "a16-hizmet",
    "Zor",
    `
        mov word [01C0h], hizmet
        mov word [01C2h], 0
        mov bx, 0
        mov ah, 2
        int 70h
        mov ah, 3
        int 70h
        hlt
hizmet: cmp ah, 1
        jne iki
        inc bx
        iret
iki:    add bx, 10
        iret`,
    ["20", "10", "11", "0"],
    "Yordam yalnız 1'i ayırır; geri kalan her numarayı 2 sanır. AH = 3 de 10 ekler. Tanınmayan numara ayrıca denetlenmelidir.",
  ),
  T(
    "AX",
    "hizmetin-yaniti",
    "a16-hizmet",
    "Orta",
    `
        mov word [01C0h], hizmet
        mov word [01C2h], 0
        mov ah, 1
        int 70h
        hlt
hizmet: mov al, 5
        iret`,
    ["0105h", "5", "0501h", "1"],
    "Hizmet yanıtı AL'ye yazar, seçim numarası AH'de kalır. AX ikisini birlikte gösterir: 01h ve 05h.",
  ),
  T(
    "AX",
    "elde-ile-artir",
    "a19-bayrak",
    "Orta",
    `
        mov ax, 5
        stc
        adc ax, 0
        hlt`,
    ["6", "5", "1", "4"],
    "STC elde bayrağını 1 yapar. ADC toplamaya bu biti de katar: 5 + 0 + 1 = 6.",
  ),
];
