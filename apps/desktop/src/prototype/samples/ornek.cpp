// Bir makine her turda 3 parça üretir. 5 turdaki toplam üretimi hesaplar.
#include <iostream>
#include <vector>

// Tek bir üretim turunun kaydı
struct UretimTuru {
    int numara;      // Turun sıra numarası
    int parcaSayisi; // Bu turda üretilen parça
};

int main() {
    const int turSayisi = 5;   // Toplam tur
    const int turBasina = 3;   // Her turda üretilen parça
    std::vector<UretimTuru> kayitlar;
    int toplam = 0;            // Şimdiye kadar üretilen parça

    for (int i = 1; i <= turSayisi; i++) {
        toplam += turBasina;
        kayitlar.push_back({i, turBasina});
    }

    for (const UretimTuru& tur : kayitlar) {
        std::cout << tur.numara << ". tur: " << tur.parcaSayisi << " parça\n";
    }
    std::cout << "Toplam: " << toplam << " parça\n";
    return 0;
}
