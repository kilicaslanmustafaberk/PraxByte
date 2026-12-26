/**
 * Laboratuvarın hazır programları (0.9.7). Hepsi tools/egitim/pylab-dogrula.mjs ile gerçek Python'da
 * çalıştırılır; `beklenen`, çıktının içinde bulunması gereken satırdır.
 */
import { cev } from "../dil/index.ts";

export interface PyLabOrnegi {
  ad: string;
  kod: string;
  girdi: string;
  beklenen: string;
}
const o = (
  ad: string,
  beklenen: string,
  kod: string,
  girdi = "",
): PyLabOrnegi => ({ ad, kod: `${kod.trim()}\n`, girdi, beklenen });

export const PY_ORNEKLERI: PyLabOrnegi[] = [
  o(
    cev("Öğrenci not sistemi"),
    "Sınıf ortalaması: 71.7",
    `
# Her öğrencinin notları bir sözlükte durur.
notlar = {
    "Ada": [85, 90, 78],
    "Berk": [40, 55, 62],
    "Ceyda": [70, 95, 70],
}


def ortalama(liste):
    return sum(liste) / len(liste)


def durum(ort):
    return "geçti" if ort >= 60 else "kaldı"


hepsi = []
for ad, liste in notlar.items():
    ort = ortalama(liste)
    hepsi.append(ort)
    print(f"{ad:<8}{ort:>6.1f}  {durum(ort)}")

print(f"Sınıf ortalaması: {ortalama(hepsi):.1f}")
`,
  ),
  o(
    cev("Stok takibi"),
    "Kalem için yeterli stok yok.",
    `
stok = {"defter": 12, "kalem": 3, "silgi": 0}


def satis(urun, adet):
    """Stok yeterliyse düşer ve True döndürür."""
    if stok.get(urun, 0) < adet:
        return False
    stok[urun] -= adet
    return True


for urun, adet in [("defter", 5), ("kalem", 4), ("silgi", 1)]:
    if satis(urun, adet):
        print(f"{urun}: {adet} adet satıldı, kalan {stok[urun]}")
    else:
        print(f"{urun.capitalize()} için yeterli stok yok.")

azalan = [u for u, n in stok.items() if n < 5]
print("Sipariş verilecek:", ", ".join(azalan))
`,
  ),
  o(
    cev("Telefon rehberi"),
    "Ada: 0555 000 11 22",
    `
rehber = {}

while True:
    komut = input("ekle, bul ya da çık: ").strip().lower()
    if komut == "çık":
        break
    if komut == "ekle":
        ad = input("Ad: ").strip()
        rehber[ad] = input("Numara: ").strip()
        print(f"{ad} kaydedildi.")
    elif komut == "bul":
        ad = input("Kimi arıyorsun? ").strip()
        print(f"{ad}: {rehber.get(ad, 'kayıtlı değil')}")
    else:
        print("Bu komutu bilmiyorum.")

print(f"Rehberde {len(rehber)} kişi var.")
`,
    "ekle\nAda\n0555 000 11 22\nbul\nAda\nçık",
  ),
  o(
    cev("Harcama takibi (JSON)"),
    "Toplam: 635.50 TL",
    `
import json

harcamalar = [
    {"tur": "market", "tutar": 420.5},
    {"tur": "ulaşım", "tutar": 65},
    {"tur": "market", "tutar": 150},
]

with open("harcama.json", "w", encoding="utf-8") as dosya:
    json.dump(harcamalar, dosya, ensure_ascii=False, indent=2)

with open("harcama.json", encoding="utf-8") as dosya:
    okunan = json.load(dosya)

toplamlar = {}
for h in okunan:
    toplamlar[h["tur"]] = toplamlar.get(h["tur"], 0) + h["tutar"]

for tur, tutar in sorted(toplamlar.items(), key=lambda x: -x[1]):
    print(f"{tur:<8}{tutar:>8.2f} TL")
print(f"Toplam: {sum(toplamlar.values()):.2f} TL")
`,
  ),
  o(
    cev("Metin analizi"),
    "En sık: bir (3)",
    `
from collections import Counter

metin = """Bir kitap bir kapıdır. Kapıyı açan bir okurdur,
okur sayfayı çevirdikçe dünya büyür."""

temiz = "".join(h if h.isalpha() else " " for h in metin.lower())
kelimeler = temiz.split()

print("Kelime sayısı:", len(kelimeler))
print("Farklı kelime:", len(set(kelimeler)))

sayac = Counter(kelimeler)
kelime, adet = sayac.most_common(1)[0]
print(f"En sık: {kelime} ({adet})")
print("En uzun:", max(kelimeler, key=len))
`,
  ),
  o(
    cev("CSV raporu"),
    "İzmir: 2 satış, 510 TL",
    `
import csv
from pathlib import Path

if not Path("satis.csv").exists():
    with open("satis.csv", "w", encoding="utf-8", newline="") as dosya:
        yazici = csv.writer(dosya)
        yazici.writerow(["sehir", "tutar"])
        yazici.writerows([["Ankara", 300], ["İzmir", 210], ["Ankara", 90], ["İzmir", 300]])

rapor = {}
with open("satis.csv", encoding="utf-8", newline="") as dosya:
    for satir in csv.DictReader(dosya):
        adet, toplam = rapor.get(satir["sehir"], (0, 0))
        rapor[satir["sehir"]] = (adet + 1, toplam + int(satir["tutar"]))

for sehir, (adet, toplam) in rapor.items():
    print(f"{sehir}: {adet} satış, {toplam} TL")
`,
  ),
  o(
    cev("Yapılacaklar listesi"),
    "[x] Çiçekleri sula",
    `
from dataclasses import dataclass, field


@dataclass
class Gorev:
    metin: str
    bitti: bool = False


@dataclass
class Liste:
    gorevler: list[Gorev] = field(default_factory=list)

    def ekle(self, metin):
        self.gorevler.append(Gorev(metin))

    def bitir(self, sira):
        self.gorevler[sira].bitti = True

    def yaz(self):
        for g in self.gorevler:
            print(f"[{'x' if g.bitti else ' '}] {g.metin}")


liste = Liste()
liste.ekle("Çiçekleri sula")
liste.ekle("Kitabı geri ver")
liste.bitir(0)
liste.yaz()

kalan = sum(not g.bitti for g in liste.gorevler)
print("Kalan görev:", kalan)
`,
  ),
  o(
    cev("Kütüphane (sınıflar)"),
    "Sefiller şu anda ödünçte.",
    `
class Kitap:
    def __init__(self, ad, yazar):
        self.ad = ad
        self.yazar = yazar
        self.oduncte = False

    def __str__(self):
        return f"{self.ad} ({self.yazar})"


class Kutuphane:
    def __init__(self):
        self.kitaplar = {}

    def ekle(self, kitap):
        self.kitaplar[kitap.ad] = kitap

    def odunc_ver(self, ad):
        kitap = self.kitaplar.get(ad)
        if kitap is None:
            return f"{ad} kütüphanede yok."
        if kitap.oduncte:
            return f"{ad} şu anda ödünçte."
        kitap.oduncte = True
        return f"{kitap} ödünç verildi."


k = Kutuphane()
k.ekle(Kitap("Sefiller", "Victor Hugo"))
k.ekle(Kitap("Kürk Mantolu Madonna", "Sabahattin Ali"))

print(k.odunc_ver("Sefiller"))
print(k.odunc_ver("Sefiller"))
print(k.odunc_ver("Nutuk"))
`,
  ),
  o(
    cev("Kayıt dosyası inceleme"),
    "HATA: 2",
    `
import re
from collections import Counter

kayit = """2026-12-01 09:14:02 BILGI Uygulama açıldı
2026-12-01 09:15:40 HATA Dosya bulunamadı: rapor.txt
2026-12-01 09:16:11 UYARI Disk yüzde 91 dolu
2026-12-01 09:20:55 HATA Dosya bulunamadı: ayar.json"""

kalip = re.compile(r"^(\\S+) (\\S+) (\\w+) (.+)$")
sayac = Counter()
eksik = []

for satir in kayit.splitlines():
    eslesme = kalip.match(satir)
    if not eslesme:
        continue
    tarih, saat, duzey, mesaj = eslesme.groups()
    sayac[duzey] += 1
    if "bulunamadı" in mesaj:
        eksik.append((saat, mesaj.split(": ")[1]))

for duzey, adet in sayac.most_common():
    print(f"{duzey}: {adet}")
for saat, dosya in eksik:
    print(f"{saat} eksik dosya: {dosya}")
`,
  ),
  o(
    cev("Sayı tahmini (oyun)"),
    "3. denemede bildin!",
    `
import random

random.seed(4)  # Aynı sayı gelsin; oyunu gerçekten oynamak için bu satırı sil.
gizli = random.randint(1, 20)
deneme = 0

while True:
    tahmin = int(input("1 ile 20 arasında bir sayı: "))
    deneme += 1
    if tahmin < gizli:
        print("Daha büyük.")
    elif tahmin > gizli:
        print("Daha küçük.")
    else:
        print(f"{deneme}. denemede bildin!")
        break
`,
    "10\n5\n8",
  ),
];
