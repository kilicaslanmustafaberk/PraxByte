import { cev } from "../dil/index.ts";

const INGILIZCE =
  /\b(?:the|is|not|of|cannot|can't|failed|invalid|undefined|null|error|denied|unexpected|unknown|missing|network|timeout)\b/i;

/**
 * Öğrenciye gösterilecek hata metni (0.9.2). Uygulamanın kendi iletileri Türkçedir ve aynen kalır.
 * Tarayıcıdan ya da kitaplıktan gelen İngilizce metnin önüne Türkçe açıklama konur; özgün metin
 * silinmez, çünkü sorunu bildirirken gerekir.
 */
export function hataMetni(e: unknown): string {
  const ham =
    typeof e === "string"
      ? e
      : e && typeof e === "object" && "mesaj" in e
        ? String(e.mesaj)
        : e instanceof Error
          ? e.message
          : String(e);
  if (/[çğışöüÇĞİŞÖÜ]/.test(ham) || !INGILIZCE.test(ham)) return ham;
  if (/dynamically imported module|module script|chunk/i.test(ham))
    return cev(
      "Uygulamanın bir parçası yüklenemedi. PraxByte'ı kapatıp yeniden aç. Teknik ayrıntı: {0}",
      ham,
    );
  return cev(
    "Beklenmeyen bir sorun oluştu. Yeniden dene; sürerse PraxByte'ı kapatıp aç. Teknik ayrıntı: {0}",
    ham,
  );
}
