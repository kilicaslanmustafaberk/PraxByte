/**
 * C++ laboratuvarı servis sözleşmesi (0.7.3A). Alan adları Rust tarafındaki
 * `apps/desktop/src-tauri/src/cpplab.rs` DTO'larıyla birebir aynıdır.
 */

/** Rust'tan gelen hata türleri. */
export type CppHataTuru =
  | "kullanilamaz"
  | "kapali"
  | "paketYok"
  | "paketSurum"
  | "paketBozuk"
  | "yalitim"
  | "istek"
  | "sistem"
  | "profil"
  | "eskiOturum"
  | "eskiIstek"
  | "derlemeYok"
  | "mesgul"
  | "eskiSonuc"
  /** Kayıt, derleme istenen sürümden sonra değişti (0.7.7B). */
  | "eskiSurum"
  | "dosyaYok"
  | "kayit"
  | "kaynakBuyuk"
  /** Yerel derleyici yalnız hazır örnekleri kabul eder (0.7.10B). */
  | "guvenilmeyen"
  /** Öğrenci kodu paketi yok, sürümü farklı, bozuk ya da sistem kitaplığı eksik. */
  | "wasiYok"
  | "wasiSurum"
  | "wasiBozuk"
  /** Paket klasörü bu hesapça değiştirilebiliyor ya da uygulama yönetici olarak açık (0.9.5). */
  | "wasiKorumasiz"
  | "wasiEksik"
  /** Boş alan az ya da eski geçici klasörler silinemedi (0.7.14C). */
  | "diskDolu";

export interface CppHata {
  tur: CppHataTuru | string;
  mesaj: string;
}

export interface PaketDurumu {
  hazir: boolean;
  surum: string | null;
  llvm: string | null;
  dosya: number | null;
  bayt: number | null;
  hata: CppHata | null;
  /** Öğrenci kodu derlenebilir mi. Güvenlik kabulüne kadar false. */
  kullaniciKodu: boolean;
  /** Öğrenci kodu açıkken onun paketindeki sorun. */
  ogrenciHata: CppHata | null;
}

export interface Tani {
  tur: "hata" | "uyari" | "not";
  satir: number | null;
  /** Editör için UTF-16 sütunu, 1 tabanlı. */
  sutun: number | null;
  ileti: string;
  secenek: string | null;
  kaynak: "derleyici" | "baglayici";
}

export interface DerlemeSonucu {
  oturum: number;
  istek: number;
  basarili: boolean;
  durum: string;
  tanilar: Tani[];
  hamTani: string;
  sureMs: number;
  /** Hazır örnek yerel derleyiciyle, öğrenci dosyası WebAssembly ortamında çalışır. */
  ortam: "yerel" | "wasi";
}

/** Kaydedilmiş dosyadan derleme (0.7.7B): sonuç hangi kayıt sürümüne ait. */
export interface DosyaDerlemeSonucu extends DerlemeSonucu {
  belge: string;
  revizyon: number;
}

/** WebAssembly ortamının programı durdurma nedeni (0.7.10B). */
export interface Tuzak {
  neden: string;
  satir: number | null;
}

export interface CalismaSonucu {
  oturum: number;
  istek: number;
  /** bitti, zamanAsimi, cpuSiniri, bellekSiniri, ciktiSiniri, diskSiniri, iptal ... */
  durum: string;
  cikis: number;
  stdout: string;
  stderr: string;
  sureMs: number;
  tepeBellek: number;
  tuzak: Tuzak | null;
  /** Python: yakalanmamış hatanın Türkçe açıklaması ve özgün iletisi (0.9.8). */
  ileti?: string;
}

/** Rust'taki izinli sabit örnek (0.7.3B). `kaynak` derlemeye birebir gönderilir. */
export interface SabitOrnek {
  ad: string;
  kaynak: string;
  /** Önerilen program girdisi (boş olabilir). */
  girdi?: string;
}

export interface CppOlay {
  oturum: number;
  istek: number;
  /** derleniyor, calisiyor, bitti */
  tur: string;
}
