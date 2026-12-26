/** Bitirme projesi Python 2 · CSV ve JSON ile stok yönetimi · Orta (0.9.8). */
import { kitaplik } from "../../lessons/python/ortak.ts";
import { dersler, durum, metin, ornekTablosu, satirlar } from "../kosu/kur.ts";
import type { ProjectContent } from "../types.ts";

const CSV = [
  "kod,ad,adet,fiyat",
  "K1,Kalem,40,12",
  "D1,Defter,15,35",
  "S1,Silgi,3,8",
  "",
].join("\n");
const BOZUK = [
  "kod,ad,adet,fiyat",
  "K1,Kalem,40,12",
  "D1,Defter,on beş,35",
  "S1,Silgi,3",
  "K1,Kalem kutusu,5,60",
  "C1,Çanta,2,450",
  "",
].join("\n");

const senaryolar = [
  durum(
    "gunluk-isler",
    "Giriş, çıkış ve rapor",
    "normal",
    false,
    ["giris S1 10", "cikis K1 15", "rapor", "bitti"],
    [
      "Yüklenen ürün: 3",
      "Silgi: 13 adet",
      "Kalem: 25 adet",
      "D1 Defter 15 525",
      "K1 Kalem 25 300",
      "S1 Silgi 13 104",
      "Toplam değer: 929",
    ],
    ["g1", "g2", "g4"],
    [
      "csv.DictReader her satırı başlıklarla bir sözlük olarak verir.",
      "Ürünleri koda göre bir sözlükte tut; aramak için listeyi gezmen gerekmez.",
    ],
    { dosyalar: { "stok.csv": CSV } },
  ),
  durum(
    "reddedilen-isler",
    "Yapılamayan işler reddedilir",
    "geçersiz",
    false,
    ["cikis S1 5", "cikis X9 1", "giris K1 -4", "tasi K1 2", "rapor", "bitti"],
    [
      "Yüklenen ürün: 3",
      "Yetersiz stok: Silgi (3)",
      "Ürün yok: X9",
      "Geçersiz adet: -4",
      "Bilinmeyen komut: tasi",
      "D1 Defter 15 525",
      "K1 Kalem 40 480",
      "S1 Silgi 3 24",
      "Toplam değer: 1029",
    ],
    ["g3"],
    ["Önce denetle, sonra değiştir. Reddedilen iş stoğu hiç değiştirmemeli."],
    { dosyalar: { "stok.csv": CSV } },
  ),
  durum(
    "json-kaydi",
    "JSON kaydı",
    "normal",
    false,
    ["cikis D1 5", "kaydet", "bitti"],
    [
      "Yüklenen ürün: 3",
      "Defter: 10 adet",
      "Kaydedildi: stok.json",
      "--- stok.json ---",
      '{"D1": {"ad": "Defter", "adet": 10, "fiyat": 35}, "K1": {"ad": "Kalem", "adet": 40, "fiyat": 12}, "S1": {"ad": "Silgi", "adet": 3, "fiyat": 8}}',
    ],
    ["g5"],
    [
      "json.dump(veri, dosya, ensure_ascii=False, sort_keys=True) Türkçe harfleri okunur bırakır ve anahtarları sıralar.",
    ],
    { dosyalar: { "stok.csv": CSV }, sonDosya: "stok.json" },
  ),
  durum(
    "bozuk-csv",
    "CSV’deki bozuk ve yinelenen satırlar",
    "geçersiz",
    true,
    ["rapor", "bitti"],
    [
      "Atlanan satır: 3",
      "Atlanan satır: 4",
      "Atlanan satır: 5",
      "Yüklenen ürün: 2",
      "C1 Çanta 2 900",
      "K1 Kalem 40 480",
      "Toplam değer: 1380",
    ],
    ["g1", "g3"],
    [
      "Eksik sütunun değeri None olur; int(None) TypeError verir.",
      "Aynı kod ikinci kez gelirse ilk kayıt kalır.",
    ],
    { dosyalar: { "stok.csv": BOZUK } },
  ),
  durum(
    "dosya-yok",
    "stok.csv yok",
    "eksik",
    true,
    ["giris K1 1", "rapor", "bitti"],
    [
      "stok.csv bulunamadı; boş stokla başlanıyor.",
      "Yüklenen ürün: 0",
      "Ürün yok: K1",
      "Stok boş.",
    ],
    ["g1"],
    ["open, dosya yoksa FileNotFoundError verir."],
  ),
  durum(
    "sinir-adetler",
    "Son adede kadar çıkış",
    "sınır",
    true,
    [
      "cikis S1 3",
      "cikis S1 1",
      "giris S1 iki",
      "giris S1",
      "",
      "rapor",
      "bitti",
    ],
    [
      "Yüklenen ürün: 3",
      "Silgi: 0 adet",
      "Yetersiz stok: Silgi (0)",
      "Geçersiz adet: iki",
      "Eksik komut: giris S1",
      "D1 Defter 15 525",
      "K1 Kalem 40 480",
      "S1 Silgi 0 0",
      "Toplam değer: 1005",
    ],
    ["g3", "g4"],
    ["Stok tam bitebilir; yalnız eksiye düşemez."],
    { dosyalar: { "stok.csv": CSV } },
  ),
];

