import { cev } from "../dil/index.ts";
/**
 * Görünen sürüm (0.8.8D). Tek kaynak `package.json`'dur; Tauri onu okur, `Cargo.toml` ile eşitliği
 * birim testi denetler. "-aday" ekli derleme kararlı sürüm değildir ve arayüzde öyle yazılır.
 * Sondaki sayı ("-aday.7") her adayı ayırır; kurulum paketi yükseltmeyi bununla anlar (0134).
 */
export const surumYazisi = (surum: string): string => {
  const [, ana, sira] = /^(.+)-aday(?:\.(\d+))?$/.exec(surum) ?? [];
  if (!ana) return `v${surum}`;
  return sira
    ? cev("v{0} · aday {1} (deneme) sürümü", ana, sira)
    : cev("v{0} · aday (deneme) sürümü", ana);
};
