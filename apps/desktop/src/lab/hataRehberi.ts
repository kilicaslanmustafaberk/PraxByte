/**
 * Assembly laboratuvarının Türkçe hata rehberi (0.9.4). Kalıp, özgün NASM iletisine ya da PraxByte ön
 * denetim koduna bakar. NASM örneklerini `tools/egitim/hata-dogrula.mjs` gerçek NASM ile sınar.
 * İlk uyan madde kullanılır.
 */
import type { HataMaddesi } from "../cpplab/hataRehberi.ts";
import { cev } from "../dil/index.ts";
import type { LabNeden } from "./types.ts";

export type AsmHatasi = HataMaddesi & { hatirla: string };

export const ASM_HATALARI: readonly AsmHatasi[] = [
  {
    id: "asm-8086-disi",
    kalip: /no instruction for this cpu level|^DENETIM:SOZCUK/i,
    ad: cev("8086'da olmayan komut ya da yazmaç"),
    anlam: cev("Yazdığın biçim 8086'dan sonraki işlemcilerde var."),
    neden: cev(
      "EAX gibi 32 bit yazmaçlar, PUSH 5 ve SHL AX, 4 gibi yazımlar 8086'da yoktur. Sayıyı önce yazmaca koy; birden fazla kaydırmada sayıyı CL'ye yaz.",
    ),
    yanlis: "push 5",
    dogru: "mov ax, 5\npush ax",
    ders: "asm8086.a03-gecersiz-bicimler",
    hatirla: cev("8086 yazmaçları 16 bittir: AX, BX, CX, DX, SI, DI, BP, SP."),
  },
  {
    id: "asm-masm-ptr",
    kalip: /not a NASM keyword|symbol `(?:ptr|offset|@data)' not defined/i,
    ad: cev("Başka çeviricinin yazımı"),
    anlam: cev(
      "PTR, OFFSET ve @data MASM ve emu8086 yazımıdır; NASM bunları tanımaz.",
    ),
    neden: cev(
      "Kod bir kitaptan ya da emu8086 örneğinden alınmış olabilir. “byte ptr [bx]” yerine “byte [bx]”, “offset mesaj” yerine yalnız “mesaj” yaz.",
    ),
    yanlis: "mov byte ptr [bx], 5",
    dogru: "mov byte [bx], 5",
    ders: "asm8086.a03-boyut",
    hatirla: cev(
      "NASM'de ad adresi, köşeli ayraç ise o adresteki değeri gösterir.",
    ),
  },
  {
    id: "asm-koseli",
    kalip: /expecting \] at end of memory operand/i,
    ad: cev("Köşeli ayraç kapanmamış"),
    anlam: cev("Bellek adresi “[” ile açıldı ama “]” ile kapanmadı."),
    neden: cev("Adresin sonundaki “]” unutulmuş olabilir."),
    yanlis: "mov ax, [bx",
    dogru: "mov ax, [bx]",
    ders: "asm8086.a02-isaretci-indis",
    hatirla: cev("Bellek işleneni [ ile açılır, ] ile kapanır."),
  },
  {
    id: "asm-verisiz",
    kalip: /no operand for data declaration/i,
    ad: cev("Verinin değeri yazılmamış"),
    anlam: cev(
      "DB ya da DW yazıldı ama yanında değer yok; bellekte hiç yer ayrılmaz.",
    ),
    neden: cev("Başlangıç değeri belli değilse 0 yaz."),
    yanlis: "jmp son\nsayi dw\nson: nop",
    dogru: "jmp son\nsayi dw 0\nson: nop",
    uyari: true,
    ders: "asm8086.a01-ikilik-onaltilik",
    hatirla: cev("DB bir bayt, DW iki bayt yer ayırır ve değer ister."),
  },
  {
    id: "asm-tanimsiz",
    kalip: /not defined|undefined/i,
    ad: cev("Tanımsız ad"),
    anlam: cev("Bu adda bir etiket ya da değişken bulunamadı."),
    neden: cev(
      "Ad yanlış yazılmış ya da etiketin satırı silinmiş olabilir. Harfle başlayan onaltılık sayı da ad sanılır: FFh yerine 0FFh yaz.",
    ),
    yanlis: "mov al, FFh",
    dogru: "mov al, 0FFh",
    ders: "asm8086.a01-ikilik-onaltilik",
    hatirla: cev("Onaltılık sayı harfle başlıyorsa önüne 0 konur."),
  },
  {
    id: "asm-iki-kez",
    kalip: /redefined|defined more than once/i,
    ad: cev("Aynı etiket iki kez yazılmış"),
    anlam: cev("Bir etiket adı programda yalnız bir kez tanımlanır."),
    neden: cev("Kopyalanan bölümde etiketin adı değiştirilmemiş olabilir."),
    yanlis: "son: nop\nson: nop",
    dogru: "son: nop\nson2: nop",
    ders: "asm8086.a00-satir-yapisi",
    hatirla: cev("Her etiket adı tektir."),
  },
  {
    id: "asm-boyut-yok",
    kalip: /^DENETIM:BOYUT_BELIRSIZ|operation size not specified/i,
    ad: cev("Kaç bayt yazılacağı belli değil"),
    anlam: cev(
      "Komutta boyutu gösteren bir yazmaç yok; bellekten bir bayt mı, iki bayt mı işleneceği anlaşılmıyor.",
    ),
    neden: cev("Köşeli parantezden önce byte ya da word yaz."),
    yanlis: "inc [200h]",
    dogru: "inc byte [200h]",
    ders: "asm8086.a03-boyut",
    hatirla: cev("Yazmaç yoksa boyutu sen yazarsın."),
  },
  {
    id: "asm-boyut-uyusmuyor",
    kalip: /mismatch in operand sizes/i,
    ad: cev("8 bit ile 16 bit karışmış"),
    anlam: cev("Komutun iki işleneni aynı boyda değil."),
    neden: cev(
      "AL ve BL gibi yarım yazmaçlar 8 bit, AX ve BX 16 bittir. İkisini de aynı boydan seç.",
    ),
    yanlis: "mov al, word [200h]",
    dogru: "mov ax, word [200h]",
    ders: "asm8086.a03-gecersiz-bicimler",
    hatirla: cev("MOV'un iki tarafı aynı boydadır."),
  },
  {
    id: "asm-adres",
    kalip:
      /invalid (?:16-bit )?effective address|impossible combination of address sizes/i,
    ad: cev("Bu yazmaçla adres kurulamaz"),
    anlam: cev(
      "Köşeli parantez içindeki yazmaç ya da birleşim 8086'da geçerli değil.",
    ),
    neden: cev(
      "Adres için yalnız BX, BP, SI ve DI kullanılır. BX ile BP birlikte, SI ile DI birlikte yazılamaz.",
    ),
    yanlis: "mov al, [ax]",
    dogru: "mov bx, ax\nmov al, [bx]",
    ders: "asm8086.a11-adresleme-modlari",
    hatirla: cev("Köşeli parantez içinde: BX, BP, SI, DI."),
  },
  {
    id: "asm-islenen",
    kalip:
      /invalid combination of opcode and operands|not supported in 16-bit mode/i,
    ad: cev("Komut bu işlenenlerle kullanılamaz"),
    anlam: cev("Komut doğru, yanındaki işlenenler ona uygun değil."),
    neden: cev(
      "İşlenenlerin biri 8, öbürü 16 bit olabilir (mov ax, bl). İki bellek yeri birlikte yazılmış, hedefe sabit sayı konmuş ya da segment yazmacına doğrudan sayı verilmiş olabilir.",
    ),
    yanlis: "mov ds, 1000h",
    dogru: "mov ax, 1000h\nmov ds, ax",
    ders: "asm8086.a03-gecersiz-bicimler",
    hatirla: cev("Bellekten belleğe tek MOV yoktur; araya bir yazmaç girer."),
  },
  {
    id: "asm-uzak-atlama",
    kalip: /short jump is out of range|out of range/i,
    ad: cev("Atlanacak yer çok uzak"),
    anlam: cev(
      "Koşullu atlamalar en çok 128 bayt geriye, 127 bayt ileriye gider.",
    ),
    neden: cev("Koşulu ters çevirip kısa atla, uzak yere JMP ile git."),
    yanlis: "je short son\ntimes 200 nop\nson: hlt",
    dogru: "jne gec\njmp son\ngec: times 200 nop\nson: hlt",
    ders: "asm8086.a08-atlamalar",
    hatirla: cev("Uzak hedefe JMP gider."),
  },
  {
    id: "asm-sigmiyor",
    kalip: /exceeds bounds/i,
    ad: cev("Değer bu boya sığmıyor"),
    anlam: cev(
      "NASM uyarır ve sayının yalnız sığan bölümünü yazar; programda başka bir değer oluşur.",
    ),
    neden: cev(
      "Bir bayta en çok 255, bir sözcüğe en çok 65535 sığar. Daha geniş yazmaç ya da DW kullan.",
    ),
    yanlis: "mov al, 300",
    dogru: "mov ax, 300",
    ders: "asm8086.a01-bit-bayt-sozcuk",
    uyari: true,
    hatirla: cev("Bayt 0-255, sözcük 0-65535."),
  },
  {
    id: "asm-iki-nokta",
    kalip: /alone on a line without a colon/i,
    ad: cev("Komut tanınmadı ya da etiketin iki noktası eksik"),
    anlam: cev("Satırda tek başına duran sözcük etiket sayıldı."),
    neden: cev(
      "Etiketse sonuna : koy. Komutsa adını denetle; yanlış yazılan komut da etiket sanılır.",
    ),
    yanlis: "nopp",
    dogru: "nop",
    ders: "asm8086.a03-gecersiz-bicimler",
    uyari: true,
    hatirla: cev("Etiketin sonunda iki nokta bulunur."),
  },
  {
    id: "asm-virgul",
    kalip: /comma.* expected|expecting.*comma/i,
    ad: cev("Virgül eksik"),
    anlam: cev("İki işlenen arasında virgül bekleniyordu."),
    neden: cev("Hedef ile kaynak virgülle ayrılır."),
    yanlis: "mov ax 5",
    dogru: "mov ax, 5",
    ders: "asm8086.a00-satir-yapisi",
    hatirla: cev("Önce hedef, sonra virgül, sonra kaynak."),
  },
  {
    id: "asm-komut",
    kalip: /instruction expected|^DENETIM:KOMUT/i,
    ad: cev("Komut tanınmadı"),
    anlam: cev("Satırın başındaki sözcük bir 8086 komutu değil."),
    neden: cev(
      "Komutun adı yanlış yazılmış ya da Türkçe karakter kullanılmış olabilir. Her satıra bir komut yazılır.",
    ),
    yanlis: "movv ax, 5",
    dogru: "mov ax, 5",
    ders: "asm8086.a00-satir-yapisi",
    hatirla: cev("Satır, komut ya da etiketle başlar."),
  },
  {
    id: "asm-ifade",
    kalip: /expression syntax error|invalid expression/i,
    ad: cev("İşlenen okunamadı"),
    anlam: cev("Bir değer, yazmaç ya da adres bekleniyordu."),
    neden: cev(
      "Satır yarım kalmış ya da fazladan bir işaret yazılmış olabilir.",
    ),
    yanlis: "mov ax, 5 +",
    dogru: "mov ax, 5 + 1",
    ders: "asm8086.a01-ikilik-onaltilik",
    hatirla: cev("+ ve - işaretlerinin iki yanında da değer bulunur."),
  },
  {
    id: "asm-tirnak",
    kalip: /^DENETIM:TIRNAK|unterminated string/i,
    ad: cev("Tırnak kapanmamış"),
    anlam: cev("Metin aynı satırda kapanmadı."),
    neden: cev("Sondaki tırnağı ekle. Açan ve kapatan tırnak aynı olmalıdır."),
    yanlis: "db 'merhaba",
    dogru: "db 'merhaba'",
    ders: "asm8086.a10-veri-tanimi",
    hatirla: cev("Açılan her tırnak aynı satırda kapanır."),
  },
  {
    id: "asm-turkce-harf",
    kalip: /^DENETIM:(?:ASCII|KARAKTER)/,
    ad: cev("Kullanılamayan karakter"),
    anlam: cev("Kodda NASM'ın kabul etmediği bir karakter var."),
    neden: cev(
      "Etiket adında ş, ğ, ı gibi harfler olabilir. Açıklama satırlarında Türkçe harf kullanabilirsin.",
    ),
    yanlis: cev("döngü: loop döngü"),
    dogru: "dongu: loop dongu",
    ders: "asm8086.a00-satir-yapisi",
    hatirla: cev("Adlarda yalnız İngilizce harf, rakam ve alt çizgi kullan."),
  },
  {
    id: "asm-etiket-adi",
    kalip: /^DENETIM:ETIKET|label, instruction or prefix expected/i,
    ad: cev("Bu ad etiket olamaz"),
    anlam: cev("Seçtiğin ad bir komut ya da yazmaç adı ya da çok uzun."),
    neden: cev(
      "loop, test ve cl gibi ayrılmış sözcükler yerine başka bir ad seç. dil ve sil de NASM’de yazmaç adıdır; dil_no ya da silme gibi bir ad kullan.",
    ),
    yanlis: "test: nop",
    dogru: "deneme: nop",
    ders: "asm8086.a00-satir-yapisi",
    hatirla: cev("Komut adları etiket olmaz."),
  },
  {
    id: "asm-onislemci",
    kalip: /^DENETIM:(?:ONISLEMCI|YONERGE|DOLAR|BITS|CPU)/,
    ad: cev("Bu yazım laboratuvarda kapalı"),
    anlam: cev(
      "Laboratuvar yalnız 8086 komutlarını ve temel veri tanımlarını kabul eder.",
    ),
    neden: cev(
      "İnternetteki örneklerde %include, section ya da %ax yazımı olabilir. Bunları sil; yazmaç adını işaretsiz yaz.",
    ),
    yanlis: "mov %ax, 5",
    dogru: "mov ax, 5",
    ders: "asm8086.a00-satir-yapisi",
    hatirla: cev("Intel yazımında yazmacın önünde işaret bulunmaz."),
  },
];

export const asmHatasi = (ozgun: string): AsmHatasi | undefined =>
  ASM_HATALARI.find((m) => m.kalip.test(ozgun));

export interface AsmCalismaYardimi {
  baslik: string;
  /** Kesin bilinmiyorsa "olabilir" diye söylenir. */
  neden: string;
  hatirla: string;
  ders: string;
  satir: number | null;
}

const sadeSatir = (s: string) =>
  s
    .replace(/'[^']*'|"[^"]*"/g, "' '")
    .replace(/;.*/, "")
    .trim()
    .toLowerCase();

/** Program çalışırken durduğunda, durma nedenine göre açıklama. Kaynaktan çıkarılan şey kesin söylenmez. */
export function asmCalismaYardimi(
  neden: LabNeden | null,
  kaynak: string[],
): AsmCalismaYardimi | null {
  if (!neden) return null;
  const satir = neden.satir ?? null;
  const komut = satir ? sadeSatir(kaynak[satir - 1] ?? "") : "";
  if (neden.kaynak === "bolmeHatasi")
    return {
      baslik: cev("Bölme yapılamadı"),
      neden: /^(?:\w+:\s*)?i?div\s+(?:byte\b|[abcd][lh]\b)/.test(komut)
        ? cev(
            "Bölen 0 olabilir ya da bölüm AL'ye sığmıyordur. Bu biçim AX'i böler; bölümü en çok 255 olabilir.",
          )
        : cev(
            "Bölen 0 olabilir ya da bölüm sığmıyordur. 16 bitlik bölmede bölünen DX:AX'tir; DIV'den önce DX'i sıfırlamayı unutmuş olabilirsin.",
          ),
      hatirla: cev("16 bitlik DIV'den önce: MOV DX, 0."),
      ders: "asm8086.a13-bolme",
      satir,
    };
  if (neden.tur === "bosKesme" && neden.kaynak === "int")
    return {
      baslik: cev("Bu kesme için yazılmış bir yordam yok"),
      neden:
        neden.vektor === 0x21 || neden.vektor === 0x10
          ? cev(
              "INT 21h DOS'a, INT 10h BIOS'a aittir. Laboratuvarda işletim sistemi yoktur; programı HLT ile bitir, sonucu yazmaçlardan izle.",
            )
          : cev(
              "Kesme tablosunda bu numara için adres yok. Kendi yordamını yazdıysan adresini tabloya koymayı unutmuş olabilirsin.",
            ),
      hatirla: cev("INT, tablodaki adrese gider; adresi önce sen yazarsın."),
      ders: "asm8086.a16-int",
      satir,
    };
  if (neden.tur === "adimSiniri")
    return {
      baslik: cev("Program çok uzun süre bitmedi"),
      neden: cev(
        "Bitmeyen bir döngü olabilir. LOOP kullandıysan CX'in başlangıç değerine ve döngü içinde değişip değişmediğine bak. Sonda HLT yoksa işlemci programdan sonraki baytları da komut sanır.",
      ),
      hatirla: cev("CX = 0 ile başlayan LOOP 65536 kez döner."),
      ders: "asm8086.a09-loop",
      satir,
    };
  return null;
}
