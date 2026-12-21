#include <iomanip>
#include <iostream>

int main() {
    int adet = 0;
    if (!(std::cin >> adet) || adet < 1 || adet > 100) {
        std::cout << "Önce 1 ile 100 arasında öğrenci sayısını gir.\n";
        return 1;
    }
    int notlar[100];
    int toplam = 0;
    for (int i = 0; i < adet; ++i) {
        if (!(std::cin >> notlar[i]) || notlar[i] < 0 || notlar[i] > 100) {
            std::cout << "Her not 0 ile 100 arasında olmalı.\n";
            return 1;
        }
        toplam += notlar[i];
    }
    double ortalama = static_cast<double>(toplam) / adet;
    std::cout << std::fixed << std::setprecision(2) << "Ortalama: " << ortalama << "\n";
    std::cout << "Ortalamanın üstündekiler:";
    for (int i = 0; i < adet; ++i) {
        if (notlar[i] > ortalama) {
            std::cout << " " << notlar[i];
        }
    }
    std::cout << "\n";
    return 0;
}
