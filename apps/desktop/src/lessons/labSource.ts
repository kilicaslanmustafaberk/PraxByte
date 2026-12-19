import type { LessonContent } from "./types.ts";

// Yalnız bağımsız başlangıç değerleri olan ve masaüstünde sınanan gösterimler.
const approved = new Set(
  [
    "01-mov",
    "a03-boyut",
    "a04-add",
    "a04-bayraklar",
    "a05-sub",
    "a05-neg",
    "a06-inc",
    "a07-dec",
    "birlesik-aktarim-aritmetik",
    "a08-cmp-test",
    "a08-karar-kaliplari",
    "a09-loop",
    "a09-jcxz-loopx",
    "a09-dongu-kaliplari",
    "birlesik-karar-dongu",
    "a11-adresleme-modlari",
    "a11-bellek-mov",
    "a11-lea",
    "a11-xchg",
    "a11-dizi-erisimi",
    "a11-xlat",
    "a12-mantik",
    "a12-kaydirma",
    "a12-dondurme",
    "a13-adc-sbb",
    "a13-carpma",
    "a13-bolme",
    "birlesik-bit-genis",
    "a14-yigin",
    "a14-call-ret",
    "a14-parametre",
    "a14-ozyineleme",
    "a15-yon-ve-rep",
    "a15-movs-lods-stos",
    "a15-cmps-scas",
    "a17-makine",
    "a17-sure",
    "a18-bcd",
    "a18-duzeltme",
    "a19-bayrak",
  ].map((id) => "asm8086." + id),
);
export function labSource(l: LessonContent) {
  if (!l.demo || !approved.has(l.id)) return null;
  const lines = [...l.demo.code];
  const data = lines.findIndex((s) => /^\w+\s+d[bw]\s/i.test(s));
  lines.splice(data < 0 ? lines.length : data, 0, "HLT");
  return ["org 100h", ...lines].join("\n") + "\n";
}
