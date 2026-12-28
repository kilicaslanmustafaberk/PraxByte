/** Bellek görünümü (0.9.8): Python nesneleri ile C belleği aynı çizimi kullanır. */
export interface Deger {
  /** Aynı yerin adımlar arasındaki kimliği; değişiklik bununla bulunur. */
  id: string;
  /** Değişken, indis, anahtar ya da alan adı. */
  ad: string;
  deger: string;
  /** Ok çizilecek hedefin kimliği. */
  ok?: string;
  /** Yalnız öğrencinin kendi programı izlenirken (0128): çalışan programdan okunan gerçek adres, boy ve baytlar. */
  adres?: number;
  boy?: number;
  /** Baytlar, bellekteki sırasıyla onaltılık. C++ kaydında yoktur. */
  ham?: string;
  tip?: string;
}
export interface Degisken extends Deger {
  tur: string;
  /** C dizisi ya da struct: yerinde duran öğeler. */
  ic?: Deger[];
  yatay?: boolean;
}
export interface Cerceve {
  /** Fonksiyon adı; Python ana programında boştur. */
  ad: string;
  l: Degisken[];
}
export interface Kutu {
  id: string;
  /** "list", "Hesap", "heap, 12 bayt". */
  ad: string;
  yatay: boolean;
  ic: Deger[];
  /** Gösterilmeyen öğe sayısı. */
  kalan?: number;
  /** free ile bırakılmış blok. */
  bos?: boolean;
  adres?: number;
  boy?: number;
}
export interface Goruntu {
  /** Çalışmak üzere olan satır; program bittiyse null. */
  s: number | null;
  c: Cerceve[];
  k: Kutu[];
  /** O ana kadarki çıktı. */
  o: string;
  /** Fonksiyonun döndürdüğü değer. */
  d?: string;
  /** Programı durduran hata. */
  h?: string;
  /** C: bir bellek hatası ve ilgili heap kutusunun numarası (0.9.9). */
  uyari?: ["ciftFree" | "bosaYazma", number];
}
export interface BellekGorseli {
  id: string;
  /** Hangi derste gösterilir. */
  ders: string;
  dil: "python" | "c";
  ad: string;
  /** Oynatmadan önce sorulan kısa soru. */
  soru: string;
  yanit: string;
  kod: string;
  /** Satır numarası → o satır çalışmak üzereyken gösterilen açıklama. */
  notlar: Record<number, string>;
}
