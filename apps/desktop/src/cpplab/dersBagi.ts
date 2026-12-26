import { readSession, writeSession } from "../session.ts";
import { ORNEK_BILGI } from "./bicim.ts";

/**
 * 0.7.4A ders ↔ C++ laboratuvarı bağlantısı. Ders yalnız güvenilir sabit örnek listesindeki
 * bir örneğin adını iletir; kaynak metin taşınmaz, laboratuvar örneği Rust'tan gelen listeden
 * açar. Bilgi yalnız bu oturumun deposunda (sessionStorage) tutulur.
 */

/** Ders kimliği → o derste incelenebilecek hazır örnek adları. */
export const DERS_ORNEKLERI: Readonly<Record<string, readonly string[]>> =
  (() => {
    const m: Record<string, string[]> = {
      // Derleyici iletileri dersi bilerek hatalı örneği gösterir.
      "cpp.c08-derleyici-iletileri": ["derleme-hatasi"],
      "cpp.c00-derleme": ["merhaba-dunya", "derleme-hatasi"],
      // Aynı örnek, konusu doğrudan görünen ileri derslerde de incelenebilir.
      "cpp.c12-kapsulleme": ["sinif-nesne"],
      "cpp.c12-constructor-destructor": ["raii"],
      "cpp.c17-iterator": ["stl-siralama"],
      "cpp.c19-sifir-uc-bes": ["raii"],
      "cpp.c22-siralama": ["stl-siralama"],
      "cpp.c22-karmasiklik": ["basit-siralama"],
      "cpp.c02-degiskenler": ["toplam-temel"],
      "cpp.c05-break-continue": ["asal-sayi", "sepet-toplami"],
      "cpp.c06-karakterler": ["fiyat-okuma"],
      "cpp.c08-hata-ayiklayici": ["dizi-siniri"],
      "cpp.c10-bellek-hatalari": ["dizi-siniri", "dinamik-bellek"],
      "cpp.c02-cin": ["cin-ve-getline"],
      "cpp.c03-tur-donusumleri": ["tamsayi-bolme"],
      "cpp.c09-pointer-dizi": ["pointer-temel"],
      "cpp.c13-kalitim": ["kalitim-sekiller"],
      "cpp.c13-soyut-sinif": ["kalitim-sekiller"],
      "cpp.c19-akilli-pointerlar": ["dinamik-bellek"],
      "cpp.c20-structured-binding": ["kelime-sayaci"],
      // 0.9.4: konusu bu örneklerde açıkça görünen dersler.
      "cpp.c09-const-dogrulugu": ["ogrenci-kaydi"],
      "cpp.c10-bellek-bolgeleri": ["kapsam"],
      "cpp.c20-auto": ["ranges-suzme"],
      "cpp.c23-tanimsiz-davranis": ["dizi-siniri", "tasma-denetimi"],
    };
    for (const [ad, b] of Object.entries(ORNEK_BILGI)) {
      if (!b.ders) continue;
      const liste = m[b.ders] ?? [];
      if (!liste.includes(ad)) liste.push(ad);
      m[b.ders] = liste;
    }
    return m;
  })();

/** 0.7.5A: bitirme projesi → yardımın 6. düzeyinde açılan örnek çözüm. */
export const PROJE_ORNEKLERI: Readonly<Record<string, string>> = {
  "cpp.proje.market-fisi": "proje-market-fisi",
  "cpp.proje.ogrenci-notlari": "proje-ogrenci-notlari",
  "cpp.proje.envanter": "proje-envanter",
};

/**
 * 0.7.8B: projeye başlamadan önce sırayla denenebilecek küçük örnekler. Projenin zor
 * parçalarını tek tek gösterir; örnek çözümü açmaz.
 */
export const PROJE_HAZIRLIK: Readonly<Record<string, readonly string[]>> = {
  "cpp.proje.market-fisi": ["para-bicimi", "fiyat-okuma", "sepet-toplami"],
};

export const projedenMi = (kaynak: string) => kaynak in PROJE_ORNEKLERI;

export interface DerstenGelis {
  ders: string;
  ornek: string;
  /** Dersin kaydırma konumu (piksel); dönüşte geri yüklenir. */
  kaydirma: number;
}

const GELIS = "praxbyte.cpp-dersten";
const KAYDIRMA = "praxbyte.ders-kaydirma";

const gecerli = (d: unknown): d is DerstenGelis => {
  if (!d || typeof d !== "object") return false;
  const x = d as Record<string, unknown>;
  return (
    typeof x.ders === "string" &&
    typeof x.ornek === "string" &&
    typeof x.kaydirma === "number" &&
    Number.isFinite(x.kaydirma) &&
    x.kaydirma >= 0 &&
    ((DERS_ORNEKLERI[x.ders]?.includes(x.ornek) ?? false) ||
      PROJE_ORNEKLERI[x.ders] === x.ornek ||
      (PROJE_HAZIRLIK[x.ders]?.includes(x.ornek) ?? false))
  );
};

export function dersteAcmaKaydet(g: DerstenGelis) {
  writeSession(GELIS, g);
}

/** 0.7.11A: laboratuvarın bir sonraki açılışta göstereceği çalışma dosyası. */
export function sonCppDosyasi(profilId: string, dosya: string) {
  try {
    localStorage.setItem(`cpp-son-${profilId}`, dosya);
  } catch {
    // Depolama kapalıysa laboratuvar varsayılan örnekle açılır.
  }
}

/**
 * Laboratuvar açılırken okunur. Silmez: React yarım kalan bir çizimi atıp baştan başlatabilir
 * (ör. profil bilgisi o sırada güncellenirse) ve ikinci okuma da aynı kaydı bulmalıdır.
 */
export function derstenGelisiOku(): DerstenGelis | null {
  const g = readSession<unknown>(GELIS);
  return gecerli(g) ? g : null;
}

/** Laboratuvar ekrana yerleşince çağrılır; sonraki açılış eski dersten gelmiş sayılmaz. */
export function derstenGelisiSil() {
  writeSession(GELIS, null);
}

/** Derse dönüşte kaydırma konumunu bırakır. */
export function dersKaydirmasiKaydet(ders: string, kaydirma: number) {
  writeSession(KAYDIRMA, { ders, kaydirma });
}

/** Ders açılınca bir kez okunur; yalnız aynı ders için konum döner. */
export function dersKaydirmasiAl(ders: string): number | null {
  const k = readSession<{ ders?: unknown; kaydirma?: unknown }>(KAYDIRMA);
  if (!k || k.ders !== ders || typeof k.kaydirma !== "number") return null;
  writeSession(KAYDIRMA, null);
  return Number.isFinite(k.kaydirma) && k.kaydirma >= 0 ? k.kaydirma : null;
}
