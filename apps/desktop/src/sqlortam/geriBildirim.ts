import { cev } from "../dil/index.ts";
import { maskele } from "./metin.ts";
import type { Degerlendirme } from "./motor.ts";
import type { Gorev } from "./turler.ts";

/** Değerlendirme sonucunun öğrenciye anlatımı. Sonuç hakkında konuşur, çözümü vermez. */
export function geriBildirim(
  g: Gorev | null,
  d: Degerlendirme,
  sql: string,
): { baslik: string; metin: string; oneri?: string } {
  if (d.dogru) {
    const hedef = g?.hedef;
    const kullanildi = !hedef || hedef.desen.test(maskele(sql));
    return {
      baslik: cev("Sonucun doğru"),
      metin: cev(
        "Sorgun örnek veride ve değiştirilmiş verilerde beklenen sonucu verdi.{0}",
        d.adlarFarkli
          ? cev(" Sütun adların örnekten farklı; bu yanlış sayılmaz.")
          : "",
      ),
      ...(kullanildi
        ? {}
        : {
            oneri: cev(
              "Bu görevde {0} kullanımını öğreniyoruz. Aynı sonucu {1} ile de bulmayı dene.",
              hedef?.ad,
              hedef?.ad,
            ),
          }),
    };
  }
  const b = d.beklenen;
  const e = d.gelen;
  switch (d.neden) {
    case "sonucYok":
      return {
        baslik: cev("Sorgu sonuç vermedi"),
        metin: cev("Bu görev bir SELECT sonucu bekliyor."),
      };
    case "sutunSayisi":
      return {
        baslik: cev("Sütun sayısı farklı"),
        metin: cev(
          "Görev {0} sütun istiyor, sorgun {1} sütun veriyor.",
          b?.sutunlar.length,
          e?.sutunlar.length,
        ),
        oneri: cev(
          "Soruda istenen bilgileri say ve SELECT listesini ona göre kur.",
        ),
      };
    case "sutunSirasi":
      return {
        baslik: cev("Değerler doğru, sütun sırası farklı"),
        metin: cev("Sütunları soruda geçtiği sırayla yaz."),
      };
    case "satirSayisi": {
      const fark = (e?.toplam ?? 0) - (b?.toplam ?? 0);
      return {
        baslik: fark > 0 ? cev("Fazla satır var") : cev("Eksik satır var"),
        metin: cev(
          "{0} satır beklenirken {1} satır geldi.",
          b?.toplam,
          e?.toplam,
        ),
        oneri:
          fark > 0
            ? cev(
                "Koşul eksik olabilir ya da birleştirme satırları çoğaltıyor olabilir.",
              )
            : cev(
                "Koşul gereğinden dar olabilir ya da birleştirme, eşi olmayan satırları düşürüyor olabilir.",
              ),
      };
    }
    case "deger":
      return {
        baslik: cev("Satır sayısı doğru, değerler farklı"),
        metin: cev("Beklenen sonuçla kendi sonucunu yan yana karşılaştır."),
        oneri: cev(
          "Hesaplanan sütunlarda NULL değerleri ve seçilen sütunları denetle.",
        ),
      };
    case "sira":
      return {
        baslik: cev("Satırlar doğru, sıra farklı"),
        metin: cev("Bu görevde sıralama da sorunun parçası."),
        oneri: cev("ORDER BY bölümündeki sütunları ve yönü denetle."),
      };
    case "baskaVeri":
      return {
        baslik: cev("Bu veride tutuyor, başka veride tutmuyor"),
        metin: cev(
          "Sorgun görünen tablolarda beklenen sonucu verdi. Aynı tabloların satırları değiştirilince sonuç ayrıldı; yani doğruluk bu verinin rastlantısı.",
        ),
        oneri: cev(
          "Sabit numara ya da ad yazdıysan yerine sorudaki koşulu yaz. NULL değerleri, eşitlikleri ve hiç kaydı olmayanları düşün.",
        ),
      };
    default:
      return {
        baslik: cev("Sorgu çalışmadı"),
        metin: cev("Önce hatayı gider, sonra yeniden değerlendir."),
      };
  }
}
