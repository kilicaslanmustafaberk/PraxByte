# Bir sınıftaki not ortalamasını ve geçen öğrencileri bulur.
from statistics import mean

GECME_NOTU = 50  # Dersi geçmek için gereken en düşük not

ogrenciler = {
    "Ayşe": [72, 88, 91],
    "Çağrı": [45, 52, 38],
    "Şule": [60, 70, 65],
}


def ortalama_hesapla(notlar: list[int]) -> float:
    """Bir öğrencinin not listesinin ortalamasını döndürür."""
    return round(mean(notlar), 1)


def gecenleri_bul(sinif: dict[str, list[int]]) -> list[str]:
    """Ortalaması geçme notuna ulaşan öğrencileri listeler."""
    gecenler = []  # Dersi geçen öğrenci adları
    for ad, notlar in sinif.items():
        if ortalama_hesapla(notlar) >= GECME_NOTU:
            gecenler.append(ad)
    return gecenler


if __name__ == "__main__":
    for ad, notlar in ogrenciler.items():
        print(f"{ad}: {ortalama_hesapla(notlar)}")
    print("Geçenler:", ", ".join(gecenleri_bul(ogrenciler)))
