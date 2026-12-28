import { useLayoutEffect, useRef } from "react";

/**
 * Laboratuvarlar yazılanı kısa bir beklemeyle kaydeder. Ekran o bekleme dolmadan kapanırsa son yazılanlar
 * kaybolmasın diye (0.9.8) ekran kalkarken, pencere kapanırken ve uygulamadan çıkarken kayıt hemen yapılır.
 *
 * Kayıt başarısız olursa (0.9.9) metin burada adıyla tutulur. Çıkış ve profil değişimi bu listeye bakar;
 * liste boşalmadan kullanıcıya sormadan ayrılmaz.
 */
export interface Kaydedilemeyen {
  /** Yerel depodaki anahtar; aynı kaydın iki kez sayılmasını önler. */
  kimlik: string;
  ad: string;
  metin: string;
}
type Yaz = () => unknown;
type Bekleyen = () => Kaydedilemeyen[];
const yazicilar = new Map<Yaz, Bekleyen>();
/** Ekranı kapanmış ama yazılamamış metinler. Yeniden yazılmaz: aynı dosyanın yeni sürümünü ezebilir. */
const sahipsiz = new Map<string, Kaydedilemeyen>();

/** Açık ekranda kendiliğinden kaydeden bir laboratuvar var mı? */
export const yaziciVar = () => yazicilar.size > 0;

function calistir(f: Yaz): { oldu: boolean; soz?: Promise<boolean> } {
  try {
    const r = f();
    if (r instanceof Promise)
      return {
        oldu: true,
        soz: r.then(
          (v) => v !== false,
          () => false,
        ),
      };
    return { oldu: r !== false };
  } catch {
    // Bir ekranın kaydı başarısız olsa da ötekiler yazılır.
    return { oldu: false };
  }
}

/** Bekleyen metinleri yazar; başarısız olan varsa false. Uzun süren yazımların sonucunu beklemez. */
export function bekleyenleriYaz(): boolean {
  let basarili = true;
  for (const f of [...yazicilar.keys()])
    if (!calistir(f).oldu) basarili = false;
  return basarili;
}

/** `bekleyenleriYaz` gibidir, ama veritabanına yazan ekranların sonucunu da bekler. */
export async function bekleyenleriYazBekle(): Promise<boolean> {
  const l = [...yazicilar.keys()].map(calistir);
  const s = await Promise.all(l.map((x) => x.soz ?? x.oldu));
  return s.every(Boolean);
}

/** Bir kayıt kalıcı olarak yazıldığında ya da silindiğinde çağrılır. */
export const kayitTamam = (kimlik: string) => void sahipsiz.delete(kimlik);

/** Açık ekranlarda ve kapanmış ekranlardan kalan, kalıcı kaydı yapılamamış metinler. */
export function yazilamayanlar(): Kaydedilemeyen[] {
  const m = new Map(sahipsiz);
  for (const b of yazicilar.values())
    for (const k of b()) if (k.metin.trim()) m.set(k.kimlik, k);
  return [...m.values()];
}

export function yaziciEkle(yaz: Yaz, bekleyen: Bekleyen = () => []) {
  yazicilar.set(yaz, bekleyen);
  return () => {
    yazicilar.delete(yaz);
    // Ekran gidince içeriğine ulaşılamaz; yazım başarısız olursa diye metin önceden alınır.
    const { oldu, soz } = calistir(yaz);
    const sakla = (l: Kaydedilemeyen[]) => {
      for (const k of l) if (k.metin.trim()) sahipsiz.set(k.kimlik, k);
    };
    if (!oldu) sakla(bekleyen());
    else if (soz) {
      // Sonuç beklenirken de çıkış denetimi metni görmeli. Geç gelen
      // yanıt yalnız kendi kopyasını kaldırabilir.
      const l = bekleyen().map((k) => ({ ...k }));
      sakla(l);
      void soz.then((oldu) => {
        if (!oldu) return;
        for (const k of l)
          if (sahipsiz.get(k.kimlik) === k) sahipsiz.delete(k.kimlik);
      });
    }
  };
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", bekleyenleriYaz);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") bekleyenleriYaz();
  });
}

/**
 * Düzen temizliği üst bileşende önce çalışır; bu sırada editör henüz kapanmamıştır.
 * `bekleyen` yazılamayan metinleri verir; verilmezse yalnız ortak kayıt deposunun hataları izlenir.
 */
export function useSonYazim(yaz: Yaz, bekleyen: Bekleyen = () => []) {
  const son = useRef({ yaz, bekleyen });
  son.current = { yaz, bekleyen };
  useLayoutEffect(
    () =>
      yaziciEkle(
        () => son.current.yaz(),
        () => son.current.bekleyen(),
      ),
    [],
  );
}

/** Dosya kaydının kurtarma metni; web dosyalarında üç dil de yer alır. */
export function dosyaMetni(d: {
  kod: string;
  html?: string;
  css?: string;
  sayfalar?: { ad: string; html: string }[];
}): string {
  if (d.css === undefined && !d.sayfalar?.length && !d.html) return d.kod;
  return [
    ["index.html", d.html],
    ...(d.sayfalar ?? []).map((s) => [s.ad, s.html]),
    ["stil.css", d.css],
    ["kod", d.kod],
  ]
    .filter((x): x is [string, string] => !!x[1])
    .map(([ad, m]) => `--- ${ad} ---\n${m}`)
    .join("\n\n");
}

/** Bütün metinleri tek kurtarma dosyasında birleştirir. */
export const kurtarmaMetni = (l: readonly Kaydedilemeyen[]): string =>
  l.length === 1
    ? (l[0]?.metin ?? "")
    : l.map((k) => `===== ${k.ad} =====\n${k.metin}`).join("\n\n");
