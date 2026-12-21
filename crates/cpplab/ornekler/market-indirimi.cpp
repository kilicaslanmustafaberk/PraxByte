#include <iomanip>
#include <iostream>

int main() {
    long long tutar = 0;  // Türk lirası, tam sayı
    if (!(std::cin >> tutar) || tutar < 0 || tutar > 1000000000) {
        std::cout << "Tutar 0 ile 1000000000 TL arasında olmalı.\n";
        return 1;
    }
    int oran = 0;
    if (tutar >= 500) {
        oran = 15;
    } else if (tutar >= 200) {
        oran = 10;
    }
    // Para hesabında ondalık sayı yerine kuruş kullanılır.
    long long kurus = tutar * (100 - oran);
    std::cout << "İndirim: %" << oran << "\n";
    std::cout << "Ödenecek: " << kurus / 100 << "." << std::setw(2) << std::setfill('0')
              << kurus % 100 << " TL\n";
    return 0;
}