export const PROJECT: ProjectContent = {
  id: "python.proje.stok",
  version: 1,
  language: "python",
  duration: "2–3 saat",
  scenario:
    "Küçük bir kırtasiye stoğunu elektronik tabloda tutuyor. Gün içinde kaç kalem satıldığı, hangi ürünün bittiği ancak akşam anlaşılıyor. Senden tablodan dışa aktarılan CSV dosyasını okuyup gün içindeki giriş ve çıkışları işleyen, sonucu JSON olarak kaydeden bir program istiyorlar.",
  problem: [
    "Program açılınca klasördeki stok.csv dosyasını okur. Dosyayı uygulama her sınamada senin için hazırlar.",
    "Ardından komutları “bitti” yazılana kadar tek tek işler: giris KOD ADET, cikis KOD ADET, rapor, kaydet.",
    "Stok eksiye düşmez. Yapılamayan iş nedeniyle birlikte bildirilir ve stoğu değiştirmez.",
  ],
  goals: [
    "CSV okumak, JSON yazmak",
    "Veriyi koda göre sözlükte tutmak",
    "Komutları küçük fonksiyonlara ayırmak",
  ],
  io: {
    inputs: [
      "stok.csv: kod,ad,adet,fiyat başlıklı dosya",
      "Komut satırları; son satır bitti",
    ],
    outputs: [
      "Yükleme sonucu: Yüklenen ürün: N. Okunamayan satır için önce Atlanan satır: satır numarası (başlık 1. satırdır).",
      "giris ve cikis sonunda: Ad: yeni adet adet",
      "rapor: koda göre sıralı KOD Ad adet değer satırları ve Toplam değer; ürün yoksa Stok boş.",
      "kaydet: stok.json dosyası ve Kaydedildi: stok.json satırı",
    ],
  },
  layoutTitle: "Bildirimler",
  layout: {
    head: ["Durum", "Yazılacak satır"],
    rows: [
      ["Kod kayıtlı değil", "Ürün yok: X9"],
      ["Adet sayı değil, sıfır ya da eksi", "Geçersiz adet: -4"],
      ["Stoktan fazlası isteniyor", "Yetersiz stok: Silgi (3)"],
      ["giris ya da cikis eksik yazılmış", "Eksik komut: giris S1"],
      ["Tanınmayan komut", "Bilinmeyen komut: tasi"],
      ["stok.csv yok", "stok.csv bulunamadı; boş stokla başlanıyor."],
    ],
  },
  allowed: [
    "Standart kitaplık kullanılabilir (csv, json). Ek paket gerekmez.",
    "Dosyalar yalnız laboratuvarın kendi klasörüne yazılır; bilgisayarındaki dosyalara dokunulmaz.",
    "input içine istem yazma; istem de çıktıya karışır.",
  ],
  finish:
    "Komutlar işlenir, istenirse stok.json yazılır ve program hata vermeden biter.",
  starter: satirlar(`
import csv
import json


def stok_oku(yol):
    """CSV dosyasını okur ve {kod: {"ad", "adet", "fiyat"}} sözlüğü döndürür."""
    stok = {}
    with open(yol, encoding="utf-8", newline="") as dosya:
        for satir in csv.DictReader(dosya):
            # adet ve fiyatı tam sayıya çevirip sözlüğe ekle.
            pass
    return stok


stok = stok_oku("stok.csv")
print("Yüklenen ürün:", len(stok))

while True:
    komut = input().split()
    if komut == ["bitti"]:
        break
    # giris, cikis, rapor ve kaydet komutlarını işle.
`),
  requirements: [
    {
      id: "g1",
      text: "CSV dosyası okunur; bozuk satır ve olmayan dosya programı durdurmaz.",
    },
    {
      id: "g2",
      text: "giris ve cikis adedi doğru değiştirir ve yeni adedi yazar.",
    },
    {
      id: "g3",
      text: "Geçersiz işler nedeniyle bildirilir ve stoğu değiştirmez.",
    },
    {
      id: "g4",
      text: "Rapor koda göre sıralıdır; satır değeri ve toplam değer doğrudur.",
    },
    {
      id: "g5",
      text: "stok.json bütün ürünleri, sıralı anahtarlarla ve okunur Türkçe harflerle içerir.",
    },
  ],
  milestones: [
    {
      title: "1. Yükleme",
      text: "CSV’yi oku ve ürün sayısını yaz.",
      requirements: ["g1"],
    },
    {
      title: "2. Hareketler",
      text: "giris ve cikis komutlarını ekle.",
      requirements: ["g2", "g3"],
    },
    {
      title: "3. Rapor ve kayıt",
      text: "Raporu yaz, JSON dosyasını oluştur.",
      requirements: ["g4", "g5"],
    },
  ],
  examples: [
    {
      title: "stok.csv",
      table: {
        head: ["kod", "ad", "adet", "fiyat"],
        rows: CSV.trim()
          .split("\n")
          .slice(1)
          .map((x) => x.split(",")),
      },
    },
    ...senaryolar.filter((s) => !s.gizli).map(ornekTablosu),
  ],
  related: dersler(
    ["python.p03-sozlukler", "Sözlükler"],
    ["python.p07-csv", "CSV dosyaları"],
    ["python.p07-json", "JSON"],
    ["python.p06-kendi-hatan", "Kendi hatanı bildir"],
    ["python.p05-siralama-ve-lambda", "Sıralama ve lambda"],
  ),
  mistakes: [
    {
      wrong: "satir['adet'] + 5",
      why: "CSV’den gelen her değer metindir. Önce int(...) ile sayıya çevir.",
    },
    {
      wrong: "stok[kod]['adet'] -= adet; if stok[kod]['adet'] < 0: …",
      why: "Denetim değişiklikten sonra yapılıyor; reddedilen iş stoğu bozmuş oluyor. Önce denetle.",
    },
    {
      wrong: "json.dumps(stok)",
      why: "ensure_ascii=False verilmezse “Çanta” dosyada \\u00c7anta görünür. Okunur ama göze zor gelir.",
    },
    {
      wrong: "open('stok.json', 'w') sonrası close unutmak",
      why: "Yazılan metin arabellekte kalabilir. with bloğu dosyayı kendiliğinden kapatır.",
    },
  ],
  help: {
    hint: "Stoğu {kod: {ad, adet, fiyat}} biçiminde tut. Her komut bu sözlük üzerinde tek bir iş yapsın.",
    concept: [
      "DictReader başlık satırını kendisi okur; satır numarası için line_num alanı vardır.",
      "Reddedilen işleri tek türden bir hata olarak yükseltirsen (raise ValueError), bildirimi ana döngüde bir kez yazarsın.",
    ],
    lessonsNote:
      "Dosya okuma için CSV, kaydetmek için JSON, bildirimler için kendi hatanı bildir dersine bak.",
    algorithm: [
      "stok.csv dosyasını aç; yoksa bildir ve boş sözlükle başla.",
      "Her satırda adet ile fiyatı sayıya çevir. Çevrilemeyen, eksik ya da yinelenen satırı numarasıyla atla.",
      "Komutu boşluklardan böl ve ilk sözcüğe göre işi seç.",
      "giris ve cikis için kodu, adedi ve stoğu sırayla denetle; sonra değiştir.",
      "rapor için kodları sırala, satır değerini ve toplamı hesapla.",
      "kaydet için sözlüğü JSON olarak yaz.",
    ],
    pseudocode: [
      "stok = csv oku",
      "her komut için:",
      "  boşsa geç; bitti ise çık",
      "  giris/cikis: 3 parça değilse Eksik komut",
      "    kod yoksa Ürün yok; adet geçersizse Geçersiz adet",
      "    çıkışta adet yetmiyorsa Yetersiz stok",
      "    adedi değiştir ve yaz",
      "  rapor: sıralı kodlar, değer = adet * fiyat, toplam",
      "  kaydet: json.dump",
      "  başka: Bilinmeyen komut",
    ],
    solution: satirlar(`
import csv
import json


def stok_oku(yol):
    """CSV dosyasını okur ve {kod: {"ad", "adet", "fiyat"}} sözlüğü döndürür."""
    stok = {}
    try:
        with open(yol, encoding="utf-8", newline="") as dosya:
            okuyucu = csv.DictReader(dosya)
            for satir in okuyucu:
                try:
                    kod = satir["kod"]
                    adet, fiyat = int(satir["adet"]), int(satir["fiyat"])
                    if kod in stok or adet < 0 or fiyat < 0:
                        raise ValueError(kod)
                except (TypeError, ValueError):
                    print("Atlanan satır:", okuyucu.line_num)
                    continue
                stok[kod] = {"ad": satir["ad"], "adet": adet, "fiyat": fiyat}
    except FileNotFoundError:
        print(f"{yol} bulunamadı; boş stokla başlanıyor.")
    return stok


def hareket(stok, komut):
    """giris ya da cikis komutunu uygular; yapılamazsa ValueError verir."""
    if len(komut) != 3:
        raise ValueError("Eksik komut: " + " ".join(komut))
    is_adi, kod, metin = komut
    if kod not in stok:
        raise ValueError(f"Ürün yok: {kod}")
    if not metin.isdecimal() or int(metin) == 0:
        raise ValueError(f"Geçersiz adet: {metin}")
    urun, adet = stok[kod], int(metin)
    if is_adi == "cikis":
        if adet > urun["adet"]:
            raise ValueError(f"Yetersiz stok: {urun['ad']} ({urun['adet']})")
        adet = -adet
    urun["adet"] += adet
    print(f"{urun['ad']}: {urun['adet']} adet")


def rapor(stok):
    if not stok:
        print("Stok boş.")
        return
    toplam = 0
    for kod, urun in sorted(stok.items()):
        deger = urun["adet"] * urun["fiyat"]
        toplam += deger
        print(kod, urun["ad"], urun["adet"], deger)
    print("Toplam değer:", toplam)


def kaydet(stok, yol):
    with open(yol, "w", encoding="utf-8") as dosya:
        json.dump(stok, dosya, ensure_ascii=False, sort_keys=True)
    print("Kaydedildi:", yol)


def main():
    stok = stok_oku("stok.csv")
    print("Yüklenen ürün:", len(stok))
    while (komut := input().split()) != ["bitti"]:
        if not komut:
            continue
        try:
            if komut[0] in ("giris", "cikis"):
                hareket(stok, komut)
            elif komut[0] == "rapor":
                rapor(stok)
            elif komut[0] == "kaydet":
                kaydet(stok, "stok.json")
            else:
                raise ValueError(f"Bilinmeyen komut: {komut[0]}")
        except ValueError as hata:
            print(hata)


main()
`),
    explained: [
      {
        line: 9,
        text: "newline='' satır sonlarını csv modülüne bırakır; with dosyayı her durumda kapatır.",
      },
      {
        line: 14,
        text: "Eksik sütun None gelir ve TypeError, yazıyla girilen adet ValueError verir. İkisi aynı yerde yakalanır.",
      },
      {
        line: 18,
        text: "line_num okunan son satırın dosyadaki numarasıdır; başlık 1. satırdır.",
      },
      {
        line: 28,
        text: "Her engel bir ValueError olur. Stok, bütün denetimler geçtikten sonra değişir.",
      },
      {
        line: 33,
        text: "isdecimal eksi işaretini ve harfleri kabul etmez; -4 ile iki aynı bildirimi alır.",
      },
      {
        line: 39,
        text: "Çıkış, eksi bir giriştir; tek satır iki işi de yapar.",
      },
      {
        line: 49,
        text: "sorted, sözlüğün anahtar–değer çiftlerini koda göre sıralar.",
      },
      {
        line: 58,
        text: "ensure_ascii=False Türkçe harfleri olduğu gibi yazar.",
      },
      {
        line: 65,
        text: ":= satırı hem okur hem değişkene koyar; döngü koşulunda kullanılabilir.",
      },
      {
        line: 77,
        text: "Bütün bildirimler tek yerde yazılır. Program hatadan sonra sıradaki komutla sürer.",
      },
    ],
  },
  sources: [
    kitaplik("csv.html#csv.DictReader", "csv.DictReader"),
    kitaplik("json.html#json.dump", "json.dump"),
    kitaplik("exceptions.html#FileNotFoundError", "FileNotFoundError"),
  ],
  evaluation: metin(senaryolar),
};
