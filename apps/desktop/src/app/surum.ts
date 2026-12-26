import { cev } from "../dil/index.ts";
/**
 * Görünen sürüm (0.8.8D). Tek kaynak `package.json`'dur; Tauri onu okur, `Cargo.toml` ile eşitliği
 * birim testi denetler. "-aday" ekli derleme kararlı sürüm değildir ve arayüzde öyle yazılır.
 */
export const surumYazisi = (surum: string): string =>
  surum.endsWith("-aday")
    ? cev("v{0} · aday (deneme) sürümü", surum.slice(0, -"-aday".length))
    : `v${surum}`;
