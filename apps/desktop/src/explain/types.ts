/**
 * Satır açıklaması sözleşmesi. Açıklamalar satır numarasına göre değil, satırın içeriğine göre
 * üretilir; kod değişince açıklama da değişir veya kaybolur. Bu bir derleyici, dil sunucusu
 * veya emülatör değildir: yalnız tanınan söz dizimi kalıpları açıklanır.
 */

export interface Term {
  term: string;
  english: string;
  meaning: string;
}

export interface LineExplanation {
  /** Üzerine gelince gösterilen tek cümle. */
  short: string;
  /** Açıklanan satır (yorum çıkarılmış). */
  title: string;
  /** Komut veya yapı adı, örneğin ADD ya da for. */
  name: string;
  /** İngilizce adı. */
  english: string;
  /** Türkçe anlamı. */
  meaning: string;
  purpose: string;
  /** Bu satırın değiştirdiği yazmaç veya değişkenler. */
  changes: string[];
  /** Okunup değiştirilmeyenler. */
  preserves: string[];
  mistake?: string;
  more?: string;
  terms: Term[];
}

export type Explainer = (lineText: string) => LineExplanation | null;
