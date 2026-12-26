import { useLayoutEffect, useRef } from "react";

/**
 * Laboratuvarlar yazılanı kısa bir beklemeyle kaydeder. Ekran o bekleme dolmadan kapanırsa son yazılanlar
 * kaybolmasın diye (0.9.8) ekran kalkarken, pencere kapanırken ve uygulamadan çıkarken kayıt hemen yapılır.
 */
const yazicilar = new Set<() => unknown>();

/** Açık ekranda kendiliğinden kaydeden bir laboratuvar var mı? */
export const yaziciVar = () => yazicilar.size > 0;

export function bekleyenleriYaz() {
  let basarili = true;
  for (const f of [...yazicilar])
    try {
      if (f() === false) basarili = false;
    } catch {
      basarili = false;
      // Bir ekranın kaydı başarısız olsa da ötekiler yazılır.
    }
  return basarili;
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", bekleyenleriYaz);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") bekleyenleriYaz();
  });
}

/** Düzen temizliği üst bileşende önce çalışır; bu sırada editör henüz kapanmamıştır. */
export function useSonYazim(yaz: () => unknown) {
  const son = useRef(yaz);
  son.current = yaz;
  useLayoutEffect(() => {
    const f = () => son.current();
    yazicilar.add(f);
    return () => {
      yazicilar.delete(f);
      f();
    };
  }, []);
}
