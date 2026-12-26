/**
 * Derlemede karşılaşılan hata türlerinin yerel sayısı (0.9.4 denemesi). Yalnız rehberdeki maddenin adı ve
 * sayısı saklanır; kod, dosya adı, satır, derleyici iletisi ve zaman saklanmaz. Profille birlikte yedeklenir (0.9.5).
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";
export type HataDili = "cpp" | "asm8086" | "javascript" | "python" | "c";
type Depo = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const anahtar = (profil: string, dil: string) => `hata-sayac-${profil}/${dil}`;

export function hataSayilari(
  profil: string,
  dil: string,
  depo: Depo = kayitDeposu,
): [id: string, adet: number][] {
  try {
    const v = JSON.parse(depo.getItem(anahtar(profil, dil)) ?? "{}");
    return (Object.entries(v ?? {}) as [string, number][])
      .filter(([, n]) => Number.isSafeInteger(n) && n > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  } catch {
    return [];
  }
}

/** Bir derlemede aynı tür kaç kez çıkarsa çıksın bir kez sayılır. */
export function hataSay(
  profil: string | undefined,
  dil: HataDili,
  idler: (string | undefined)[],
  depo: Depo = kayitDeposu,
): void {
  const yeni = new Set(idler.filter((x): x is string => !!x));
  if (!profil || !yeni.size) return;
  const m = new Map(hataSayilari(profil, dil, depo));
  for (const id of yeni) m.set(id, (m.get(id) ?? 0) + 1);
  try {
    depo.setItem(anahtar(profil, dil), JSON.stringify(Object.fromEntries(m)));
  } catch {
    // Depo doluysa sayaç güncellenmez; derleme etkilenmez.
  }
}

export function hataSil(
  profil: string,
  dil: string,
  depo: Depo = kayitDeposu,
): void {
  try {
    depo.removeItem(anahtar(profil, dil));
  } catch {
    // Silinemezse liste ekranda kalır.
  }
}
