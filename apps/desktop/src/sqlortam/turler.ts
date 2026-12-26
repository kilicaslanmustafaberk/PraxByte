/** SQLite çalışma ortamının veri tanımları (0.9.5). Betikler gerçek SQLite motorunda çalışır. */
export type Seviye = 1 | 2 | 3;
export const SEVIYE_ADI: Record<Seviye, string> = {
  1: "Kolay",
  2: "Orta",
  3: "Zor",
};

export interface Gorev {
  id: string;
  seviye: Seviye;
  /** Konuyu anlatan dersin kimliği. */
  ders: string;
  baslik: string;
  soru: string;
  ipucu: string;
  /** Örnek çözüm; tek doğru yazım değildir. */
  cevap: string;
  aciklama: string;
  /** Satır sırası da sorunun parçası mı? */
  sirali?: boolean;
  /** Veri değiştiren görevde sonucu okuyan sorgu. */
  kontrol?: string;
  /** Veritabanının ortak değişkelerine ek, bu göreve özel veri değişikliği. */
  degisiklik?: string;
  /** Görevin öğretmek istediği yapı. Doğru sonuç başka yolla bulunursa öneri olarak gösterilir. */
  hedef?: { ad: string; desen: RegExp };
}

export interface OrtamVt {
  id: string;
  ad: string;
  aciklama: string;
  /** Veride bilerek bulunan sınır durumları. */
  dikkat: string;
  kurulum: string;
  /** Çözümün rastlantıyla tutmadığını denetleyen veri değişiklikleri. */
  degisiklikler: string[];
  gorevler: Gorev[];
}

type Ek = Pick<Gorev, "sirali" | "kontrol" | "degisiklik" | "hedef">;
/** Kısa yazım: görev. */
export const g = (
  id: string,
  seviye: Seviye,
  ders: string,
  baslik: string,
  soru: string,
  ipucu: string,
  cevap: string,
  aciklama: string,
  ek: Ek = {},
): Gorev => ({
  id,
  seviye,
  ders: `tsql.${ders}`,
  baslik,
  soru,
  ipucu,
  cevap,
  aciklama,
  ...ek,
});

/** Görevlerin hedeflediği yapılar. */
export const H = {
  leftJoin: { ad: "LEFT JOIN", desen: /\bLEFT\s+(OUTER\s+)?JOIN\b/i },
  innerJoin: { ad: "INNER JOIN", desen: /\bJOIN\b/i },
  having: { ad: "HAVING", desen: /\bHAVING\b/i },
  exists: { ad: "NOT EXISTS", desen: /\bNOT\s+EXISTS\b/i },
  cte: { ad: "WITH ile CTE", desen: /^\s*WITH\b/i },
  pencere: { ad: "OVER ile pencere fonksiyonu", desen: /\bOVER\s*\(/i },
  in: { ad: "IN", desen: /\bIN\s*\(/i },
  altSorgu: { ad: "alt sorgu", desen: /\(\s*SELECT\b/i },
  coalesce: { ad: "COALESCE", desen: /\bCOALESCE\s*\(/i },
  distinct: { ad: "DISTINCT", desen: /\bDISTINCT\b/i },
  recursive: { ad: "WITH RECURSIVE", desen: /\bWITH\s+RECURSIVE\b/i },
} as const;
