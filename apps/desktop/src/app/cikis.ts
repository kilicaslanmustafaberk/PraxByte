import { kayitlariYaz } from "../profile/ogrenciKaydi";
import { exitApp } from "./platform";
import { flushSettings } from "./settingsStore";

/**
 * Onaylanmış çıkışın tek yolu (0.9.9). Kaydedilmemiş metin sorusu daha önce sorulmuştur; burada ayar ya da
 * öğrenme kaydı yazılamasa bile kullanıcının çıkış isteği kaybolmaz.
 */
export async function uygulamadanCik() {
  await flushSettings().catch(() => undefined);
  await kayitlariYaz().catch(() => undefined);
  await exitApp();
}
