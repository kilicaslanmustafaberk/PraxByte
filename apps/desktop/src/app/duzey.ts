import type { Settings } from "./settings.ts";

/**
 * Bilgisayarın gücüne göre çalışma düzeyi (0130). "Dengeli" öğrencinin kendi ayarlarıdır; hafif ve
 * tam onların üzerine geçer. Dengeliye dönünce, arada elle değiştirilmeyen ayarlar eski hâline gelir.
 * Hiçbir düzey ders, kayıt, dosya ya da yerel model silmez.
 */
export const DUZEYLER = ["hafif", "dengeli", "tam"] as const;
export type Duzey = (typeof DUZEYLER)[number];
export interface OncekiAyar {
  kind: Settings["editor"]["kind"];
  azHareket: boolean;
}
const HAZIR: Record<Exclude<Duzey, "dengeli">, OncekiAyar> = {
  hafif: { kind: "codemirror", azHareket: true },
  tam: { kind: "monaco", azHareket: false },
};

/** Ayarların düzey seçildikten sonraki hâli; verilen nesne değişmez. */
export function duzeySec(s: Settings, yeni: Duzey): Settings {
  const a = s.accessibility;
  if (a.duzey === yeni) return s;
  const simdi: OncekiAyar = { kind: s.editor.kind, azHareket: a.azHareket };
  let kendi = simdi;
  if (a.duzey !== "dengeli" && a.onceki) {
    const h = HAZIR[a.duzey];
    kendi = {
      kind: simdi.kind === h.kind ? a.onceki.kind : simdi.kind,
      azHareket:
        simdi.azHareket === h.azHareket ? a.onceki.azHareket : simdi.azHareket,
    };
  }
  const uygula = yeni === "dengeli" ? kendi : HAZIR[yeni];
  return {
    ...s,
    editor: { ...s.editor, kind: uygula.kind },
    accessibility: {
      ...a,
      azHareket: uygula.azHareket,
      duzey: yeni,
      onceki: yeni === "dengeli" ? null : kendi,
    },
  };
}
