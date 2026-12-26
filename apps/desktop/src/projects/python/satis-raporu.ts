/** Bitirme projesi Python 3 · Yerel satış verisi analizi · Zor (0.9.8). */
import { kitaplik } from "../../lessons/python/ortak.ts";
import { dersler, durum, metin, ornekTablosu, satirlar } from "../kosu/kur.ts";
import type { ProjectContent } from "../types.ts";

const BAS = "tarih,sube,urun,adet,birim_fiyat";
const csv = (...s: string[]) => `${[BAS, ...s].join("\n")}\n`;
const TEMEL = csv(
  "2026-01-05,Merkez,Çay,10,20",
  "2026-01-07,Sahil,Kahve,4,60",
  "2026-01-07,Sahil,Kahve,4,60",
  "2026-02-03,Merkez,Kahve,5,60",
  "2026-02-10,Merkez,Çay,,20",
  "2026-02-30,Sahil,Çay,3,20",
  "2026-02-11,Sahil,Çay,6,20",
);

const senaryolar = [
  durum(
    "butun-subeler",
    "Bütün şubeler",
    "normal",
    false,
    ["hepsi"],
    [
      "Okunan satır: 7",
      "Yinelenen: 1",
      "Eksik ya da bozuk: 2",
      "Kullanılan: 4",
      "Toplam ciro: 860",
      "Satış başına ortalama: 215.00",
      "Şubeler:",
      "  Merkez: 500 (%58.1)",
      "  Sahil: 360 (%41.9)",
      "Aylar:",
      "  2026-01: 440",
      "  2026-02: 420",
      "En çok satılan: Çay (16 adet)",
      "Aykırı satış yok.",
      "--- rapor.json ---",
      '{"ciro": 860, "satis": 4, "subeler": {"Merkez": 500, "Sahil": 360}, "aylar": {"2026-01": 440, "2026-02": 420}, "aykiri": []}',
    ],
    ["g1", "g2", "g3", "g5"],
    [
      "Yinelenen satırı bulmak için satırın bütün alanlarını bir demet yapıp kümede ara.",
      "date.fromisoformat olmayan bir günü (2026-02-30) ValueError ile reddeder.",
    ],
    { dosyalar: { "satislar.csv": TEMEL }, sonDosya: "rapor.json" },
  ),
  durum(
    "tek-sube",
    "Tek şube",
    "normal",
    false,
    ["Sahil"],
    [
      "Okunan satır: 7",
      "Yinelenen: 1",
      "Eksik ya da bozuk: 2",
      "Kullanılan: 2",
      "Toplam ciro: 360",
      "Satış başına ortalama: 180.00",
      "Şubeler:",
      "  Sahil: 360 (%100.0)",
      "Aylar:",
      "  2026-01: 240",
      "  2026-02: 120",
      "En çok satılan: Çay (6 adet)",
      "Aykırı satış yok.",
    ],
    ["g4"],
    ["Temizlik bütün dosyada yapılır; şube süzgeci en son uygulanır."],
    { dosyalar: { "satislar.csv": TEMEL } },
  ),
  durum(
    "aykiri-satis",
    "Aykırı satış",
    "sınır",
    false,
    ["hepsi"],
    [
      "Okunan satır: 5",
      "Yinelenen: 0",
      "Eksik ya da bozuk: 0",
      "Kullanılan: 5",
      "Toplam ciro: 2320",
      "Satış başına ortalama: 464.00",
      "Şubeler:",
      "  Liman: 2320 (%100.0)",
      "Aylar:",
      "  2026-03: 2320",
      "En çok satılan: Su (107 adet)",
      "Aykırı satış:",
      "  2026-03-04 Liman Su 2000",
    ],
    ["g6"],
    [
      "Ortanca, tek bir büyük değerden etkilenmez: statistics.median.",
      "Aykırı: tutarı ortancanın 5 katından büyük olan satış.",
    ],
    {
      dosyalar: {
        "satislar.csv": csv(
          "2026-03-01,Liman,Su,2,20",
          "2026-03-02,Liman,Su,3,20",
          "2026-03-03,Liman,Çay,4,20",
          "2026-03-04,Liman,Su,100,20",
          "2026-03-05,Liman,Su,2,70",
        ),
      },
    },
  ),
  durum(
    "olmayan-sube",
    "Kaydı olmayan şube",
    "eksik",
    true,
    ["Ankara"],
    [
      "Okunan satır: 7",
      "Yinelenen: 1",
      "Eksik ya da bozuk: 2",
      "Kullanılan: 0",
      "Rapor için veri yok.",
    ],
    ["g4", "g7"],
    ["Süzgeçten sonra liste boş kalabilir. Ortalamadan önce denetle."],
    { dosyalar: { "satislar.csv": TEMEL } },
  ),
  durum(
    "esitlik-ve-sira",
    "Eşit cirolar ve eşit adetler",
    "sınır",
    true,
    ["hepsi"],
    [
      "Okunan satır: 4",
      "Yinelenen: 0",
      "Eksik ya da bozuk: 1",
      "Kullanılan: 3",
      "Toplam ciro: 300",
      "Satış başına ortalama: 100.00",
      "Şubeler:",
      "  Batı: 100 (%33.3)",
      "  Doğu: 100 (%33.3)",
      "  Kuzey: 100 (%33.3)",
      "Aylar:",
      "  2025-12: 200",
      "  2026-01: 100",
      "En çok satılan: Bal (5 adet)",
      "Aykırı satış yok.",
    ],
    ["g2", "g3", "g5"],
    ["Eşitlikte ada göre sırala: key=lambda x: (-x[1], x[0])."],
    {
      dosyalar: {
        "satislar.csv": csv(
          "2026-01-02,Kuzey,Zeytin,5,20",
          "2025-12-30,Batı,Bal,5,20",
          "2025-12-31,Doğu,Peynir,1,100",
          "2026-01-03,Doğu,Peynir,-2,100",
        ),
      },
    },
  ),
  durum(
    "dosya-yok",
    "satislar.csv yok",
    "eksik",
    true,
    ["hepsi"],
    ["satislar.csv bulunamadı."],
    ["g7"],
    ["FileNotFoundError’ı yakala ve anlaşılır bir ileti yaz."],
  ),
];

