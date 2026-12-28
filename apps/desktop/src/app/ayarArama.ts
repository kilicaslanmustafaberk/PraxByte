import { cev } from "../dil/index.ts";
import { eslesir } from "./metinAra.ts";

/** Ayarlar penceresinin bölümleri ve arama dizini (0131, U07). */
export type Section =
  | "access"
  | "performans"
  | "editor"
  | "behavior"
  | "assist"
  | "notes"
  | "yapayzeka"
  | "bilesenler"
  | "backup"
  | "window"
  | "guncelleme"
  | "help";

export const SECTIONS: Record<Section, string> = {
  editor: cev("Editör ve tema"),
  behavior: cev("Editör davranışı"),
  assist: cev("Tamamlama ve açıklama"),
  notes: cev("Not defteri"),
  yapayzeka: cev("Yapay zekâ"),
  bilesenler: cev("Bileşenler"),
  backup: cev("Yedekler"),
  access: cev("Erişilebilirlik"),
  performans: cev("Performans"),
  window: cev("Pencere"),
  guncelleme: cev("Güncellemeler"),
  help: cev("Yardım ve tanılama"),
};

/** Bölümdeki ayarların ekranda yazan adları. Yeni ayar buraya da eklenir; eksik kalanı birim testi bulur. */
export const AYARLAR: Record<Section, string[]> = {
  editor: [
    cev("Kod editörü"),
    cev("Editör teması"),
    cev("Yazı tipi"),
    cev("Yazı boyutu"),
    cev("Satır yüksekliği"),
  ],
  behavior: [
    cev("Satır numaraları"),
    cev("Satır kaydırma"),
    cev("Girinti kılavuzları"),
    cev("Renkli parantezler"),
    cev("Eşleşen parantezi vurgula"),
    cev("Etkin satırı vurgula"),
    cev("Kod katlama"),
    cev("Otomatik girinti"),
    cev("Parantez ve tırnakları otomatik kapat"),
    cev("Editör odak modu"),
  ],
  assist: [
    cev("Çalışma modu"),
    cev("Otomatik tamamlama"),
    cev("Yazarken önerileri göster"),
    cev("Sınav modunda kapat"),
    cev("Hazır ipuçları"),
    cev("Öğretici açıklamalar"),
    cev("Satır açıklamaları"),
  ],
  notes: [
    cev("Çöp kutusunu otomatik temizle"),
    cev("Not listesi genişliğini sıfırla"),
  ],
  yapayzeka: [cev("Nerede çalışsın?")],
  bilesenler: [cev("Ek bileşenler"), cev("PraxByte ile gelenler")],
  backup: [cev("Yedekten geri yükleme")],
  access: [
    cev("Arayüz yazı boyutu"),
    cev("Kod yazı boyutu"),
    cev("Uygulama teması"),
    cev("Renk karşıtlığı"),
    cev("Hareketleri azalt"),
    cev("Açılışta logoyu göster"),
  ],
  performans: [cev("Çalışma düzeyi")],
  window: [cev("Açılışta"), cev("Açılış ekranı"), cev("Tam ekran")],
  guncelleme: [cev("Uygulama içinden güncelleme")],
  help: [cev("Sürüm"), cev("Sistem durumu")],
};

/** Bölüm adı uyuyorsa bütün bölüm, uymuyorsa yalnız adı uyan ayarlar döner. Boş arama bütün bölümleri verir. */
export function ayarAra(
  metin: string,
): Array<{ bolum: Section; ayarlar: string[] }> {
  const bolumler = Object.keys(SECTIONS) as Section[];
  if (!metin.trim()) return bolumler.map((bolum) => ({ bolum, ayarlar: [] }));
  return bolumler
    .map((bolum) => ({
      bolum,
      ayarlar: AYARLAR[bolum].filter((ad) => eslesir(ad, metin)),
    }))
    .filter((x) => x.ayarlar.length > 0 || eslesir(SECTIONS[x.bolum], metin));
}
