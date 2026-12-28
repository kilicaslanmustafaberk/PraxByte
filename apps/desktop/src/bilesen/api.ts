/** Derleyici paketinin Rust köprüsü (0135). Komutların kuralları `src-tauri/src/bilesen.rs` içindedir. */
export interface PaketIslemi {
  indirme: {
    durum:
      | "iniyor"
      | "denetleniyor"
      | "onay"
      | "kitaplik"
      | "kuruluyor"
      | "kaldiriliyor"
      | "durdu"
      | "hata"
      | "bitti";
    toplam: number;
    inen: number;
    /** Bu durumda geçen saniye. */
    gecen: number;
  } | null;
  /** İndirilecek toplam bayt. */
  boyut: number;
  vcEksik: boolean;
  /** Yarım ya da kurulmadan bekleyen indirmenin boyutu. */
  artik: number;
  surum: string | null;
  eski: boolean;
  /** Microsoft dosyasının sabit adresi ve SHA-256 özeti. */
  vcAdres: string;
  vcOzet: string;
}
async function cagir<T>(komut: string) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(komut);
}
export const paketDurumu = () => cagir<PaketIslemi>("bilesen_durum");
export const paketKur = () => cagir<void>("bilesen_kur");
/** Dosya seçilmezse `false` döner. */
export const paketDosyadan = () => cagir<boolean>("bilesen_dosyadan");
export const paketDurdur = () => cagir<void>("bilesen_durdur");
export const paketDogrula = () => cagir<void>("bilesen_dogrula");
export const paketKaldir = () => cagir<void>("bilesen_kaldir");
export const paketArtikSil = () => cagir<void>("bilesen_artik_sil");

export const suruyor = (d: PaketIslemi | null) =>
  /^(iniyor|denetleniyor|onay|kitaplik|kuruluyor|kaldiriliyor)$/.test(
    d?.indirme?.durum ?? "",
  );
