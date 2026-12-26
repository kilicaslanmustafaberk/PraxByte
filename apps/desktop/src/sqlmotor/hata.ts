/** MySQL ve SQL Server hata numaralarının Türkçe açıklaması (0.9.7). Özgün ileti ekranda ayrıca gösterilir. */
import { cev } from "../dil/index.ts";
import type { SqlHatasi } from "../sqlortam/motor.ts";
import type { GercekMotor } from "./api.ts";

export interface MotorHatasi {
  no: number | null;
  ad: string;
  neden: string;
  oneri: string;
  ders?: string;
}
type Kayit = [ad: string, neden: string, oneri: string, ders?: string];

const ortak = {
  sozdizimi: [
    cev("Yazım hatası"),
    cev("Motor komutu bu noktaya kadar okuyabildi, sonrasını anlayamadı."),
    cev(
      "Belirtilen yerin hemen öncesine bak: eksik virgül, kapanmamış parantez ya da başka motora ait bir yazım olabilir.",
    ),
  ],
  tablo: [
    cev("Böyle bir tablo yok"),
    cev("Yazdığın ad bu veritabanındaki tablolardan hiçbirine uymuyor."),
    cev("Soldaki tablo listesinden adı denetle."),
    "tsql.t01-select-from",
  ],
  sutun: [
    cev("Böyle bir sütun yok"),
    cev("Ad yanlış yazılmış ya da sütun başka bir tabloda."),
    cev("Sütun adını soldaki listeden denetle."),
    "tsql.t01-select-from",
  ],
  belirsiz: [
    cev("Sütun adı birden çok tabloda var"),
    cev("Birleştirilen tabloların ikisinde de aynı ad geçiyor."),
    cev("Başına tablo adını yaz: Urun.Ad gibi."),
    "tsql.t06-inner-join",
  ],
  tekrar: [
    cev("Aynı anahtar ikinci kez eklenmek istendi"),
    cev("Birincil anahtar ve UNIQUE sütunda aynı değer yalnız bir kez olur."),
    cev("Kullanılmayan bir değer ver ya da var olan satırı güncelle."),
    "tsql.t00-birincil-anahtar",
  ],
  yabanci: [
    cev("Bağlı kayıt kuralı bozuluyor"),
    cev(
      "Yabancı anahtar, karşı tabloda bulunmayan bir satırı gösteriyor; ya da silmek istediğin satıra başka satırlar bağlı.",
    ),
    cev(
      "Önce bağlı olunan satırı ekle. Silerken önce ona bağlı satırları ele al.",
    ),
  ],
  bos: [
    cev("Boş bırakılamayan sütuna NULL yazılmak istendi"),
    cev("Sütun NOT NULL olarak tanımlı."),
    cev("INSERT içinde bu sütuna bir değer ver."),
    "tsql.t00-null",
  ],
  kontrol: [
    cev("CHECK kuralı bozuluyor"),
    cev("Yeni değer, tablodaki koşula uymuyor."),
    cev("Tablo tanımındaki CHECK koşulunu oku ve değeri ona göre seç."),
  ],
  grup: [
    cev("Gruplanmamış sütun seçildi"),
    cev(
      "GROUP BY sonrasında her grup tek satırdır; gruba girmeyen sütunun hangi değerinin yazılacağı belli değil.",
    ),
    cev("Sütunu GROUP BY içine ekle ya da MIN, MAX, COUNT gibi bir özetle al."),
    "tsql.t05-group-by",
  ],
  yetki: [
    cev("Bu işleme izin yok"),
    cev(
      "Laboratuvar hesabı yalnız kendi eğitim veritabanında çalışır. Sunucu ayarı, başka veritabanı ve bilgisayardaki dosyalar kapalıdır.",
    ),
    cev("Aynı işi açık olan örnek veritabanındaki tablolarla dene."),
  ],
  fonksiyon: [
    cev("Bu motorda böyle bir fonksiyon yok"),
    cev("Ad yanlış yazılmış ya da fonksiyon başka bir motora ait."),
    cev("Alttaki motor farkları listesinde karşılığına bak."),
  ],
  uzun: [
    cev("Değer sütuna sığmıyor"),
    cev("Metin ya da sayı, sütun türünün sınırını aşıyor."),
    cev("Değeri kısalt ya da sütunun türünü büyüt."),
  ],
  var: [
    cev("Bu ad zaten kullanılıyor"),
    cev("Aynı adda bir tablo, görünüm ya da yordam önceden oluşturulmuş."),
    cev("Önce DROP ile kaldır ya da başlangıç durumuna dön."),
  ],
} satisfies Record<string, Kayit>;

