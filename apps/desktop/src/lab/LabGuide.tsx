import { useEffect, useState } from "react";
import { cev } from "../dil";
import { Guide } from "../Tour";
import type { Gorunum } from "./types";
export const tutorial = {
  id: "ornek:tur",
  ad: cev("İlk toplam"),
  kaynak: "org 100h\nmov ax, 10\nmov bx, 5\nadd ax, bx\nhlt\n",
};
type Action = "derle" | "adim" | "geri" | "sifirla";
const steps: [string, string, string, Action?, number?][] = [
  [
    ".pb-editor",
    cev("Kod alanı"),
    cev(
      "ORG başlangıç konumunu belirtir. İki MOV sayı yükler, ADD toplar, HLT durdurur.",
    ),
  ],
  [
    "",
    cev("Derle"),
    cev("NASM kaynak metni makine koduna çevirir."),
    "derle",
    0,
  ],
  ["", cev("Tek adım"), cev("MOV AX, 10 komutunu yürüt."), "adim", 1],
  [
    "[data-yazmac=ax]",
    "AX",
    cev("000Ah onluk 10 eder. Şimdi MOV BX, 5 komutunu yürüt."),
    "adim",
    2,
  ],
  ["[data-yazmac=bx]", "BX", cev("BX artık 0005h. AX hâlâ 000Ah.")],
  [
    "",
    cev("ADD komutunu yürüt"),
    cev("ADD AX, BX toplamı ilk yazmaca yazar."),
    "adim",
    3,
  ],
  [
    "[data-yazmac=ax]",
    cev("AX neden 15?"),
    cev("10 + 5 = 15. Onaltılık F, onluk 15’tir. BX değişmedi."),
  ],
  [
    "#lab-bayrak-baslik",
    cev("Bayraklar"),
    cev(
      "Sonuç sıfır değil (ZF=0). İşaretsiz elde (CF) ve işaretli taşma (OF) yok.",
    ),
  ],
  [
    "",
    cev("Bir adım geri git"),
    cev("ADD öncesine dön. AX yeniden 10 olacak."),
    "geri",
    2,
  ],
  [
    "",
    cev("Yeniden ilerle"),
    cev("AX’i tekrar 15 yapmak için ADD komutunu yürüt."),
    "adim",
    3,
  ],
  [
    "#lab-sekme-bellek",
    cev("Bellek ve yığın"),
    cev(
      "Bellek sekmesi adreslerdeki baytları gösterir. Yığın sekmesinde SS:SP tepeyi gösterir. Bu örnek yığına veri koymaz.",
    ),
  ],
  [
    "",
    cev("Programı sıfırla"),
    cev("Derlenmiş programın başlangıcına dön."),
    "sifirla",
    0,
  ],
  [
    ".lab-durum",
    cev("Başlangıca döndün"),
    cev("Şimdi kendi dosyanı açabilir veya derslere geçebilirsin."),
  ],
];
export function LabGuide({
  view,
  run,
  close,
  ready,
  error,
}: {
  view: Gorunum | null;
  run: (k: Action) => void;
  close: () => void;
  ready: (k: Action) => boolean;
  error: string;
}) {
  const [i, set] = useState(0);
  const [target, title, text, k, n] =
    steps[i] ?? (steps[0] as (typeof steps)[number]);
  const r = view?.yazmaclar;
  useEffect(() => {
    if (
      view &&
      view.adim === n &&
      (!n || (r?.ax === (n === 3 ? 15 : 10) && (n < 2 || r.bx === 5)))
    )
      set(i + 1);
  }, [view, n, i, r]);
  return (
    <Guide
      key={i}
      index={i}
      count={steps.length}
      step={[
        target || (k ? "[data-islem=" + k + "]" : ""),
        title,
        error || text,
      ]}
      close={close}
      disabled={k && !ready(k)}
      label={
        k
          ? {
              derle: cev("Derle"),
              adim: cev("Tek adım"),
              geri: cev("Geri adım"),
              sifirla: cev("Sıfırla"),
            }[k]
          : i === steps.length - 1
            ? cev("Bitir")
            : cev("İleri")
      }
      next={() => (k ? run(k) : i === steps.length - 1 ? close() : set(i + 1))}
    />
  );
}