export const PROJECT: ProjectContent = {
  id: "python.proje.satis-raporu",
  version: 1,
  language: "python",
  duration: "3–5 saat",
  scenario:
    "Birkaç şubesi olan bir kafe, kasalardan her ay satış dökümü alıyor. Dökümde iki kez gönderilmiş satırlar, boş adetler ve olmayan tarihler var; bu yüzden toplamlar her seferinde farklı çıkıyor. Senden veriyi önce temizleyen, neyi neden attığını söyleyen ve güvenilir bir özet çıkaran bir program istiyorlar. Veri bilgisayardan dışarı çıkmamalı.",
  problem: [
    "satislar.csv dosyasını oku. İlk girdi satırı bir şube adı ya da hepsi sözcüğüdür.",
    "Önce temizle: tıpatıp aynı olan satırın yalnız ilki kalır; eksik alanlı, sayı olmayan, sıfır ya da eksi değerli ve tarihi geçersiz satırlar atılır. Yineleme denetimi bozukluk denetiminden önce yapılır.",
    "Sonra şubeye göre süz ve raporu yaz. Aynı özeti rapor.json dosyasına kaydet.",
    "Tutarı, kullanılan satışların ortanca tutarının 5 katından büyük olan satış aykırıdır; silinmez, ayrıca listelenir.",
  ],
  goals: [
    "Veriyi hesaplamadan önce temizlemek ve kaybı saymak",
    "Gruplama ve sıralamayı doğru kurmak",
    "Okuma, hesap ve yazma işlerini ayırmak",
  ],
  io: {
    inputs: [`satislar.csv: ${BAS}`, "Bir girdi satırı: şube adı ya da hepsi"],
    outputs: [
      "Dört sayım satırı, toplam ciro ve iki ondalıklı ortalama",
      "Ciroya göre büyükten küçüğe şubeler ve payları; eşitlikte ada göre",
      "Tarih sırasıyla aylar, en çok satılan ürün (eşitlikte alfabetik ilk) ve aykırı satışlar",
      "rapor.json: ciro, satis, subeler, aylar, aykiri",
    ],
  },
  layoutTitle: "Kurallar",
  layout: {
    head: ["Kural", "Karar"],
    rows: [
      ["Aynı satır iki kez", "İlki kalır, ötekiler Yinelenen sayılır"],
      ["adet ya da fiyat boş, metin, 0 veya eksi", "Eksik ya da bozuk"],
      ["2026-02-30 gibi olmayan gün", "Eksik ya da bozuk"],
      ["Aykırı satış", "tutar > 5 × ortanca"],
    ],
  },
  allowed: [
    "Standart kitaplık kullanılabilir (csv, json, datetime, statistics, collections, dataclasses). pandas gerekmez.",
    "rapor.json tek satırdır; anahtarların sırası ciro, satis, subeler, aylar, aykiri olmalıdır.",
  ],
  finish:
    "Rapor ekrana ve rapor.json dosyasına yazılır. Veri yoksa nedeni yazılır, dosya oluşturulmaz.",
  starter: satirlar(`
import csv
import json
from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class Satis:
    tarih: date
    sube: str
    urun: str
    adet: int
    birim_fiyat: int

    @property
    def tutar(self):
        return self.adet * self.birim_fiyat


def satis_oku(satir):
    """Bir CSV satırını Satis nesnesine çevirir; bozuksa ValueError verir."""
    # Tarihi, adedi ve fiyatı çevir; sıfır ve eksi değerleri reddet.
    raise ValueError("henüz yazılmadı")


secilen = input().strip()
# 1. Dosyayı oku, yinelenen ve bozuk satırları say.
# 2. Şubeye göre süz.
# 3. Raporu yaz ve rapor.json dosyasına kaydet.
`),
  requirements: [
    {
      id: "g1",
      text: "Okunan, yinelenen, bozuk ve kullanılan satır sayıları doğrudur.",
    },
    {
      id: "g2",
      text: "Şube ciroları büyükten küçüğe, eşitlikte ada göre sıralanır; paylar doğrudur.",
    },
    { id: "g3", text: "Aylık ciro ve en çok satılan ürün doğrudur." },
    { id: "g4", text: "Şube süzgeci temizlikten sonra uygulanır." },
    {
      id: "g5",
      text: "rapor.json ekrandaki özetle aynı değerleri, istenen sırayla içerir.",
    },
    {
      id: "g6",
      text: "Aykırı satışlar ortancaya göre bulunur ve silinmeden listelenir.",
    },
    {
      id: "g7",
      text: "Dosya ya da uygun veri yokken program anlaşılır bir ileti yazıp biter.",
    },
  ],
  milestones: [
    {
      title: "1. Temizlik",
      text: "Satırları oku, yinelenen ile bozuk olanları say.",
      requirements: ["g1"],
    },
    {
      title: "2. Gruplama",
      text: "Şube, ay ve ürün toplamlarını çıkar.",
      requirements: ["g2", "g3"],
    },
    {
      title: "3. Süzgeç ve aykırılar",
      text: "Şube seçimini ve ortanca denetimini ekle.",
      requirements: ["g4", "g6"],
    },
    {
      title: "4. Teslim",
      text: "JSON dosyasını yaz, boş durumları tamamla.",
      requirements: ["g5", "g7"],
    },
  ],
  examples: [
    {
      title: "satislar.csv",
      table: {
        head: BAS.split(","),
        rows: TEMEL.trim()
          .split("\n")
          .slice(1)
          .map((x) => x.split(",")),
      },
    },
    ...senaryolar.filter((s) => !s.gizli).map(ornekTablosu),
  ],
  related: dersler(
    ["python.p08-veri-sinifi", "Veri sınıfı"],
    ["python.p07-csv", "CSV dosyaları"],
    ["python.p06-standart-kitaplik", "Standart kitaplık"],
    ["python.p05-siralama-ve-lambda", "Sıralama ve lambda"],
    ["python.p03-demet-ve-kume", "Demet ve küme"],
  ),
  mistakes: [
    {
      wrong: "Yinelenenleri şube süzgecinden sonra saymak",
      why: "Aynı dosyanın sayımı seçilen şubeye göre değişir. Temizlik bütün veri için bir kez yapılır.",
    },
    {
      wrong: "Aykırıyı ortalamaya göre bulmak",
      why: "Büyük değer ortalamayı da yukarı çeker ve kendini gizler. Ortanca bundan etkilenmez.",
    },
    {
      wrong: "tarih[:7] ile yetinmek",
      why: "2026-02-30 de geçerli görünür. Önce date.fromisoformat ile tarihi denetle.",
    },
    {
      wrong: "sorted(d.items(), key=lambda x: x[1], reverse=True)",
      why: "Eşit cirolarda sıra dosyadaki sıraya bağlı kalır. (-ciro, ad) anahtarı her zaman aynı sonucu verir.",
    },
  ],
  help: {
    hint: "Programı üç işe böl: temizle, hesapla, yaz. Hesap bölümü dosyadan ve ekrandan habersiz olsun.",
    concept: [
      "Temizlik kuralının sırası sonucu değiştirir: bozuk bir satır iki kez geçerse ikincisi yinelenen sayılır.",
      "Counter ya da sıradan bir sözlük gruplama için yeterlidir: toplam[anahtar] += tutar.",
      "Ortanca, sıralanmış değerlerin ortasındakidir. Tek bir çok büyük satış onu neredeyse hiç oynatmaz.",
    ],
    lessonsNote:
      "Satis sınıfı için veri sınıfı, Counter ve statistics için standart kitaplık dersine bak.",
    algorithm: [
      "Dosyayı oku. Her satırın alanlarını demete çevir; demet daha önce görüldüyse yinelenen say.",
      "Demeti Satis nesnesine çevir; ValueError ya da TypeError gelirse bozuk say.",
      "hepsi seçilmediyse şubesi uymayanları çıkar.",
      "Liste boşsa ileti yaz ve bitir.",
      "Şube, ay ve ürün toplamlarını tek gezişte çıkar.",
      "Ortancayı bul, 5 katını aşan satışları ayır.",
      "Raporu yaz; aynı değerleri sözlük olarak JSON dosyasına kaydet.",
    ],
    pseudocode: [
      "gorulen = küme; satislar = liste",
      "her satır için:",
      "  gorulen içindeyse yinelenen += 1, geç",
      "  çevrilemiyorsa bozuk += 1, geç",
      "  satislar listesine ekle",
      "sayımları yaz; şubeye göre süz",
      "boşsa: Rapor için veri yok.",
      "sube[ad] += tutar; ay[yıl-ay] += tutar; urun[ad] += adet",
      "aykiri = tutar > 5 * ortanca olanlar",
      "ekrana yaz, rapor.json kaydet",
    ],
    solution: satirlar(`
import csv
import json
from collections import Counter
from dataclasses import dataclass
from datetime import date
from statistics import median

AYKIRI_KAT = 5


@dataclass(frozen=True)
class Satis:
    tarih: date
    sube: str
    urun: str
    adet: int
    birim_fiyat: int

    @property
    def tutar(self):
        return self.adet * self.birim_fiyat


def satis_oku(satir):
    """Bir CSV satırını Satis nesnesine çevirir; bozuksa ValueError verir."""
    tarih, sube, urun, adet, fiyat = satir
    s = Satis(date.fromisoformat(tarih), sube.strip(), urun.strip(), int(adet), int(fiyat))
    if not s.sube or not s.urun or s.adet <= 0 or s.birim_fiyat <= 0:
        raise ValueError(satir)
    return s


def temizle(satirlar):
    """(satışlar, okunan, yinelenen, bozuk) döndürür."""
    gorulen, satislar = set(), []
    okunan = yinelenen = bozuk = 0
    for satir in satirlar:
        okunan += 1
        anahtar = tuple(satir)
        if anahtar in gorulen:
            yinelenen += 1
            continue
        gorulen.add(anahtar)
        try:
            satislar.append(satis_oku(satir))
        except ValueError:
            bozuk += 1
    return satislar, okunan, yinelenen, bozuk


def sirala(sayac):
    """Büyükten küçüğe; eşitlikte ada göre."""
    return dict(sorted(sayac.items(), key=lambda x: (-x[1], x[0])))


def hesapla(satislar):
    subeler, aylar, urunler = Counter(), Counter(), Counter()
    for s in satislar:
        subeler[s.sube] += s.tutar
        aylar[s.tarih.strftime("%Y-%m")] += s.tutar
        urunler[s.urun] += s.adet
    sinir = AYKIRI_KAT * median(s.tutar for s in satislar)
    ozet = {
        "ciro": sum(subeler.values()),
        "satis": len(satislar),
        "subeler": sirala(subeler),
        "aylar": dict(sorted(aylar.items())),
        "aykiri": [f"{s.tarih} {s.sube} {s.urun} {s.tutar}" for s in satislar if s.tutar > sinir],
    }
    return ozet, next(iter(sirala(urunler).items()))


def yaz(ozet, en_cok):
    ciro = ozet["ciro"]
    print("Toplam ciro:", ciro)
    print(f"Satış başına ortalama: {ciro / ozet['satis']:.2f}")
    print("Şubeler:")
    for ad, tutar in ozet["subeler"].items():
        print(f"  {ad}: {tutar} (%{100 * tutar / ciro:.1f})")
    print("Aylar:")
    for ay, tutar in ozet["aylar"].items():
        print(f"  {ay}: {tutar}")
    print(f"En çok satılan: {en_cok[0]} ({en_cok[1]} adet)")
    if ozet["aykiri"]:
        print("Aykırı satış:")
        for satir in ozet["aykiri"]:
            print(" ", satir)
    else:
        print("Aykırı satış yok.")


def main():
    secilen = input().strip()
    try:
        with open("satislar.csv", encoding="utf-8", newline="") as dosya:
            okuyucu = csv.reader(dosya)
            next(okuyucu, None)
            satislar, okunan, yinelenen, bozuk = temizle(okuyucu)
    except FileNotFoundError:
        print("satislar.csv bulunamadı.")
        return
    if secilen != "hepsi":
        satislar = [s for s in satislar if s.sube == secilen]
    print("Okunan satır:", okunan)
    print("Yinelenen:", yinelenen)
    print("Eksik ya da bozuk:", bozuk)
    print("Kullanılan:", len(satislar))
    if not satislar:
        print("Rapor için veri yok.")
        return
    ozet, en_cok = hesapla(satislar)
    yaz(ozet, en_cok)
    with open("rapor.json", "w", encoding="utf-8") as dosya:
        json.dump(ozet, dosya, ensure_ascii=False)


main()
`),
    explained: [
      {
        line: 11,
        text: "frozen=True kaydı değişmez yapar; hesap sırasında bir satış yanlışlıkla bozulamaz.",
      },
      {
        line: 27,
        text: "date.fromisoformat olmayan günü, int ise boş ya da metin adedi ValueError ile reddeder.",
      },
      {
        line: 26,
        text: "Sütun sayısı beş değilse bu satır da ValueError verir; eksik sütun için ayrı denetim gerekmez.",
      },
      {
        line: 39,
        text: "Liste kümeye konamaz; demet konabilir. Bütün alanlar aynıysa satır yinelenendir.",
      },
      {
        line: 53,
        text: "Eksi işareti büyük tutarı öne alır; ikinci öğe eşitliği ada göre bozar.",
      },
      {
        line: 62,
        text: "Ortanca bir kez hesaplanır; aykırı satışlar bu sınırla ayrılır ama toplamdan çıkarılmaz.",
      },
      {
        line: 63,
        text: "Rapor önce sözlük olur. Ekran ve JSON aynı sözlükten yazılır, bu yüzden ayrı düşemez.",
      },
      {
        line: 97,
        text: "Başlık satırı atlanır; dosya boşsa None döner, hata vermez.",
      },
      {
        line: 102,
        text: "Süzgeç temizlikten sonradır. Sayımlar hangi şube seçilirse seçilsin aynı kalır.",
      },
    ],
  },
  sources: [
    kitaplik("dataclasses.html", "dataclasses"),
    kitaplik("collections.html#collections.Counter", "Counter"),
    kitaplik("statistics.html#statistics.median", "statistics.median"),
    kitaplik("datetime.html#datetime.date.fromisoformat", "date.fromisoformat"),
  ],
  evaluation: metin(senaryolar, [
    [
      "g1",
      "Okuma, hesap ve yazma işlerinin ayrı fonksiyonlarda olduğunu kodunu okuyarak denetle.",
    ],
  ]),
};