const NO: Record<GercekMotor, Record<number, Kayit>> = {
  mysql: {
    1064: ortak.sozdizimi,
    1146: ortak.tablo,
    1051: ortak.tablo,
    1054: ortak.sutun,
    1052: ortak.belirsiz,
    1062: ortak.tekrar,
    1451: ortak.yabanci,
    1452: ortak.yabanci,
    1048: ortak.bos,
    1364: ortak.bos,
    3819: ortak.kontrol,
    1055: ortak.grup,
    1140: ortak.grup,
    1044: ortak.yetki,
    1142: ortak.yetki,
    1227: ortak.yetki,
    1290: ortak.yetki,
    1045: ortak.yetki,
    1370: ortak.yetki,
    1305: ortak.fonksiyon,
    1406: ortak.uzun,
    1264: ortak.uzun,
    1050: ortak.var,
    1304: ortak.var,
    1359: ortak.var,
    1061: ortak.var,
  },
  sqlserver: {
    102: ortak.sozdizimi,
    156: ortak.sozdizimi,
    170: ortak.sozdizimi,
    208: ortak.tablo,
    3701: ortak.tablo,
    207: ortak.sutun,
    209: ortak.belirsiz,
    2627: ortak.tekrar,
    2601: ortak.tekrar,
    547: ortak.yabanci,
    515: ortak.bos,
    8120: ortak.grup,
    229: ortak.yetki,
    262: ortak.yetki,
    15247: ortak.yetki,
    195: ortak.fonksiyon,
    2812: ortak.fonksiyon,
    8152: ortak.uzun,
    2628: ortak.uzun,
    8115: ortak.uzun,
    2714: ortak.var,
  },
};

export function motorHatasi(h: SqlHatasi, motor: GercekMotor): MotorHatasi {
  const yap = (no: number | null, [ad, neden, oneri, ders]: Kayit) => ({
    no,
    ad,
    neden,
    oneri,
    ...(ders ? { ders } : {}),
  });
  if (h.kod === "iptal")
    return yap(null, [
      cev("Sorgu durduruldu"),
      cev("Çalışan sorguyu sen durdurdun."),
      cev("Tamamlanan önceki komutların sonucu geçerlidir."),
    ]);
  if (h.kod === "sure")
    return yap(null, [
      cev("Süre sınırı doldu"),
      cev("Sorgu 15 saniyede bitmedi ve durduruldu."),
      cev(
        "Birleştirme koşulu eksikse her satır her satırla eşleşir. Özyinelemeli sorguda durma koşulunu denetle.",
      ),
      "tsql.t06-cogalan-satir-hatasi",
    ]);
  if (h.kod !== "sql")
    return yap(null, [
      cev("Motorla bağlantı kurulamadı"),
      h.ileti,
      cev("Motoru kapatıp yeniden başlat."),
    ]);
  const no = Number(h.ileti.match(/^(\d+):/)?.[1] ?? 0) || null;
  return yap(
    no,
    (no && NO[motor][no]) || [
      cev("Motor komutu çalıştıramadı"),
      cev(
        "Bu hata için hazır bir açıklama yok; motorun özgün iletisi aşağıdadır.",
      ),
      cev("İşaretlenen satırı ve hemen öncesini denetle."),
    ],
  );
}
