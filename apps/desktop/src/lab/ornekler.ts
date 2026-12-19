/**
 * Laboratuvarın dokuz hazır örneği (0.6C.14H). Kaynaklar `ornekler/` klasöründedir; Rust
 * sınaması (`hazir_ornekler_derlenir_ve_calisir`) aynı dosyaları gerçek NASM ve MartyPC ile
 * derleyip çalıştırır. Örnekler salt okunur açılır; kullanıcı ancak "Kopyala" ile kendi
 * dosyasına aktarır, böylece çalışma dosyaları onaysız değişmez.
 */
import mov from "./ornekler/01-mov-yazmaclar.asm?raw";
import toplama from "./ornekler/02-toplama-cikarma.asm?raw";
import dallanma from "./ornekler/03-kosullu-dallanma.asm?raw";
import loop from "./ornekler/04-loop.asm?raw";
import bellek from "./ornekler/05-bellek.asm?raw";
import pushPop from "./ornekler/06-push-pop.asm?raw";
import callRet from "./ornekler/07-call-ret.asm?raw";
import dizi from "./ornekler/08-dizi.asm?raw";
import port from "./ornekler/09-sanal-port.asm?raw";

export interface LabOrnegi {
  id: string;
  ad: string;
  /** Kopyalanınca önerilen dosya adı. */
  dosya: string;
  kaynak: string;
}

export const ORNEKLER: readonly LabOrnegi[] = [
  {
    id: "ornek:mov",
    ad: "MOV ve yazmaçlar",
    dosya: "mov-yazmaclar",
    kaynak: mov,
  },
  {
    id: "ornek:toplama",
    ad: "Toplama ve çıkarma",
    dosya: "toplama-cikarma",
    kaynak: toplama,
  },
  {
    id: "ornek:dallanma",
    ad: "Koşullu dallanma",
    dosya: "kosullu-dallanma",
    kaynak: dallanma,
  },
  { id: "ornek:loop", ad: "LOOP", dosya: "loop", kaynak: loop },
  {
    id: "ornek:bellek",
    ad: "Bellek okuma ve yazma",
    dosya: "bellek",
    kaynak: bellek,
  },
  {
    id: "ornek:pushpop",
    ad: "PUSH ve POP",
    dosya: "push-pop",
    kaynak: pushPop,
  },
  {
    id: "ornek:callret",
    ad: "CALL ve RET",
    dosya: "call-ret",
    kaynak: callRet,
  },
  { id: "ornek:dizi", ad: "Dizi işlemleri", dosya: "dizi", kaynak: dizi },
  { id: "ornek:port", ad: "Sanal portlar", dosya: "sanal-port", kaynak: port },
];

/** Yeni dosyanın başlangıç içeriği. */
export const BOS_DOSYA = `; Yeni 8086 programı (NASM sözdizimi, .COM düzeni)
org 100h
    mov ax, 0
    hlt
`;
