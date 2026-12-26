/** Assembly uygulamaları (0.9.5): öğe sayısını derleyiciye hesaplatma ve ortak aracı tek işe ayırma. */
import { kod, type Uygulama } from "./tip.ts";

export const ASM_11: Uygulama[] = [
  {
    id: "asm8086.uygulama.sayac-listesi",
    ad: "Uzayıp kısalan ölçüm listesi",
    sure: "25–35 dakika",
    senaryo:
      "Bir seranın su sayaçları programda liste olarak duruyor ve her ay yeni sayaç ekleniyor. Eski programda öğe sayısı elle yazılmış; biri listeyi uzatıp sayıyı değiştirmeyi unutunca toplam eksik çıkmış. Öğe sayısını derleyici hesaplasın.",
    hedefler: [
      "Öğe sayısını etiket ve $ farkından bulmak",
      "Sabiti EQU ile adlandırmak",
      "Bayt sayısı ile sözcük sayısını ayırmak",
    ],
    dersler: [
      ["asm8086.a17-yonerge", "Yönergeler"],
      ["asm8086.a17-makine", "Makine kodu"],
      ["asm8086.a01-bit-bayt-sozcuk", "Bit, bayt, sözcük"],
    ],
    ornekler: [
      {
        ad: "Dört sayaç",
        giris: "120, 80, 45, 5",
        cikis: "AX = 250, CX = 4",
      },
    ],
    adimlar: [
      {
        ad: "Uzunluğu hesaplat",
        gorev:
          "Listenin hemen altına, listenin kaç bayt sürdüğünü veren bir sabit yaz.",
        ipuclari: [
          "$ bulunduğun adrestir; $ - liste listenin bayt uzunluğudur.",
          "EQU satırı bellekte yer kaplamaz.",
        ],
      },
      {
        ad: "Sözcüğe çevir",
        gorev: "Her öğe dw ile yazıldığına göre öğe sayısını bul.",
        ipuclari: ["Sözcük 2 bayttır: ($ - liste) / 2"],
      },
      {
        ad: "Topla",
        gorev: "Listeyi gezip toplamı AX'e, öğe sayısını CX'e koy.",
        ipuclari: [
          "LOOP CX'i azaltır; öğe sayısını sonda yeniden yükle.",
          "SI her turda 2 artmalı.",
        ],
      },
    ],
    baslangic: kod(`
        org 100h
        mov ax, 0
        mov si, liste
        mov cx, 4           ; elle yazılmış sayı
don:    add ax, [si]
        add si, 2
        loop don
        ; CX'e öğe sayısını koy
        hlt
liste:  dw 120, 80, 45, 5`),
    hatalar: [
      {
        hata: "Toplam çok büyük ya da anlamsız çıkıyor",
        neden:
          "Bayt sayısı öğe sayısı gibi kullanılmış; döngü listenin iki katı kadar ilerleyip komşu baytları da topluyor.",
      },
      {
        hata: "EQU satırını listeden uzağa yazmak",
        neden:
          "$ o satırın adresidir. Araya başka veri girerse onlar da uzunluğa katılır.",
      },
      {
        hata: "Sonunda CX'in 0 olması",
        neden: "LOOP sayacı bitirir. Sabitin adıyla yeniden yükle.",
      },
    ],
    sinirlar: [
      "Tek öğeli liste",
      "Boş listede CX 0 olur ve LOOP 65.536 tur döner; boş liste mümkünse önce denetle.",
      "Toplam 65.535'i aşarsa AX yetmez.",
    ],
    cozum: kod(`
        org 100h
        mov ax, 0
        mov si, liste
        mov cx, ADET
don:    add ax, [si]
        add si, 2
        loop don
        mov cx, ADET
        hlt
liste:  dw 120, 80, 45, 5
ADET    equ ($ - liste) / 2`),
    alternatif: {
      ad: "Listenin bittiği adrese bakmak",
      kod: kod(`
        org 100h
        mov ax, 0
        mov cx, 0
        mov si, liste
don:    add ax, [si]
        inc cx
        add si, 2
        cmp si, son
        jb don
        hlt
liste:  dw 120, 80, 45, 5
son:    dw 0                ; listenin bittiği yer`),
      fark: "Sayı hiç hesaplanmaz; son etiketi listeyle birlikte kayar. Öğeler sayılırken CX da dolar. Adresler işaretsiz olduğu için JL değil JB kullanılır.",
    },
    oz: [
      "Listeye iki öğe ekleyip başka hiçbir satırı değiştirmeden denedim.",
      "Bayt sayısının neden 2'ye bölündüğünü söyleyebiliyorum.",
      "EQU satırının makine kodunda yer kaplamadığını biliyorum.",
    ],
    denetim: [
      { ad: "Dört sayaç", yazmac: { AX: 250, CX: 4 } },
      {
        ad: "Liste uzadı",
        veri: { etiket: "liste", satir: "liste: dw 10, 20, 30, 40, 50, 60" },
        yazmac: { AX: 210, CX: 6 },
      },
      {
        ad: "Tek öğe",
        veri: { etiket: "liste", satir: "liste: dw 7" },
        yazmac: { AX: 7, CX: 1 },
      },
    ],
  },
];
