#include <iostream>

int main() {
    int adet = 0;
    if (!(std::cin >> adet) || adet < 1 || adet > 100) {
        std::cout << "Önce 1 ile 100 arasında eleman sayısını gir.\n";
        return 1;
    }
    int dizi[100];
    for (int i = 0; i < adet; ++i) {
        if (!(std::cin >> dizi[i])) {
            std::cout << "Eksik veya geçersiz sayı.\n";
            return 1;
        }
    }
    // Kabarcık sıralaması: her turda en büyük eleman sona taşınır.
    for (int tur = 0; tur < adet - 1; ++tur) {
        for (int i = 0; i < adet - 1 - tur; ++i) {
            if (dizi[i] > dizi[i + 1]) {
                int gecici = dizi[i];
                dizi[i] = dizi[i + 1];
                dizi[i + 1] = gecici;
            }
        }
    }
    std::cout << "Sıralı:";
    for (int i = 0; i < adet; ++i) {
        std::cout << " " << dizi[i];
    }
    std::cout << "\n";
    return 0;
}
