/** Assembly uygulaması (0.9.5): tuş takımı ve yığınla hesap. Port sanaldır. */
import { kod, type Uygulama } from "./tip.ts";

const tus = (s: string) => [...s].map((c) => c.charCodeAt(0));

export const ASM_10: Uygulama[] = [
  {
    id: "asm8086.uygulama.tus-hesabi",
    ad: "Tuş takımlı hesap makinesi",
    sure: "40–55 dakika",
    senaryo:
      "Bir okul sergisi için tuş takımlı küçük bir hesap makinesi hazırlıyorsun. Bu makinede önce sayılar, sonra işlem tuşuna basılır: 2 ile 3’ü toplamak için 2, 3, + yazılır. Bu yazışta parantez gerekmez; ara sonuçlar yığında bekler. Tuş takımı sanaldır ve 80h numaralı porttan okunur.",
    hedefler: [
      "Porttan gelen tuşun rakam mı işlem mi olduğunu ayırmak",
      "Ara sonuçları PUSH ile saklayıp POP ile geri almak",
      "Çıkarmada iki sayının sırasını doğru kullanmak",
    ],
    dersler: [
      ["asm8086.a14-yigin", ""],
      ["asm8086.a08-cmp-test", "CMP ve TEST"],
      ["asm8086.a16-port", "IN ve OUT"],
    ],
    ornekler: [
      {
        ad: "(2 + 3) × 4",
        giris: "2  3  +  4  *  =",
        cikis: "AX = 0014h (20)",
      },
    ],
    adimlar: [
      {
        ad: "Yığını elle izle",
        gorev:
          "Örnekteki her tuştan sonra yığında hangi sayıların kaldığını yaz.",
        ipuclari: [
          "2 · 2 3 · 5 · 5 4 · 20. İşlem tuşu iki sayı alır, yerine bir sayı koyar.",
        ],
      },
      {
        ad: "Rakamı tanı",
        gorev:
          "Gelen tuş '0' ile '9' arasındaysa sayıya çevirip yığına koy, sonra sıradaki tuşu oku.",
        ipuclari: [
          "Tuş, rakamın karakter kodudur: '7' = 37h. Sayıyı bulmak için '0' çıkarılır.",
          "PUSH 16 bitlik değer ister; AH’yi önce sıfırla.",
        ],
      },
      {
        ad: "İşlemi yap",
        gorev:
          "Rakam olmayan tuşta yığından iki sayı al, işlemi yap ve sonucu geri koy.",
        ipuclari: [
          "POP değeri AX’e alınca AL’deki tuş silinir. Tuşu önce başka bir yazmaca taşı.",
          "İlk çıkan sayı en son girendir. 9 4 − için BX = 4, AX = 9 olmalı.",
        ],
      },
      {
        ad: "Bitir",
        gorev:
          "= tuşunda sonucu AX’e al ve dur. Yığında başka bir şey kalmamalı.",
        ipuclari: [
          "Yığında tek sayı kaldıysa SP başlangıçtaki değerine döner.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
oku:    in al, 80h
        cmp al, '='
        je bitti
        ; tuş rakamsa sayıya çevirip yığına koy
        ; değilse iki sayı al, işlemi yap, sonucu koy
        jmp oku
bitti:  hlt`),
    hatalar: [
      {
        hata: "9 4 − işleminin sonucu −5 çıkıyor",
        neden:
          "Yığından ilk çıkan sayı son girilendir. İki POP’un hedefleri yer değiştirmiştir.",
      },
      {
        hata: "Sonuç tuşun karakter koduyla karışıyor",
        neden: "'0' çıkarılmamış. '2' tuşu 2 değil 32h olarak yığına girer.",
      },
      {
        hata: "POP’tan sonra hangi işlemin istendiği bilinmiyor",
        neden:
          "Tuş AL’de duruyordu; POP AX onun üstüne yazdı. İki POP’tan önce tuş saklanmalı.",
      },
    ],
    sinirlar: [
      "Yalnız bir sayı ve =",
      "Sonucu eksi olan çıkarma",
      "Art arda üç sayı girip iki işlem yapmak",
    ],
    cozum: kod(`
        org 100h
oku:    in al, 80h
        cmp al, '='
        je bitti
        cmp al, '0'
        jb islem            ; + - * kodları '0'dan küçüktür
        sub al, '0'
        mov ah, 0
        push ax
        jmp oku
islem:  mov dl, al          ; tuşu POP'tan önce sakla
        pop bx              ; son girilen sayı
        pop ax              ; ondan önceki
        cmp dl, '+'
        je topla
        cmp dl, '-'
        je cikar
        mul bx
        jmp koy
topla:  add ax, bx
        jmp koy
cikar:  sub ax, bx
koy:    push ax
        jmp oku
bitti:  pop ax
        hlt`),
    alternatif: {
      ad: "Üstteki sayıyı AX’te tutmak",
      kod: kod(`
        org 100h
        in al, 80h
        sub al, '0'
        mov ah, 0           ; en üstteki sayı hep AX'te
oku:    mov cx, ax
        in al, 80h
        cmp al, '='
        je bitti
        cmp al, '0'
        jb islem
        push cx
        sub al, '0'
        mov ah, 0
        jmp oku
islem:  mov dl, al
        pop ax
        cmp dl, '+'
        je topla
        cmp dl, '-'
        je cikar
        mul cx
        jmp oku
topla:  add ax, cx
        jmp oku
cikar:  sub ax, cx
        jmp oku
bitti:  mov ax, cx
        hlt`),
      fark: "En üstteki sayı yazmaçta durduğu için her işlemde bir PUSH ve bir POP eksilir. Buna karşılık ilk tuşun rakam olduğu varsayılır ve hangi değerin nerede olduğunu izlemek zorlaşır.",
    },
    oz: [
      "9 4 − işleminde hangi sayının önce çıktığını açıklayabiliyorum.",
      "Program bitince SP’nin başlangıç değerine döndüğünü gördüm.",
      "Fazla işlem tuşuna basılırsa yığından ne okunacağını düşündüm.",
    ],
    denetim: [
      {
        ad: "(2 + 3) × 4",
        giris: { no: 0x80, degerler: tus("23+4*=") },
        yazmac: { AX: 20, SP: 0xfffe },
      },
      {
        ad: "Çıkarmanın sırası",
        giris: { no: 0x80, degerler: tus("94-=") },
        yazmac: { AX: 5, SP: 0xfffe },
      },
      {
        ad: "Eksi sonuç",
        giris: { no: 0x80, degerler: tus("258*-=") },
        yazmac: { AX: 0xffda, SP: 0xfffe },
      },
      {
        ad: "Tek sayı",
        giris: { no: 0x80, degerler: tus("7=") },
        yazmac: { AX: 7, SP: 0xfffe },
      },
    ],
  },
];
